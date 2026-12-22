# Alkatrészlista (BOM) – 6×6 m napernyő automatizálás

A lista úgy lett összeállítva, hogy **minden, ami 3D nyomtatható (ASA/PETG), nyomtatott**, a nagy terhelésű pontokon (10–25 Nm tengelynyomaték, oszloprögzítés) pedig **olcsó, barkácsboltban kapható fém elemek** adják a mechanikai tartást.

Becsült összköltség: **~35 000 – 55 000 Ft** (attól függően, hogy új vagy bontott 24V-os motort és DIY vagy kész szélmérőt használsz).

---

## 1. Hajtás és tápellátás (Node B – napernyő)

| Tétel | Specifikáció / Javasolt típus | Db | Becsült ár (Ft) | Megjegyzés |
|---|---|---:|---:|---|
| **24V csigahajtóműves DC motor** | 24V DC, 80–120 W, **30–50 RPM**, min. **20–30 Nm** nyomaték (pl. 24V teherautó/busz ablaktörlő motor, vagy 63ZY/76ZY/ZD1631 csigahajtóműves motor) | 1 | 10 000 – 22 000 | **Ne** vegyél kis 5840-31ZY / 5840-555 motort — 5–7 Nm felett ledarálja a fogaskereket! |
| **24V kültéri tápegység** | 24V DC, **10–15 A (240–360 W)**, IP67 (pl. Mean Well LPV/XLG vagy IP67 LED táp) | 1 | 8 000 – 14 000 | A 10–15 A az indulási és elakadási áramcsúcs miatt kell. |
| **Motorvezérlő (H-híd)** | **BTS7960 (IBT-2, 43A)** modul *(vagy prémium opció: Cytron MD20A)* | 1 | 2 500 – 4 000 | PWM lágyindításhoz és irányváltáshoz. |
| **Árammérő modul** | **INA226** I2C modul + külső **20A / 75mV sönt** *(vagy beépített 2 mΩ/5 mΩ sönttel, ha 20A-ig bírja)* | 1 | 1 500 – 3 000 | Fontos: a gyári kis 0,1 Ω-os INA226 lapka csak ~0,8 A-ig mér! A 0,1 Ω söntöt cserélni kell 2–5 mΩ-osra, vagy külső 20A/75mV söntre kötni. |
| **Step-down (Buck) modul** | 24V → 5V, min. 2–3A (pl. LM2596HV / MP1584 / Mini560 5V, min. 36V bemenetű!) | 1 | 800 – 1 500 | **Fontos:** min. 36V-os bemenetű legyen, mert a 24V táp + motor visszarúgás kinyírja a 28V-os lapkákat. |
| **Biztosíték + tartó** | 20A autós késes biztosíték + vízálló tartó | 1 | 500 | 24V főágba, közvetlenül a táp után. |
| **Túlfeszültség-védelem** | 1× **SMBJ28CA** (vagy 1.5KE30CA) kétirányú TVS dióda + 1× 1000 µF / 50V elkó + 100 nF kerámia kondik | 1 csomag | 800 | Motor-visszarúgás (induktív tüske) ellen a 24V ágon. |

---

## 2. Vezérlő elektronika és szenzorok (Node B)

| Tétel | Specifikáció / Javasolt típus | Db | Becsült ár (Ft) | Megjegyzés |
|---|---|---:|---:|---|
| **ESP32 modul** | ESP32 DevKit V1 (WROOM-32, 30 vagy 38 lábú) | 1 | 2 200 – 3 000 | Beépített Wi-Fi, 2 mag, elegendő GPIO. |
| **Hall-szenzorok** | **A3144** (unipoláris, open-collector) TO-92 | 4 | 600 | 2× végállás + 1–2× tengely-enkóder (2 tartalékkal érdemes 5–10 db-ot venni). |
| **Neodímium mágnesek** | Ø6×3 mm vagy Ø8×3 mm N35/N52 mágnes | 10 | 800 | 6 db az enkóder tárcsába + 1–2 db a végállás csúszkára. |
| **Fizikai nyomógombok** | **IP65 fém nyomógomb** (12 mm vagy 16 mm, pillanatkapcsoló, NO) | 3 | 2 500 – 3 500 | Nyitás / Zárás / Stop az oszlopon lévő doboz fedelére. |
| **Csipogó (figyelmeztető)** | 5V aktív piezo buzzer + 1× 2N2222 / BC547 tranzisztor + 1 kΩ ellenállás | 1 | 400 | 3 mp figyelmeztető sípolás automata szél/esti zárás előtt. |
| **Kötődoboz (IP65)** | Min. **150×110×70 mm** (vagy 200×120×75 mm) UV-álló IP65 műanyag doboz | 1 | 2 500 – 4 000 | Benne 3D nyomtatott belső szerelőlap (`electronics_tray.scad`). |
| **Vízálló csatlakozók (téliesítés)** | 1× **SP16 / GX16-IP67 2 pólusú** (24V táp, min. 15A) + 1× **4–6 pólusú** (végállások) | 2 pár | 2 500 – 4 000 | Ősszel 1 perc alatt szétbontható és bevihető. |
| **Apró elektronika** | 10 kΩ és 4,7 kΩ ellenállások, 100 nF kondik, sorkapcsok (WAGO 221 / csavaros), 2×1,5 mm² gumikábel (motorhoz/táphoz), árnyékolt/sodrott 3-eres kábel (szenzorokhoz), zsugorcső | 1 csomag | 2 500 | Külső pull-up + RC szűrés a kültéri zavarok ellen. |

