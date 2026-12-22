// =============================================================================
// Node A – Tavoli szelmero firmware (ESP32 / ESP32-C3)
// =============================================================================
// Feladatok:
//  - Hall/NPN impulzusok megszakitasos szamlalasa zajszuressel
//  - 1 mp-es pillanatnyi szel, 10 mp-es gordulo atlag es 10 mp-es csucslokes
//  - 2 mp-enkent (eros lokesnel 1 mp-enkent) UDP JSON eletjel a napernyonek
//  - Helyi webes diagnosztika (http://szelmero.local es /status) + ArduinoOTA
//  - Hardveres Watchdog (30 mp) a 24/7 stabilitasert
// =============================================================================

#include <Arduino.h>
#include <WiFi.h>
#include <WiFiUdp.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <ArduinoOTA.h>
#include <ArduinoJson.h>
#include <esp_task_wdt.h>

#include "protocol.h"

#if __has_include("config.h")
  #include "config.h"
#else
  #warning "config.h nem talalhato, a config.h.example alapertelmezett ertekei kerulnek forditasra!"
  #include "config.h.example"
#endif

// --- Megszakitasos impulzusszamlalo ---
static volatile uint32_t g_pulseCount = 0;
static volatile uint32_t g_lastPulseUs = 0;

void IRAM_ATTR onAnemometerPulse() {
    uint32_t nowUs = micros();
    if ((uint32_t)(nowUs - g_lastPulseUs) >= MIN_PULSE_US) {
        g_pulseCount++;
        g_lastPulseUs = nowUs;
    }
}

// --- Gordulo ablak (10 x 1 mp) ---
static constexpr size_t WINDOW_SEC = 10;
static float g_samplesKmh[WINDOW_SEC] = {0};
static size_t g_sampleIdx = 0;
static size_t g_sampleFilled = 0;

static float g_lastHz = 0.0f;
static float g_lastInstKmh = 0.0f;
static float g_avgKmh = 0.0f;
static float g_gustKmh = 0.0f;
static uint32_t g_seq = 0;
static uint32_t g_lastSampleMs = 0;
static uint32_t g_lastTxMs = 0;
static uint32_t g_lastWifiRetryMs = 0;

static WiFiUDP g_udp;
static WebServer g_server(80);
static IPAddress g_targetIp;

static void connectWifiIfNeeded() {
    if (WiFi.status() == WL_CONNECTED) return;
    uint32_t now = millis();
    if (now - g_lastWifiRetryMs < 10000UL) return;
    g_lastWifiRetryMs = now;

    Serial.println("[WiFi] Csatlakozas...");
    WiFi.mode(WIFI_STA);
    WiFi.setHostname(DEVICE_HOSTNAME);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
}

static void sendWindPacket() {
    if (WiFi.status() != WL_CONNECTED) return;

    JsonDocument doc;
    doc["tok"]  = PROTOCOL_TOKEN;
    doc["seq"]  = ++g_seq;
    doc["avg"]  = roundf(g_avgKmh * 10.0f) / 10.0f;
    doc["gust"] = roundf(g_gustKmh * 10.0f) / 10.0f;
    doc["hz"]   = roundf(g_lastHz * 100.0f) / 100.0f;
    doc["rssi"] = WiFi.RSSI();
    doc["up"]   = millis() / 1000UL;

    char payload[220];
    size_t n = serializeJson(doc, payload, sizeof(payload));

    if (g_udp.beginPacket(g_targetIp, WIND_UDP_PORT)) {
        g_udp.write(reinterpret_cast<const uint8_t*>(payload), n);
        g_udp.endPacket();
    }

    // Rovid LED villantas sikeres kuldeskor
    digitalWrite(LED_PIN, HIGH);
    delay(15);
    digitalWrite(LED_PIN, LOW);
}

static void handleRoot() {
    String html = F(
        "<!doctype html><html lang='hu'><head><meta charset='utf-8'>"
        "<meta name='viewport' content='width=device-width,initial-scale=1'>"
        "<meta http-equiv='refresh' content='2'>"
        "<title>Szelmero diagnosztika</title>"
        "<style>body{font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:20px;max-width:460px;margin:auto}"
        ".card{background:#1e293b;border-radius:14px;padding:18px;box-shadow:0 4px 20px rgba(0,0,0,.3)}"
        "h1{margin:0 0 12px;font-size:20px}.val{font-size:32px;font-weight:700;color:#38bdf8}"
        "table{width:100%;margin-top:12px;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #334155}"
        "td:last-child{text-align:right;font-weight:600}</style></head><body><div class='card'>"
        "<h1>Szelmero (Node A)</h1><div class='val'>");
    html += String(g_avgKmh, 1) + F(" km/h</div><table>");
    html += F("<tr><td>Csucslokes (10 mp)</td><td>") + String(g_gustKmh, 1) + F(" km/h</td></tr>");
    html += F("<tr><td>Pillanatnyi (1 mp)</td><td>") + String(g_lastInstKmh, 1) + F(" km/h</td></tr>");
    html += F("<tr><td>Frekvencia (kalibracio)</td><td>") + String(g_lastHz, 2) + F(" Hz</td></tr>");
    html += F("<tr><td>Wi-Fi jelerosseg</td><td>") + String(WiFi.RSSI()) + F(" dBm</td></tr>");
    html += F("<tr><td>Kuldott csomagok</td><td>") + String(g_seq) + F("</td></tr>");
    html += F("<tr><td>Uptime</td><td>") + String(millis() / 1000UL) + F(" mp</td></tr>");
    html += F("</table></div></body></html>");
    g_server.send(200, "text/html", html);
}

