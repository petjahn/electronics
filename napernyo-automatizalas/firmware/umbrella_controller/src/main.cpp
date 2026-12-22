// =============================================================================
// Node B – 6x6 m Napernyo Vezerlo Firmware (ESP32)
// =============================================================================
// Fo kepessegek:
//  - 3-szoros vegallas- es biztonsagi vedelem:
//      1. Fizikai A3144 Hall vegallasok (Nyitva / Zarva)
//      2. Tengely Hall enkoder (pozicio %, soft-stop lassitas, elakadas-figyeles)
//      3. INA226 motoraram-figyeles (tularam lekapcsolas + rovid visszanyitas)
//  - BTS7960 20 kHz PWM lagyinditas / lagyleallas
//  - Fizikai IP65 gombok (Nyitas / Zaras / Stop) + figyelmezteto csipogo
//  - Tavoli szelmero UDP csomagok fogadasa + lokes/atlag zaras + cooldown
//  - Offline watchdog (3-5 perc jelkimaradas -> biztonsagi zaras + Telegram)
//  - NTP + csillagaszati naplemente-szamitas -> automatikus esti zaras
//  - Helyi mobilbarat magyar webes felulet + NVS beallitasmentes + ArduinoOTA
// =============================================================================

#include <Arduino.h>
#include <Wire.h>
#include <WiFi.h>
#include <WiFiUdp.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <ArduinoOTA.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>
#include <INA226.h>
#include <time.h>
#include <esp_task_wdt.h>

#include "protocol.h"
#include "sunset.h"
#include "web_ui.h"

#if __has_include("config.h")
  #include "config.h"
#else
  #warning "config.h nem talalhato, a config.h.example alapertelmezett ertekei kerulnek forditasra!"
  #include "config.h.example"
#endif

// --- LEDC PWM csatornak (ESP32 Arduino core 2.x/3.x kompatibilis) ---
static constexpr uint8_t PWM_CH_RPWM = 0;
static constexpr uint8_t PWM_CH_LPWM = 1;
static constexpr uint8_t PWM_RES_BITS = 8;

// --- Allapotgep ---
enum class State : uint8_t {
    IDLE,
    PRE_CLOSE_WARN,   // 3 mp csipogas automata zaras elott
    OPENING,
    CLOSING,
    RELIEF_BACKOFF,   // Rovid tehermentesito elleniranyu mozgas tularam utan
    FAULT
};

// --- Mentheto beallitasok (NVS Preferences) ---
struct Settings {
    float    windAvgLimitKmh     = DEFAULT_WIND_AVG_KMH;
    float    windGustLimitKmh    = DEFAULT_WIND_GUST_KMH;
    uint16_t windCooldownMin     = DEFAULT_COOLDOWN_MIN;
    uint16_t windOfflineTimeoutS = DEFAULT_OFFLINE_SEC;
    float    currentLimitA       = DEFAULT_CURRENT_LIMIT_A;
    uint16_t maxRunTimeS         = DEFAULT_MAX_RUN_SEC;
    int32_t  totalEncoderTicks   = DEFAULT_TOTAL_TICKS;
    int16_t  sunsetOffsetMin     = DEFAULT_SUNSET_OFFSET;
    bool     sunsetCloseEnabled  = true;
    bool     encoderStallEnabled = true;
};

static Settings g_cfg;
static Preferences g_prefs;
static INA226 g_ina(INA226_I2C_ADDR);
static bool g_inaOk = false;

static WiFiUDP g_udp;
static WebServer g_server(80);

// --- Allapotvaltozok ---
static State g_state = State::IDLE;
static uint32_t g_stateEnteredMs = 0;
static String g_lastReason = "";
static bool g_reliefWasOpening = false;
static bool g_startedFromClosed = false;

// --- Enkoder (ISR) ---
static volatile int32_t g_encoderPos = 0;
static volatile uint32_t g_lastEncPulseMs = 0;
static volatile int8_t g_motorDir = 0; // +1 = nyitas, -1 = zaras, 0 = all

void IRAM_ATTR onEncoderPulseA() {
    uint32_t nowMs = millis();
    if (nowMs - g_lastEncPulseMs < 5) return; // 5 ms debounce
    g_lastEncPulseMs = nowMs;

    // Ha ENC_B is be van kotve, iranyt hasznalhatunk, egyebkent motorirany alapjan szamol
    int8_t step = (g_motorDir != 0) ? g_motorDir : 1;
    g_encoderPos += step;
    if (g_encoderPos < 0) g_encoderPos = 0;
}

// --- Szelmero telemetria ---
static float g_windAvgKmh = 0.0f;
static float g_windGustKmh = 0.0f;
static int g_windRssi = 0;
static uint32_t g_lastWindRxMs = 0;
static bool g_everReceivedWind = false;
static uint32_t g_windLockoutUntilMs = 0;
static bool g_offlineCloseTriggered = false;

