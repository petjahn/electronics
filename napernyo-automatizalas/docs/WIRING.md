# Bekötési rajz és lábkiosztás (Node A & Node B)

Minden lábkiosztás pontosan megegyezik a `firmware/` könyvtárban lévő kóddal. Az ESP32 WROOM-32 **strapping** lábait (`GPIO 0, 2, 12, 15`) és a flash lábait (`GPIO 6–11`) szándékosan elkerültük a megbízható indulás érdekében.

---

## 1. Node B – Napernyő vezérlő (ESP32 DevKit V1)

### 1.1 Tápellátási lánc és védelem (KRITIKUS!)

```text
[230V AC] ---> [24V 10-15A IP67 táp] ===(IP67 2p csatlakozó)===> [20A biztosíték]
                                                                       |
                    +---- [TVS SMBJ28CA + 1000uF/50V + 100nF] ---------+
                    |                                                  |
                    +---> [BTS7960 B+ / B-] ---> M+ ---> [INA226 Sönt] ---> [24V Motor +]
                    |                       ---> M- ----------------------> [24V Motor -]
                    |
                    +---> [24V->5V Buck (min. 36V bemenetű)] ---> 5V (VIN) ESP32
                                                             ---> 5V BTS7960 VCC
                                                             ---> 5V Piezo Buzzer
                                                             ---> 3.3V (ESP32 3V3) -> INA226, Hall szenzorok
```

> **Fontos:**
> 1. **Közös GND:** A 24V negatív (`GND`), a Buck kimeneti `GND`, a BTS7960 logikai `GND` és az ESP32 `GND` **egyetlen csillagpontban** találkozzanak, a nagyáramú motorvezetékek ne az ESP32 közelében fussanak!
> 2. **Hardveres lehúzó ellenállás a motor engedélyezésen (`GPIO 27`):** Tegyél egy **10 kΩ ellenállást a BTS7960 `R_EN/L_EN` és a `GND` közé**, hogy az ESP32 újraindulásakor vagy programozás közben a motor garantáltan le legyen tiltva.
> 3. **INA226 árammérés helye:** A **24V tápági (high-side) mérés** a legbiztonságosabb: a 24V táp és a BTS7960 `B+` közé kösd az INA226 söntjét (a BTS7960 tápáramát méri, így **mindkét forgásirányban** pozitív áramot olvasol, és nem kell bipoláris feszültségváltást elviselnie a motor kapcsain!).
>    - `INA226 V+` → 24V (biztosíték után)
>    - `INA226 V-` → BTS7960 `B+`
>    - *Figyelem:* Az INA226 közös módusú feszültsége max. **36V** — 24V-os rendszeren tökéletes (az INA219 csak 26V-ig bírja, ezért **INA226** kell!).

---

### 1.2 ESP32 GPIO lábkiosztás (Node B)

| ESP32 láb | Funkció | Csatlakoztatott elem | Külső alkatrész / Megjegyzés |
|---|---|---|---|
| **GPIO 25** | `RPWM` | BTS7960 `RPWM` (Nyitás PWM) | 1 kΩ soros védőellenállás ajánlott |
| **GPIO 26** | `LPWM` | BTS7960 `LPWM` (Zárás PWM) | 1 kΩ soros védőellenállás ajánlott |
| **GPIO 27** | `MOTOR_EN` | BTS7960 `R_EN` + `L_EN` (összekötve) | **10 kΩ pull-down GND-re** (boot-védelem) |
| **GPIO 21** | `I2C_SDA` | INA226 `SDA` | Modulon általában van pull-up (4,7 kΩ 3,3V-ra) |
| **GPIO 22** | `I2C_SCL` | INA226 `SCL` | Modulon általában van pull-up (4,7 kΩ 3,3V-ra) |
| **GPIO 32** | `ENDSTOP_OPEN` | A3144 Hall szenzor (Nyitva végállás) | **4,7–10 kΩ pull-up 3,3V-ra + 100 nF GND-re** (aktív LOW) |
| **GPIO 33** | `ENDSTOP_CLOSE` | A3144 Hall szenzor (Zárva végállás) | **4,7–10 kΩ pull-up 3,3V-ra + 100 nF GND-re** (aktív LOW) |
| **GPIO 18** | `ENC_A` | A3144 Hall szenzor (Enkóder A) | 4,7 kΩ pull-up 3,3V-ra + 10 nF GND-re (megszakítás) |
| **GPIO 19** | `ENC_B` | A3144 Hall szenzor (Enkóder B, opcionális) | 4,7 kΩ pull-up 3,3V-ra + 10 nF GND-re (irányhoz) |
| **GPIO 16** | `BTN_OPEN` | IP65 Nyitás gomb (NO → GND) | 10 kΩ pull-up 3,3V-ra + 100 nF GND-re |
| **GPIO 17** | `BTN_CLOSE` | IP65 Zárás gomb (NO → GND) | 10 kΩ pull-up 3,3V-ra + 100 nF GND-re |
| **GPIO 4** | `BTN_STOP` | IP65 Stop gomb (NO → GND) | 10 kΩ pull-up 3,3V-ra + 100 nF GND-re |
| **GPIO 13** | `BUZZER_PIN` | 5V piezo csipogó (BC547/2N2222-n át) | 1 kΩ bázisellenállás |
| **GPIO 14** | `STATUS_LED` | Külső állapotjelző LED | 330 Ω soros ellenállás |