---

## 3. Távoli szélmérő egység (Node A – DIY 3D nyomtatott vagy kész)

### Közös rész (mindkét opcióhoz):
| Tétel | Specifikáció | Db | Becsült ár (Ft) | Megjegyzés |
|---|---|---:|---:|---|
| **ESP32 / ESP32-C3** | ESP32 DevKit vagy ESP32-C3 SuperMini | 1 | 1 500 – 2 500 | Házfalon/eresznél, 5V USB táppal. |
| **5V USB tápegység** | 5V 1A/2A megbízható telefontöltő | 1 | 1 500 | Meglévő régi töltő is tökéletes. |
| **Kis IP65 doboz** | ~85×85×50 mm | 1 | 1 200 | ESP32 védelmére. |

### A opció – 100% DIY 3D nyomtatott anemométer (`cad/diy_anemometer.scad`):
| Tétel | Specifikáció | Db | Becsült ár (Ft) | Megjegyzés |
|---|---|---:|---:|---|
| **Golyóscsapágy** | **608-2RS** (rozsdamentes acél ajánlott, 8×22×7 mm) | 2 | 1 200 – 2 000 | Gördeszka csapágy — zsírját WD-40/féktisztítóval érdemes kiöblíteni és pár csepp vékony műszerolajjal kenni, hogy kis szélben is forogjon! |
| **Tengely** | M8 menetes szár (kb. 70 mm) + 2× M8 önzáró anya + alátétek | 1 | 400 | Barkácsboltból. |
| **Hall-szenzor + mágnes** | 1× **A3144** + 1–2× Ø6×3 mm neodímium mágnes | 1 szett | 300 | A rotor aljába süllyesztett mágnesekkel. |
| **3D filament** | ~80 g **ASA** vagy **PETG** | – | ~800 | Világos színű (fehér/szürke) ajánlott UV miatt. |

### B opció – Kész kültéri impulzusos anemométer (ha nem akarsz kalibrálni):
- 3-kanalas, alumínium vagy polikarbonát **5V–24V NPN/Hall impulzusos anemométer** (~5 000 – 10 000 Ft, pl. AliExpress / hazai webshopok). A firmware mindkettőt támogatja egyetlen konstans átírásával!

---

## 4. Mechanikai DIY elemek és 3D nyomtatás (Node B)

| Tétel | Specifikáció | Db | Becsült ár (Ft) | Megjegyzés |
|---|---|---:|---:|---|
| **3D filament** | ~400–600 g **ASA** (legjobb) vagy **PETG** (minimum, világos színben) | 1 tekercs | 6 000 – 9 000 | **PLA tilos kültérre!** 4–5 falvastagság, 40–50% gyroid kitöltés. |
| **Oszlopbilincs** | 2× rozsdamentes **U-bilincs / kipufogóbilincs** vagy nagy teherbírású csőbilincs (az oszlop átmérőjéhez mérve) | 2 | 1 500 – 3 000 | Ez viseli a 25 Nm reakciónyomatékot a 3D nyomtatott nyereg alatt. |
| **Fém megerősítő laposvas** | 2 db 20×3 mm vagy 25×4 mm alumínium/acél laposvas (~150 mm) | 2 | 1 000 | A 3D konzolba süllyesztett nyomatékkar, hogy nyári melegben se deformálódjon. |
| **Fém tengelykapcsoló / hüvely** | Acél csőhüvely / kulcsfej (dugókulcs!) vagy kész körmös kuplung a tengely méretére + **Ø4–5 mm acél biztosító-csapszeg (R-stift / rugós stift)** | 1 | 1 500 – 3 500 | **DIY trükk:** ha a napernyő tengelye hatszög/négyszög, egy filléres krómozott **dugókulcsfej** tökéletes, elnyűhetetlen fém betét a 3D nyomtatott kuplung-házba! |
| **Kötőelemek (rozsdamentes A2)** | M6 / M8 csavarok, **2× M6 szárnyascsavar vagy csillagfejű gomb** (gyors kézi leszereléshez), M4×12–20 csavarok, M3 sárgaréz hőbeolvasztós betétek | 1 csomag | 2 000 | Rozsdamentes (A2) legyen, hogy ne rohadjon össze egy szezon után! |