// --- Motoraram & feszultseg ---
static float g_currentA = 0.0f;
static float g_busVoltageV = 0.0f;
static uint32_t g_overcurrentStartMs = 0;

// --- Naplemente kovetese ---
static int g_lastSunsetCloseYday = -1;
static int g_todaySunsetCloseMin = -1;

// --- Nem blokkolo Telegram uzenetsor (motorallas kozben kerul elkuldesre!) ---
static String g_pendingTelegram = "";
static uint32_t g_lastWifiRetryMs = 0;

// --- Gomb debounce ---
static uint32_t g_lastBtnActionMs = 0;

// =============================================================================
// Segedfuggvenyek
// =============================================================================

static inline bool isEndstopOpen()  { return digitalRead(PIN_ENDSTOP_OPEN) == LOW; }
static inline bool isEndstopClose() { return digitalRead(PIN_ENDSTOP_CLOSE) == LOW; }

static bool isWindOnline() {
    if (!g_everReceivedWind) return false;
    return (millis() - g_lastWindRxMs) <= (uint32_t)g_cfg.windOfflineTimeoutS * 1000UL;
}

static bool isWindLockedOut() {
    return g_windLockoutUntilMs != 0 && (int32_t)(g_windLockoutUntilMs - millis()) > 0;
}

static int getPositionPercent() {
    if (isEndstopClose()) return 0;
    if (isEndstopOpen())  return 100;
    if (g_cfg.totalEncoderTicks <= 0) return 50;
    long pct = (g_encoderPos * 100L) / g_cfg.totalEncoderTicks;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;
    return (int)pct;
}

static bool isUmbrellaDefinitelyClosed() {
    return isEndstopClose();
}

static void queueTelegram(const String& msg) {
    if (strlen(TELEGRAM_BOT_TOKEN) == 0 || strlen(TELEGRAM_CHAT_ID) == 0) return;
    if (g_pendingTelegram.length() > 0) g_pendingTelegram += "\n";
    g_pendingTelegram += msg;
}

static void writePwmPin(uint8_t pin, uint8_t ch, uint8_t duty) {
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    (void)ch;
    ledcWrite(pin, duty);
#else
    (void)pin;
    ledcWrite(ch, duty);
#endif
}

static void setMotorPwm(int8_t dir, uint8_t duty) {
    if (dir == 0 || duty == 0) {
        g_motorDir = 0;
        writePwmPin(PIN_MOTOR_RPWM, PWM_CH_RPWM, 0);
        writePwmPin(PIN_MOTOR_LPWM, PWM_CH_LPWM, 0);
        digitalWrite(PIN_MOTOR_EN, LOW);
        return;
    }

    g_motorDir = dir;
    bool openDir = (dir > 0);
    if (MOTOR_INVERT_DIR) openDir = !openDir;

    digitalWrite(PIN_MOTOR_EN, HIGH);
    if (openDir) {
        writePwmPin(PIN_MOTOR_LPWM, PWM_CH_LPWM, 0);
        writePwmPin(PIN_MOTOR_RPWM, PWM_CH_RPWM, duty);
    } else {
        writePwmPin(PIN_MOTOR_RPWM, PWM_CH_RPWM, 0);
        writePwmPin(PIN_MOTOR_LPWM, PWM_CH_LPWM, duty);
    }
}

static void stopMotor(State nextState = State::IDLE, const String& reason = "") {
    setMotorPwm(0, 0);
    digitalWrite(PIN_BUZZER, LOW);
    g_overcurrentStartMs = 0;
    g_state = nextState;
    g_stateEnteredMs = millis();
    if (reason.length() > 0) g_lastReason = reason;
}

static bool startOpening(String& errMsg) {
    if (g_state == State::FAULT) {
        errMsg = "Hiba allapotban van, elobb torold a hibat!";
        return false;
    }
    if (isWindLockedOut()) {
        uint32_t remMin = ((g_windLockoutUntilMs - millis()) / 60000UL) + 1;
        errMsg = "Szelvedelmi tiltas aktiv (meg ~" + String(remMin) + " perc)!";
        return false;
    }
    if (!isWindOnline() && g_everReceivedWind) {
        errMsg = "A szelmero nem elerheto, biztonsagi okbol a nyitas tiltva!";
        return false;
    }
    if (isEndstopOpen()) {
        errMsg = "Az ernyo mar teljesen nyitva van.";
        return false;
    }

    g_startedFromClosed = isEndstopClose();
    if (g_startedFromClosed) g_encoderPos = 0;

    g_lastReason = "";
    g_lastEncPulseMs = millis();
    g_overcurrentStartMs = 0;
    g_state = State::OPENING;
    g_stateEnteredMs = millis();
    Serial.println("[Motor] Nyitas inditva.");
    return true;
}