static void handleStatusJson() {
    JsonDocument doc;
    doc["avg_kmh"]  = roundf(g_avgKmh * 10.0f) / 10.0f;
    doc["gust_kmh"] = roundf(g_gustKmh * 10.0f) / 10.0f;
    doc["inst_kmh"] = roundf(g_lastInstKmh * 10.0f) / 10.0f;
    doc["hz"]       = roundf(g_lastHz * 100.0f) / 100.0f;
    doc["rssi"]     = WiFi.RSSI();
    doc["seq"]      = g_seq;
    doc["uptime_s"] = millis() / 1000UL;

    String out;
    serializeJson(doc, out);
    g_server.send(200, "application/json", out);
}

void setup() {
    Serial.begin(115200);
    delay(200);
    Serial.println("\n=== Napernyo Szelmero (Node A) indulas ===");

    pinMode(LED_PIN, OUTPUT);
    digitalWrite(LED_PIN, LOW);

    pinMode(ANEMOMETER_PIN, INPUT_PULLUP);
    attachInterrupt(digitalPinToInterrupt(ANEMOMETER_PIN), onAnemometerPulse, FALLING);

    if (!g_targetIp.fromString(TARGET_UMBRELLA_IP)) {
        g_targetIp = IPAddress(255, 255, 255, 255);
    }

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
        Serial.printf("[WiFi] Csatlakozva! IP: %s\n", WiFi.localIP().toString().c_str());
        if (MDNS.begin(DEVICE_HOSTNAME)) {
            Serial.printf("[mDNS] http://%s.local\n", DEVICE_HOSTNAME);
        }
    } else {
        Serial.println("[WiFi] Nem sikerult elsore, hatterben ujraprobalja.");
    }

    ArduinoOTA.setHostname(DEVICE_HOSTNAME);
    ArduinoOTA.setPassword(OTA_PASSWORD);
    ArduinoOTA.begin();

    g_server.on("/", handleRoot);
    g_server.on("/status", handleStatusJson);
    g_server.begin();

    // 30 mp-es task watchdog (Arduino-ESP32 2.x es 3.x kompatibilis)
#if defined(ESP_ARDUINO_VERSION_MAJOR) && (ESP_ARDUINO_VERSION_MAJOR >= 3)
    esp_task_wdt_config_t wdtCfg = { .timeout_ms = 30000, .idle_core_mask = 0, .trigger_panic = true };
    esp_task_wdt_reconfigure(&wdtCfg);
#else
    esp_task_wdt_init(30, true);
#endif
    esp_task_wdt_add(nullptr);

    g_lastSampleMs = millis();
    g_lastTxMs = millis();
}

void loop() {
    esp_task_wdt_reset();
    connectWifiIfNeeded();
    ArduinoOTA.handle();
    g_server.handleClient();

    uint32_t now = millis();

    // 1 masodpercenkent mintavetelezes
    if (now - g_lastSampleMs >= 1000UL) {
        float dtSec = (now - g_lastSampleMs) / 1000.0f;
        g_lastSampleMs = now;

        noInterrupts();
        uint32_t pulses = g_pulseCount;
        g_pulseCount = 0;
        interrupts();

        g_lastHz = pulses / dtSec;
        float rps = g_lastHz / PULSES_PER_REV;
        g_lastInstKmh = rps * WIND_KMH_PER_RPS;

        g_samplesKmh[g_sampleIdx] = g_lastInstKmh;
        g_sampleIdx = (g_sampleIdx + 1) % WINDOW_SEC;
        if (g_sampleFilled < WINDOW_SEC) g_sampleFilled++;

        float sum = 0.0f;
        float peak = 0.0f;
        for (size_t i = 0; i < g_sampleFilled; i++) {
            sum += g_samplesKmh[i];
            if (g_samplesKmh[i] > peak) peak = g_samplesKmh[i];
        }
        g_avgKmh = (g_sampleFilled > 0) ? (sum / g_sampleFilled) : 0.0f;
        g_gustKmh = peak;

        Serial.printf("[Szel] inst=%.1f avg=%.1f gust=%.1f km/h (%.2f Hz)\n",
                      g_lastInstKmh, g_avgKmh, g_gustKmh, g_lastHz);
    }

    // Kuldes: normal esetben 2 mp-enkent, eros lokesnel azonnal (1 mp-enkent)
    uint32_t txPeriod = (g_lastInstKmh >= WIND_FAST_TX_GUST_KMH) ? 1000UL : WIND_TX_INTERVAL_MS;
    if (now - g_lastTxMs >= txPeriod) {
        g_lastTxMs = now;
        sendWindPacket();
    }
}
