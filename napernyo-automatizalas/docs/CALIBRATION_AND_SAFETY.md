# Beüzemelés, kalibráció és biztonsági ellenőrzőlista

> **Alapszabály:** Egy 6×6 m-es (36 m²-es) napernyő hatalmas vitorla, a 20–30 Nm-es motor pedig könnyedén elszakítja a belső drótkötelet vagy eltöri a bordákat, ha a végállás vagy az áramkorlát nincs jól beállítva. **Mindig lépésről lépésre, először lekapcsolt motorral / asztalon tesztelj!**

---

## 1. Telegram Bot létrehozása (5 perc)

1. Nyisd meg a Telegramot, és keresd meg a `@BotFather` botot.
2. Küldd el: `/newbot` → adj nevet (pl. `Napernyo Bot`) és felhasználónevet (pl. `sajat_napernyo_bot`).
3. Másold ki a kapott **HTTP API tokent** (`TELEGRAM_BOT_TOKEN`).
4. Keresd meg az új botodat Telegramon, és nyomj a **Start** gombra (különben nem küldhet neked üzenetet).
5. A saját `CHAT_ID`-d lekéréséhez keresd meg a `@userinfobot` botot (vagy nyisd meg böngészőben a `https://api.telegram.org/bot<TOKEN>/getUpdates` linket, miután írtál egy üzenetet a botodnak).
6. Írd be a két értéket a `firmware/umbrella_controller/src/config.h` fájlba.

---

## 2. Asztali próbaüzem (mielőtt felszereled az ernyőre)

1. **Tápellenőrzés:** Mérd meg multiméterrel a Buck modul kimenetét (`5,0V ± 0,1V`), mielőtt rákötöd az ESP32-t.
2. **ESP32 + Wi-Fi + Web UI:** Töltsd fel a firmware-t mindkét ESP32-re. Ellenőrizd, hogy `http://napernyo.local` bejön telefonon, és látja a szélmérő élő adatait (csomagok kora 0–2 mp).
3. **Szenzor-teszt (motor nélkül):**
   - Tarts mágnest az `ENDSTOP_OPEN`, majd az `ENDSTOP_CLOSE` Hall szenzor elé → a webes felületen azonnal váltson állapotot.
   - Forgasd meg a mágneses enkóder-tárcsát → a `Pozíció / impulzus` számláló számoljon.
   - Nyomd meg a 3 fizikai gombot → a soros konzolon (115200 baud) látszódjon mindhárom.
4. **Szélmérő watchdog teszt:** Húzd ki a szélmérő USB tápját → `WIND_OFFLINE_TIMEOUT_S` (teszthez átmenetileg állítsd 30 mp-re) letelte után a vezérlő váltson biztonsági zárásra és küldjön Telegram riasztást.
5. **Motorirány ellenőrzése:** Kösd rá a 24V motort **terhelés nélkül** (még nincs a tengelyen). A „Nyitás” parancsra nézd meg a forgásirányt — ha fordított, cseréld fel a motor `M+` és `M-` vezetékeit (vagy fordítsd meg a `MOTOR_INVERT_DIR` kapcsolót a `config.h`-ban).

---

## 3. Felszerelés és kalibráció az ernyőn

1. **Végállás mágnesek beállítása:**
   - Tekerd ki kézzel teljesen az ernyőt (1–2 fordulattal a kemény mechanikus ütközés **előtt**!), és rögzítsd oda az `ENDSTOP_OPEN` Hall szenzort.
   - Tekerd be kézzel teljesen (szintén picivel a kemény ütközés előtt), és rögzítsd az `ENDSTOP_CLOSE` Hall szenzort.
2. **Normál áramfelvétel mérése:**
   - Csatlakoztasd a motort, indíts nyitást úgy, hogy a kezed a **fizikai STOP gombon** van.
   - Figyeld a webes felületen a motoráramot (pl. normál futásnál 3–6 A, végénél 7–8 A).
   - Állítsd a **Túláram-határt (`currentLimitA`)** a mért legmagasabb normál áram fölé kb. **+35–45%-kal** (pl. ha max. 7 A normál üzemben, akkor 10–11 A legyen a leállási határ, `300 ms` szűréssel).