static void startClosing(bool withWarningBeep, const String& reason = "") {
    if (isEndstopClose()) {
        g_encoderPos = 0;
        stopMotor(State::IDLE, reason);
        return;
    }
    if (reason.length() > 0) g_lastReason = reason;
    g_overcurrentStartMs = 0;
    g_lastEncPulseMs = millis();
    g_stateEnteredMs = millis();

    if (withWarningBeep && g_state != State::CLOSING && g_state != State::PRE_CLOSE_WARN) {
        setMotorPwm(0, 0);
        g_state = State::PRE_CLOSE_WARN;
        Serial.println("[Motor] Figyelmezteto sipolas automata zaras elott...");
    } else {
        g_state = State::CLOSING;
        Serial.println("[Motor] Zaras inditva.");
    }
}

// =============================================================================
// NVS Beallitasok mentese / betoltese
// =============================================================================

static void loadSettings() {
    g_prefs.begin("napernyo", true);
    g_cfg.windAvgLimitKmh     = g_prefs.getFloat("wavg", DEFAULT_WIND_AVG_KMH);
    g_cfg.windGustLimitKmh    = g_prefs.getFloat("wgust", DEFAULT_WIND_GUST_KMH);
    g_cfg.windCooldownMin     = g_prefs.getUShort("cool", DEFAULT_COOLDOWN_MIN);
    g_cfg.windOfflineTimeoutS = g_prefs.getUShort("off", DEFAULT_OFFLINE_SEC);
    g_cfg.currentLimitA       = g_prefs.getFloat("cur", DEFAULT_CURRENT_LIMIT_A);
    g_cfg.maxRunTimeS         = g_prefs.getUShort("maxt", DEFAULT_MAX_RUN_SEC);
    g_cfg.totalEncoderTicks   = g_prefs.getInt("ticks", DEFAULT_TOTAL_TICKS);
    g_cfg.sunsetOffsetMin     = g_prefs.getShort("sunoff", DEFAULT_SUNSET_OFFSET);
    g_cfg.sunsetCloseEnabled  = g_prefs.getBool("sunen", true);
    g_cfg.encoderStallEnabled = g_prefs.getBool("encst", true);
    g_prefs.end();
}

static void saveSettings() {
    g_prefs.begin("napernyo", false);
    g_prefs.putFloat("wavg", g_cfg.windAvgLimitKmh);
    g_prefs.putFloat("wgust", g_cfg.windGustLimitKmh);
    g_prefs.putUShort("cool", g_cfg.windCooldownMin);
    g_prefs.putUShort("off", g_cfg.windOfflineTimeoutS);
    g_prefs.putFloat("cur", g_cfg.currentLimitA);
    g_prefs.putUShort("maxt", g_cfg.maxRunTimeS);
    g_prefs.putInt("ticks", g_cfg.totalEncoderTicks);
    g_prefs.putShort("sunoff", g_cfg.sunsetOffsetMin);
    g_prefs.putBool("sunen", g_cfg.sunsetCloseEnabled);
    g_prefs.putBool("encst", g_cfg.encoderStallEnabled);
    g_prefs.end();
}

// =============================================================================
// Telegram kuldes (csak akkor fut, amikor a motor NEM mozog!)
// =============================================================================

static String urlEncode(const String& s) {
    String out;
    const char* hex = "0123456789ABCDEF";
    for (size_t i = 0; i < s.length(); i++) {
        uint8_t c = (uint8_t)s[i];
        if (isalnum(c) || c == '-' || c == '_' || c == '.' || c == '~') {
            out += (char)c;
        } else {
            out += '%';
            out += hex[c >> 4];
            out += hex[c & 0x0F];
        }
    }
    return out;
}

static void flushTelegramIfIdle() {
    if (g_pendingTelegram.length() == 0) return;
    if (g_state == State::OPENING || g_state == State::CLOSING || g_state == State::RELIEF_BACKOFF) return;
    if (WiFi.status() != WL_CONNECTED) return;

    String msg = g_pendingTelegram;
    g_pendingTelegram = "";

    WiFiClientSecure client;
    client.setInsecure(); // Egyszeru DIY hasznalathoz (CA tanusitvany lejarat elkerulese)
    HTTPClient http;

    String url = String("https://api.telegram.org/bot") + TELEGRAM_BOT_TOKEN +
                 "/sendMessage?chat_id=" + TELEGRAM_CHAT_ID +
                 "&text=" + urlEncode("☂️ Napernyő: " + msg);

    http.setTimeout(5000);
    if (http.begin(client, url)) {
        int code = http.GET();
        Serial.printf("[Telegram] Kuldes kod=%d\n", code);
        http.end();
    }
}

