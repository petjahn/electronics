# 6×6 m-es napernyő automatizálása (ESP32 + DIY 3D nyomtatás)

Nagy méretű (**6×6 m = 36 m²**), középoszlopos, önzáró mechanikájú napernyő motoros nyitása és zárása:
- **Helyi Wi-Fi-s, telefonról használható webes felülettel** (kezdőképernyőre kirakható PWA-szerű UI) és **fizikai vízálló nyomógombokkal** az oszlopon.
- **Vezeték nélküli, távoli szélmérővel** (Wi-Fi UDP kapcsolat + 3–5 perces offline fail-safe zárás).
- **Automatikus esti (naplemente) zárással** (NTP + helyi csillagászati naplemente-számítás).
- **Telegram értesítésekkel** (szél miatti zárás, elakadás, szélmérő kimaradás).
- **Háromszoros védelemmel** (mágneses Hall végállások + tengely-enkóder + INA226 motoráram-figyelés).
- **Gyors kézi visszaállítással** (<15 mp: biztosító-csapszeg kihúzása + motorblokk leemelése → gyári 21 cm-es tekerőkar visszatehető) és **téliesíthető IP67 csatlakozókkal**.

---

## Rendszer-áttekintés

```mermaid
flowchart LR
    subgraph NodeA["Node A – Távoli szélmérő (230V/5V USB)"]
        ANEM["3-kanalas Hall anemométer\n(DIY 3D + 608 csapágy vagy kész)"] --> ESPA["ESP32 / ESP32-C3"]
    end

    subgraph LAN["Otthoni Wi-Fi hálózat"]
        ROUTER["Wi-Fi Router"]
        PHONE["Telefon / Böngésző\nhttp://napernyo.local"]
        TG["Telegram Bot\n(értesítések)"]
    end

    subgraph NodeB["Node B – Napernyő vezérlő (24V IP67 táp)"]
        ESPB["ESP32 DevKit"]
        BTS["BTS7960 43A H-híd"]
        INA["INA226 árammérő"]
        MOT["24V 80–120W csigahajtóműves\nDC motor (30–50 RPM, 20–35 Nm)"]
        HALL["2× Hall végállás + Enkóder"]
        BTN["IP65 Nyit / Zár / Stop gombok\n+ figyelmeztető csipogó"]

        ESPB --> BTS --> INA --> MOT
        HALL --> ESPB
        INA -. I2C .-> ESPB
        BTN --> ESPB
    end

    ESPA -- "UDP JSON (2 mp-enként)\nszél + lökés + életjel" --> ROUTER
    ROUTER --> ESPB
    PHONE <--> ROUTER
    ESPB -- "HTTPS riasztás" --> ROUTER --> TG
```

---

## Könyvtárszerkezet

- **[`docs/ASSEMBLY_GUIDE.md`](./docs/ASSEMBLY_GUIDE.md) – Lépésről lépésre összeszerelési útmutató (kezdőknek is):** mérések, 3D nyomtatási lista, alaptechnikák, az egyes részegységek (szélmérő, vezérlődoboz, mechanika) összerakása, majd a teljes rendszer felszerelése és hibaelhárítása.
- [`docs/BOM.md`](./docs/BOM.md) – Részletes alkatrészlista (DIY 3D + fém megerősítés + elektronika + költségbecslés).
- [`docs/WIRING.md`](./docs/WIRING.md) – Komplett bekötési rajz, ESP32 lábkiosztás, táp- és túlfeszültség-védelem, IP67 téli bontócsatlakozók.
- [`docs/CALIBRATION_AND_SAFETY.md`](./docs/CALIBRATION_AND_SAFETY.md) – Beüzemelés, asztali teszt, áramkorlát- és szélmérő-kalibráció, Telegram bot beállítása.
- [`cad/`](./cad/) – Teljesen paraméterezhető **OpenSCAD** 3D modellek (minden méret egyetlen fájlban, a [`cad/params.scad`](./cad/params.scad)-ban állítható):
  - `pole_motor_mount.scad` – Oszlopra bilincselhető fém-megerősített tartó + gyorsan oldható motorbölcső + esővédő tető.
  - `coupler_and_encoder.scad` – Gyorsstiftes tengelykapcsoló-ház (fém hüvelyhez/csapszeghez) + beépített 6 mágneses Hall enkóder-tárcsa.
  - `endstop_clips.scad` – Oszlopra rögzíthető Hall végállás-tartók + csúszka mágnestartó.
  - `electronics_tray.scad` – Belső szerelőlap IP65 kötődobozhoz (ESP32, BTS7960, INA226, step-down, sorkapocs).
  - `diy_anemometer.scad` – 100%-ban 3D nyomtatható, 2× 608-2RS csapágyas, A3144 Hall-szenzoros szélmérő.
- [`firmware/common/protocol.h`](./firmware/common/protocol.h) – Közös UDP csomagformátum a szélmérő és a napernyő között.
- [`firmware/wind_sensor/`](./firmware/wind_sensor/) – PlatformIO firmware a távoli szélmérőhöz (Node A).
- [`firmware/umbrella_controller/`](./firmware/umbrella_controller/) – PlatformIO firmware + beépített magyar nyelvű webes felület a napernyőhöz (Node B).

---

## 0. lépés – Mérések, mielőtt a végleges konzolokat kinyomtatod

A firmware és az elektronika már most összerakható és asztalon tesztelhető. Amint hozzáférsz a napernyőhöz, ezt a 4 adatot írd be a [`cad/params.scad`](./cad/params.scad) fájlba:

1. **Tekerőtengely profilja és mérete** (a 21 cm-es kar levétele után): pl. hatszög/négyszög/kerek, mm-ben mérve, kilógó hossz, meglévő stiftfurat átmérője.
2. **Középoszlop keresztmetszete és mérete:** kerek átmérő vagy szögletes oldalhossz (mm), szabad hely a tengely körül.
3. **Valós csúcsnyomaték ellenőrzés (opcionális, bőröndmérleggel):** a 21 cm-es kar végén mért legnagyobb erő nyitáskor (`Nm ≈ kg × 2,06`). Ha ≤ 10 Nm, a 24V 80–120W csigahajtóműves motor 2–3× tartalékkal bírja.
4. **Külső mozgó csúszka ellenőrzése:** látható-e kívül a nyitó csúszkagyűrű a mágneses végállásokhoz (ha belső mechanikás, a csúszka helyett az enkóder + alsó/felső mechanikus referencia vagy belső végpont használandó).

---

## Gyors indítás (asztali tesztelés)

1. Másold le mindkét konfigurációs sablont:
   - `firmware/wind_sensor/src/config.h.example` → `firmware/wind_sensor/src/config.h`
   - `firmware/umbrella_controller/src/config.h.example` → `firmware/umbrella_controller/src/config.h`
2. Töltsd ki a Wi-Fi adatokat, (opcionálisan) a Telegram Bot tokent és Chat ID-t.
3. Fordítsd és töltsd fel PlatformIO-val (VS Code PlatformIO bővítmény vagy `pio run -t upload`).
4. Nyisd meg telefonon/böngészőben: `http://napernyo.local` (vagy a router által adott fix IP).