3. **Enkóder kalibráció (teljes úthossz megtanulása):**
   - Teljesen zárt állapotból indíts egy teljes nyitást a webes felületen lévő **Kalibráció** móddal (vagy jegyezd fel a `totalEncoderTicks` értéket, amikor eléri az `ENDSTOP_OPEN`-t).
   - Ezután a rendszer pontosan tudja a `0–100%` pozíciót, és a végállások előtti utolsó 5%-ban automatikusan visszaveszi a PWM sebességet (**soft-stop**).
4. **Időkorlát (max futásidő):**
   - Mérd le a teljes nyitás/zárás idejét (pl. 85 mp), és a `maxRunTimeS` értéket állítsd ennek kb. **1,3×-esére** (pl. 115 mp). Ha minden más szenzor meghibásodna, ez akkor is leállítja a motort.

---

## 4. DIY 3D nyomtatott anemométer kalibrálása

A `cad/diy_anemometer.scad` alapértelmezett geometriája:
- Kanálközéppont sugara: $R = 65\text{ mm}$ ($0{,}065\text{ m}$)
- Kerület: $C = 2\pi R \approx 0{,}408\text{ m}$
- 3-kanalas anemométer tipikus légellenállási tényezője (anemometer factor): $k \approx 2{,}6 - 3{,}0$
- **Kiinduló formula (1 mágnes / fordulat esetén):**
  $$v\ [\text{m/s}] \approx f\ [\text{Hz}] \times 2\pi R \times k \approx f \times 1{,}15\text{ m/s}$$
  (2 mágnes / fordulatnál ennek a fele: `PULSES_PER_REV = 2`, tehát 1 fordulat = 1,15 m/s per RPS, azaz $\approx 4{,}14\text{ km/h}$ minden teljes fordulat/másodpercnél.)

### Egyszerű otthoni kalibráció (pontosítás):
1. **Autós teszt (szélcsendes napon, kihalt mellékúton):** Valaki tartsa ki a szélmérőt az ablakon/tető fölé 30 km/h és 50 km/h sebességnél (GPS sebesség alapján), és olvasd le telefonról a `http://szelmero.local/status` oldalon a `hz` értéket → állítsd be a `WIND_KMH_PER_RPS` szorzót a `wind_sensor/src/config.h`-ban.
2. **Helyi viszonyítás:** Hasonlítsd össze egy kézi olcsó szélmérővel vagy közeli időjárás-állomással.
3. **Biztonsági elv 6×6 m-es ernyőnél:** Inkább mérjen 10%-kal többet (zárjon picit hamarabb), mint kevesebbet!

---

## 5. Ajánlott szélvédelmi alapértékek (6×6 m-hez)

| Paraméter | Ajánlott kezdőérték | Magyarázat |
|---|---:|---|
| Tartós szél küszöb (10 mp átlag) | **25 km/h** | 36 m²-es felületen ~25–30 km/h-nál már jelentős emelő/borító erő ébred |
| Széllökés küszöb (1–3 mp csúcs) | **35 km/h** | Hirtelen viharlökéseknél azonnali zárás |
| Biztonsági tiltási idő (cooldown) | **15 perc** | Zárás után addig nem engedi vissza a nyitást, amíg a szél le nem csillapodik |
| Szélmérő offline watchdog | **4 perc (240 mp)** | Ha nyitott ernyőnél 4 percig nincs UDP életjel → automatikus zárás + Telegram |
| Figyelmeztető sípolás | **3 másodperc** | Automata zárás indítása előtt hangjelzés az ernyő alatt ülőknek |

---

## 6. Őszi téliesítés és tavaszi visszahelyezés

1. Tekerd be teljesen az ernyőt (teljesen zárt pozíció).
2. Áramtalanítsd a 230V-os tápegységet.
3. Húzd szét a 2–3 db **IP67 gyorscsatlakozót** (kupakold le az oszlopon maradó dugókat).
4. Oldd a biztosító-csapszeget és a 2 szárnyascsavart → a motorblokk és a vezérlődoboz mehet fagymentes, száraz helyre.
5. Tavasszal visszaszerelés után futtass 1 teszt nyitás-zárást felügyelet mellett, és ellenőrizd a végállások kapcsolását.