// =============================================================================
// UDP Szelmero fogadas + Szelvedelmi logika + Offline Watchdog
// =============================================================================

static void pollWindUdp() {
    int pktSize = g_udp.parsePacket();
    if (pktSize <= 0) return;

    char buf[256];
    int len = g_udp.read(buf, sizeof(buf) - 1);
    if (len <= 0) return;
    buf[len] = '\0';

    JsonDocument doc;
    if (deserializeJson(doc, buf) != DeserializationError::Ok) return;

    const char* tok = doc["tok"] | "";
    if (strcmp(tok, PROTOCOL_TOKEN) != 0) return;

    g_windAvgKmh  = doc["avg"]  | 0.0f;
    g_windGustKmh = doc["gust"] | 0.0f;
    g_windRssi    = doc["rssi"] | 0;
    g_lastWindRxMs = millis();
    g_everReceivedWind = true;
    g_offlineCloseTriggered = false;

    // Szelvedelmi kuszob ellenorzes
    bool highAvg  = g_windAvgKmh  >= g_cfg.windAvgLimitKmh;
    bool highGust = g_windGustKmh >= g_cfg.windGustLimitKmh;
    if (highAvg || highGust) {
        bool wasLocked = isWindLockedOut();
        g_windLockoutUntilMs = millis() + (uint32_t)g_cfg.windCooldownMin * 60000UL;

        String why = "Erős szél! Átlag: " + String(g_windAvgKmh, 1) +
                     " km/h, Lökés: " + String(g_windGustKmh, 1) + " km/h";

        if (!isUmbrellaDefinitelyClosed() && g_state != State::CLOSING && g_state != State::PRE_CLOSE_WARN) {
            Serial.println("[SZEL] " + why + " -> Automatikus zaras!");
            startClosing(true, why);
            queueTelegram(why + " — Automatikus zárás elindítva!");
        } else if (!wasLocked) {
            g_lastReason = why + " (tiltás aktív)";
        }
    }
}

static void checkWindOfflineWatchdog() {
    // Indulas utan 60 mp turelmi ido, amíg a Wi-Fi es a szelmero osszeall
    if (millis() < 60000UL) return;

    bool offline = (!g_everReceivedWind && millis() > (uint32_t)g_cfg.windOfflineTimeoutS * 1000UL) ||
                   (g_everReceivedWind && !isWindOnline());

    if (offline && !g_offlineCloseTriggered) {
        g_offlineCloseTriggered = true;
        if (!isUmbrellaDefinitelyClosed()) {
            String why = "Szélmérő kapcsolat megszakadt (> " + String(g_cfg.windOfflineTimeoutS) + " mp)!";
            Serial.println("[WATCHDOG] " + why + " -> Biztonsagi zaras!");
            startClosing(true, why);
            queueTelegram(why + " Biztonságból bezárom a napernyőt.");
        } else {
            queueTelegram("Figyelem: a szélmérő nem küld adatot (az ernyő szerencsére zárva van).");
        }
    }
}

// =============================================================================
// Esti / naplemente automatikus zaras
// =============================================================================

static void checkSunsetAutomation() {
    time_t nowUtc = time(nullptr);
    if (nowUtc < 1700000000L) return; // NTP meg nem szinkronizalt

    struct tm localTm{};
    localtime_r(&nowUtc, &localTm);
    int offsetMin = getLocalUtcOffsetMinutes(nowUtc);
    int sunsetMin = calcSunsetMinutesLocal(localTm, SITE_LATITUDE, SITE_LONGITUDE, offsetMin);
    g_todaySunsetCloseMin = (sunsetMin + g_cfg.sunsetOffsetMin + 1440) % 1440;

    if (!g_cfg.sunsetCloseEnabled) return;
    if (g_lastSunsetCloseYday == localTm.tm_yday) return;

    int nowMin = localTm.tm_hour * 60 + localTm.tm_min;
    if (nowMin >= g_todaySunsetCloseMin && nowMin < g_todaySunsetCloseMin + 10) {
        g_lastSunsetCloseYday = localTm.tm_yday;
        if (!isUmbrellaDefinitelyClosed() && g_state == State::IDLE) {
            String why = "Esti automatikus zárás (naplemente).";
            Serial.println("[NAPLEMENTE] Automatikus zaras!");
            startClosing(true, why);
            queueTelegram("Esti automatikus zárás elindítva.");
        }
    }
}

// =============================================================================
// Fizikai IP65 gombok kezelese
// =============================================================================