#### A3144 Hall-szenzor lábkiosztás (feliratos lapos oldal néz feléd, lábak lefelé):
1. Bal láb (`1`): **VCC** (3,3V – 5V; ESP32-nél kösd **3,3V**-ra!)
2. Középső láb (`2`): **GND**
3. Jobb láb (`3`): **OUT** (open-collector → 4,7–10 kΩ ellenállással 3,3V-ra felhúzva!)

---

### 1.3 Téli bontócsatlakozók (IP67 SP16 / GX16)

- **Csatlakozó 1 (2 pólusú, min. 15A – 24V táp):**
  - Pin 1: `+24V` (piros, 1,5 mm²)
  - Pin 2: `GND` (fekete, 1,5 mm²)
- **Csatlakozó 2 (4 pólusú – oszlopon lévő végállás szenzorok):**
  - Pin 1: `+3,3V`
  - Pin 2: `GND`
  - Pin 3: `ENDSTOP_OPEN` jel
  - Pin 4: `ENDSTOP_CLOSE` jel
- **Csatlakozó 3 (2 pólusú, min. 15A – motor, ha a motor külön vehető le a doboztól):**
  - Pin 1: `M+` (1,5 mm²)
  - Pin 2: `M-` (1,5 mm²)

---

## 2. Node A – Távoli szélmérő (ESP32 vagy ESP32-C3)

| ESP32 / C3 láb | Funkció | Csatlakoztatott elem | Megjegyzés |
|---|---|---|---|
| **GPIO 4** | `ANEMOMETER_PIN` | A3144 Hall szenzor `OUT` (vagy kész NPN anemométer jel) | **4,7 kΩ pull-up 3,3V-ra + 10 nF GND-re** |
| **GPIO 2** *(C3 SuperMini-n: GPIO 8)* | `LED_PIN` | Beépített / külső állapot LED | Konfigurálható a `config.h`-ban |
| **3V3 / GND** | Szenzor táp | A3144 `VCC` / `GND` | Kész 12V-os NPN anemométernél külön 12V táp, de a jel kimenet nyitott kollektoros (csak közös GND + 3,3V pull-up kell — **SOHA** ne köss 12V-ot közvetlenül GPIO-ra!) |
| **5V (USB)** | Tápellátás | 5V USB tápegység | Házfal / melléképület aljzatról |

---

## 3. Árnyékolás és kültéri zajvédelem (tippek)

- A motorvezetékeket (`M+`, `M-`) **sodord össze** (twisted pair), és legalább 5–10 cm távolságra vezesd a Hall-szenzorok és gombok vezetékeitől.
- Minden 1 méternél hosszabb szenzor/gomb vezetéknél a vezérlődoboz belsejében (az ESP32 láb közvetlen közelében) legyen meg a **4,7–10 kΩ külső pull-up + 100 nF kerámia kondenzátor GND-re** (RC aluláteresztő szűrő). Ezzel megszűnnek a motor PWM miatti téves végállás-jelzések.