static void pollPhysicalButtons() {
    uint32_t now = millis();
    if (now - g_lastBtnActionMs < 350UL) return;

    if (digitalRead(PIN_BTN_STOP) == LOW) {
        g_lastBtnActionMs = now;
        Serial.println("[GOMB] STOP");
        stopMotor(State::IDLE, "Kézi STOP gomb megnyomva.");
        return;
    }
    if (digitalRead(PIN_BTN_CLOSE) == LOW) {
        g_lastBtnActionMs = now;
        Serial.println("[GOMB] ZARAS");
        startClosing(false, "");
        return;
    }
    if (digitalRead(PIN_BTN_OPEN) == LOW) {
        g_lastBtnActionMs = now;
        Serial.println("[GOMB] NYITAS");
        String err;
        if (!startOpening(err)) {
            g_lastReason = err;
            // Rovid dupla csippantas jelzi, ha tiltva van
            digitalWrite(PIN_BUZZER, HIGH); delay(80); digitalWrite(PIN_BUZZER, LOW);
        }
    }
}

// =============================================================================
// Motor allapotgep & 3-szoros biztonsagi felugyelet
// =============================================================================

static void updateMotorStateMachine() {
    uint32_t now = millis();

    // Arammeres frissitese
    if (g_inaOk) {
        g_currentA = fabsf(g_ina.getCurrent());
        g_busVoltageV = g_ina.getBusVoltage();
    } else {
        g_currentA = 0.0f;
        g_busVoltageV = 0.0f;
    }

    switch (g_state) {
        case State::IDLE:
        case State::FAULT:
            setMotorPwm(0, 0);
            digitalWrite(PIN_BUZZER, LOW);
            break;

        case State::PRE_CLOSE_WARN: {
            uint32_t elapsed = now - g_stateEnteredMs;
            // Szaggatott figyelmezteto sipolas (250 ms be / 250 ms ki)
            digitalWrite(PIN_BUZZER, ((elapsed / 250UL) % 2 == 0) ? HIGH : LOW);
            if (elapsed >= PRE_CLOSE_BEEP_MS) {
                digitalWrite(PIN_BUZZER, LOW);
                g_state = State::CLOSING;
                g_stateEnteredMs = now;
                g_lastEncPulseMs = now;
                Serial.println("[Motor] Figyelmeztetes vege -> Zaras indul!");
            }
            break;
        }

        case State::OPENING:
        case State::CLOSING: {
            bool opening = (g_state == State::OPENING);
            uint32_t runMs = now - g_stateEnteredMs;

            // 1. VEDELEM: Fizikai Hall vegallas
            if (opening && isEndstopOpen()) {
                Serial.println("[VEGALLAS] Teljesen NYITVA elerve!");
                if (g_startedFromClosed && g_encoderPos > 20) {
                    // Automatikus uthossz-tanulas sikeres teljes ciklusnal
                    g_cfg.totalEncoderTicks = g_encoderPos;
                    saveSettings();
                } else {
                    g_encoderPos = g_cfg.totalEncoderTicks;
                }
                stopMotor(State::IDLE);
                return;
            }
            if (!opening && isEndstopClose()) {
                Serial.println("[VEGALLAS] Teljesen ZARVA elerve!");
                g_encoderPos = 0;
                stopMotor(State::IDLE);
                return;
            }

            // 2. VEDELEM: Max futasido watchdog
            if (runMs >= (uint32_t)g_cfg.maxRunTimeS * 1000UL) {
                String msg = "Időtúllépés (" + String(g_cfg.maxRunTimeS) + " mp)! Ellenőrizd a végállást és a hajtást.";
                Serial.println("[HIBA] " + msg);
                stopMotor(State::FAULT, msg);
                queueTelegram("HIBA: " + msg);
                return;
            }

            // 3. VEDELEM: INA226 tularam / elakadas
            if (g_inaOk && runMs > INRUSH_BLANKING_MS) {
                if (g_currentA >= g_cfg.currentLimitA) {
                    if (g_overcurrentStartMs == 0) g_overcurrentStartMs = now;
                    if (now - g_overcurrentStartMs >= OVERCURRENT_TRIP_MS) {
                        String msg = "Túláram / elakadás (" + String(g_currentA, 1) + " A)!";
                        Serial.println("[HIBA] " + msg);
                        g_reliefWasOpening = opening;
                        g_lastReason = msg;
                        setMotorPwm(0, 0);
                        g_state = State::RELIEF_BACKOFF;
                        g_stateEnteredMs = now;
                        queueTelegram("HIBA: " + msg + " Motor leállítva.");
                        return;
                    }
                } else {
                    g_overcurrentStartMs = 0;
                }
            }

            // 4. VEDELEM: Enkoder elakadas-figyeles (ha a tengely nem forog)
            if (g_cfg.encoderStallEnabled && runMs > SOFT_START_MS + 500UL) {
                if (now - g_lastEncPulseMs >= ENCODER_STALL_MS) {
                    String msg = "Enkóder nem érzékel forgást (megcsúszás/elakadás)!";
                    Serial.println("[HIBA] " + msg);
                    stopMotor(State::FAULT, msg);
                    queueTelegram("HIBA: " + msg);
                    return;
                }
            }

            // PWM szamitas: lagyinditas + vegallas elotti soft-stop lassitas
            uint8_t targetDuty = PWM_MAX_DUTY;
            int pct = getPositionPercent();
            if ((opening && pct >= 93) || (!opening && pct <= 7)) {
                targetDuty = PWM_SLOW_DUTY;
            }
            uint8_t duty = targetDuty;
            if (runMs < SOFT_START_MS) {
                duty = (uint8_t)((targetDuty * runMs) / SOFT_START_MS);
                if (duty < 60) duty = 60;
            }
            setMotorPwm(opening ? +1 : -1, duty);
            break;
        }

        case State::RELIEF_BACKOFF: {
            // Rovid, kis ereju elleniranyu mozdulat a megszorult mechanika tehermentesitesere
            uint32_t elapsed = now - g_stateEnteredMs;
            if (elapsed < 120UL) {
                setMotorPwm(0, 0);
            } else if (elapsed < 120UL + RELIEF_BACKOFF_MS) {
                setMotorPwm(g_reliefWasOpening ? -1 : +1, PWM_SLOW_DUTY);
            } else {
                stopMotor(State::FAULT);
            }
            break;
        }
    }
}

// =============================================================================
// Webes API vegpontok
// =============================================================================

static const char* stateToName(State s) {
    switch (s) {
        case State::IDLE:           return "IDLE";
        case State::PRE_CLOSE_WARN: return "PRE_CLOSE_WARN";
        case State::OPENING:        return "OPENING";
        case State::CLOSING:        return "CLOSING";
        case State::RELIEF_BACKOFF: return "RELIEF_BACKOFF";
        case State::FAULT:          return "FAULT";
    }
    return "IDLE";
}

static String stateToHungarian() {
    if (g_state == State::FAULT)          return "HIBA / ELAKADÁS";
    if (g_state == State::PRE_CLOSE_WARN) return "FIGYELMEZTETÉS...";
    if (g_state == State::OPENING)        return "NYITÁS...";
    if (g_state == State::CLOSING)        return "ZÁRÁS...";
    if (g_state == State::RELIEF_BACKOFF) return "TEHERMENTESÍTÉS";
    if (isWindLockedOut())                return "SZÉLVÉDELEM ZÁROLVA";
    if (isEndstopClose())                 return "ZÁRVA";
    if (isEndstopOpen())                  return "NYITVA";
    return "RÉSZBEN NYITVA";
}

static void handleApiStatus() {
    JsonDocument doc;
    doc["state"]        = stateToName(g_state);
    doc["state_hu"]     = stateToHungarian();
    doc["pos_pct"]      = getPositionPercent();
    doc["encoder_pos"]  = (int32_t)g_encoderPos;
    doc["end_open"]     = isEndstopOpen();
    doc["end_close"]    = isEndstopClose();
    doc["current_a"]    = g_currentA;
    doc["bus_v"]        = g_busVoltageV;
    doc["ina_ok"]       = g_inaOk;
    doc["wind_online"]  = isWindOnline();
    doc["wind_avg"]     = g_windAvgKmh;
    doc["wind_gust"]    = g_windGustKmh;
    doc["wind_rssi"]    = g_windRssi;
    doc["wind_age_s"]   = g_everReceivedWind ? (int)((millis() - g_lastWindRxMs) / 1000UL) : -1;
    doc["wind_lockout"] = isWindLockedOut();
    doc["last_reason"]  = g_lastReason;

    // Ido es naplemente stringek
    time_t nowUtc = time(nullptr);
    char tbuf[16] = "--:--";
    char sbuf[16] = "--:--";
    if (nowUtc >= 1700000000L) {
        struct tm ltm{};
        localtime_r(&nowUtc, &ltm);
        snprintf(tbuf, sizeof(tbuf), "%02d:%02d", ltm.tm_hour, ltm.tm_min);
        if (g_todaySunsetCloseMin >= 0) {
            snprintf(sbuf, sizeof(sbuf), "%02d:%02d", g_todaySunsetCloseMin / 60, g_todaySunsetCloseMin % 60);
        }
    }
    doc["time_str"]   = tbuf;
    doc["sunset_str"] = g_cfg.sunsetCloseEnabled ? String(sbuf) : String("Kikapcsolva");

    JsonObject cfg = doc["cfg"].to<JsonObject>();
    cfg["wind_avg"]      = g_cfg.windAvgLimitKmh;
    cfg["wind_gust"]     = g_cfg.windGustLimitKmh;
    cfg["cooldown_min"]  = g_cfg.windCooldownMin;
    cfg["offline_s"]     = g_cfg.windOfflineTimeoutS;
    cfg["current_a"]     = g_cfg.currentLimitA;
    cfg["max_run_s"]     = g_cfg.maxRunTimeS;
    cfg["total_ticks"]   = g_cfg.totalEncoderTicks;
    cfg["sunset_offset"] = g_cfg.sunsetOffsetMin;
    cfg["sunset_en"]     = g_cfg.sunsetCloseEnabled;
    cfg["enc_stall_en"]  = g_cfg.encoderStallEnabled;

    String out;
    serializeJson(doc, out);
    g_server.send(200, "application/json", out);
}

static void handleApiCmd() {
    String act = g_server.arg("action");
    JsonDocument resp;
    resp["ok"] = true;

    if (act == "open") {
        String err;
        if (!startOpening(err)) {
            resp["ok"] = false;
            resp["msg"] = err;
        }
    } else if (act == "close") {
        startClosing(false, "");
    } else if (act == "stop") {
        stopMotor(State::IDLE, "Leállítva a webes felületről.");
    } else if (act == "clear_fault") {
        g_windLockoutUntilMs = 0;
        g_lastReason = "";
        stopMotor(State::IDLE);
    } else if (act == "zero_encoder") {
        g_encoderPos = 0;
        resp["msg"] = "Enkóder nullázva (0%).";
    } else if (act == "test_telegram") {
        if (strlen(TELEGRAM_BOT_TOKEN) == 0) {
            resp["ok"] = false;
            resp["msg"] = "Nincs megadva TELEGRAM_BOT_TOKEN a config.h-ban!";
        } else {
            queueTelegram("Teszt üzenet a napernyő vezérlőtől! Minden rendben.");
            resp["msg"] = "Telegram teszt üzenet sorba állítva.";
        }
    } else {
        resp["ok"] = false;
        resp["msg"] = "Ismeretlen parancs";
    }

    String out;
    serializeJson(resp, out);
    g_server.send(200, "application/json", out);
}

static void handleApiSettings() {
    JsonDocument doc;
    if (deserializeJson(doc, g_server.arg("plain")) != DeserializationError::Ok) {
        g_server.send(400, "application/json", "{\"ok\":false,\"msg\":\"Érvénytelen JSON\"}");
        return;
    }

    g_cfg.windAvgLimitKmh     = constrain((float)(doc["wind_avg"] | g_cfg.windAvgLimitKmh), 5.0f, 80.0f);
    g_cfg.windGustLimitKmh    = constrain((float)(doc["wind_gust"] | g_cfg.windGustLimitKmh), 8.0f, 100.0f);
    g_cfg.windCooldownMin     = constrain((int)(doc["cooldown_min"] | g_cfg.windCooldownMin), 1, 180);
    g_cfg.windOfflineTimeoutS = constrain((int)(doc["offline_s"] | g_cfg.windOfflineTimeoutS), 30, 1800);
    g_cfg.currentLimitA       = constrain((float)(doc["current_a"] | g_cfg.currentLimitA), 1.0f, 25.0f);
    g_cfg.maxRunTimeS         = constrain((int)(doc["max_run_s"] | g_cfg.maxRunTimeS), 15, 300);
    g_cfg.totalEncoderTicks   = constrain((int)(doc["total_ticks"] | g_cfg.totalEncoderTicks), 10, 50000);
    g_cfg.sunsetOffsetMin     = constrain((int)(doc["sunset_offset"] | g_cfg.sunsetOffsetMin), -120, 180);
    g_cfg.sunsetCloseEnabled  = doc["sunset_en"] | g_cfg.sunsetCloseEnabled;
    g_cfg.encoderStallEnabled = doc["enc_stall_en"] | g_cfg.encoderStallEnabled;

    saveSettings();
    g_server.send(200, "application/json", "{\"ok\":true}");
}

// =============================================================================
// Setup & Loop
// =============================================================================

static void connectWifiIfNeeded() {
    if (WiFi.status() == WL_CONNECTED) return;
    uint32_t now = millis();
    if (now - g_lastWifiRetryMs < 10000UL) return;
    g_lastWifiRetryMs = now;
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

void setup() {
    Serial.begin(115200);
    delay(200);
    Serial.println("\n=== 6x6 m Napernyo Vezerlo (Node B) indulas ===");

    // Motor azonnal letiltva indulaskor!
    pinMode(PIN_MOTOR_EN, OUTPUT);
    digitalWrite(PIN_MOTOR_EN, LOW);

#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    ledcAttach(PIN_MOTOR_RPWM, PWM_FREQ_HZ, PWM_RES_BITS);
    ledcAttach(PIN_MOTOR_LPWM, PWM_FREQ_HZ, PWM_RES_BITS);
#else
    ledcSetup(PWM_CH_RPWM, PWM_FREQ_HZ, PWM_RES_BITS);
    ledcSetup(PWM_CH_LPWM, PWM_FREQ_HZ, PWM_RES_BITS);
    ledcAttachPin(PIN_MOTOR_RPWM, PWM_CH_RPWM);
    ledcAttachPin(PIN_MOTOR_LPWM, PWM_CH_LPWM);
#endif
    setMotorPwm(0, 0);

    pinMode(PIN_ENDSTOP_OPEN,  INPUT_PULLUP);
    pinMode(PIN_ENDSTOP_CLOSE, INPUT_PULLUP);
    pinMode(PIN_ENC_A,         INPUT_PULLUP);
    pinMode(PIN_ENC_B,         INPUT_PULLUP);
    pinMode(PIN_BTN_OPEN,      INPUT_PULLUP);
    pinMode(PIN_BTN_CLOSE,     INPUT_PULLUP);
    pinMode(PIN_BTN_STOP,      INPUT_PULLUP);
    pinMode(PIN_BUZZER,        OUTPUT);
    pinMode(PIN_STATUS_LED,    OUTPUT);
    digitalWrite(PIN_BUZZER, LOW);
    digitalWrite(PIN_STATUS_LED, LOW);

    attachInterrupt(digitalPinToInterrupt(PIN_ENC_A), onEncoderPulseA, FALLING);

    loadSettings();

    // I2C & INA226 inicializalas
    Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
    if (g_ina.begin()) {
        g_ina.setMaxCurrentShunt(INA226_MAX_AMPS, INA226_SHUNT_OHM);
        g_ina.setAverage(INA226_16_SAMPLES);
        g_inaOk = true;
        Serial.println("[INA226] Sikeresen inicializalva.");
    } else {
        g_inaOk = false;
        Serial.println("[INA226] FIGYELEM: nem talalhato az I2C buszon!");
    }

    // Wi-Fi + NTP + mDNS + OTA
    WiFi.mode(WIFI_STA);
    WiFi.setHostname(DEVICE_HOSTNAME);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    uint32_t t0 = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - t0 < 15000UL) {
        delay(250);
        Serial.print(".");
    }
    Serial.println();

    if (WiFi.status() == WL_CONNECTED) {
        Serial.printf("[WiFi] IP: %s\n", WiFi.localIP().toString().c_str());
        if (MDNS.begin(DEVICE_HOSTNAME)) {
            Serial.printf("[mDNS] http://%s.local\n", DEVICE_HOSTNAME);
        }
    }

    configTzTime(POSIX_TZ, NTP_SERVER_1, NTP_SERVER_2);

    g_udp.begin(WIND_UDP_PORT);
    Serial.printf("[UDP] Szelmero port hallgatasa: %u\n", WIND_UDP_PORT);

    ArduinoOTA.setHostname(DEVICE_HOSTNAME);
    ArduinoOTA.setPassword(OTA_PASSWORD);
    ArduinoOTA.onStart([]() { stopMotor(State::IDLE); });
    ArduinoOTA.begin();

    g_server.on("/", HTTP_GET, []() { g_server.send_P(200, "text/html", INDEX_HTML); });
    g_server.on("/api/status", HTTP_GET, handleApiStatus);
    g_server.on("/api/cmd", HTTP_POST, handleApiCmd);
    g_server.on("/api/settings", HTTP_POST, handleApiSettings);
    g_server.begin();

    // 30 mp hardveres Watchdog (Arduino-ESP32 2.x es 3.x kompatibilis)
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdtCfg = { .timeout_ms = 30000, .idle_core_mask = 0, .trigger_panic = true };
    esp_task_wdt_reconfigure(&wdtCfg);
#else
    esp_task_wdt_init(30, true);
#endif
    esp_task_wdt_add(nullptr);
}

void loop() {
    esp_task_wdt_reset();
    connectWifiIfNeeded();
    ArduinoOTA.handle();
    g_server.handleClient();

    pollWindUdp();
    pollPhysicalButtons();
    updateMotorStateMachine();
    checkWindOfflineWatchdog();
    checkSunsetAutomation();
    flushTelegramIfIdle();

    // Allapot LED: gyors villogas hiba/zaras kozben, folyamatos ha OK
    static uint32_t lastLedMs = 0;
    uint32_t ledPeriod = (g_state == State::FAULT) ? 200UL :
                         (g_state == State::OPENING || g_state == State::CLOSING) ? 500UL : 2000UL;
    if (millis() - lastLedMs >= ledPeriod) {
        lastLedMs = millis();
        digitalWrite(PIN_STATUS_LED, !digitalRead(PIN_STATUS_LED));
    }
}
