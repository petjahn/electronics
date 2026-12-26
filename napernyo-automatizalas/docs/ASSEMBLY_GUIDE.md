# Összeszerelési útmutató lépésről lépésre (kezdőknek is)

Ez az útmutató **nulláról a teljesen működő napernyő-automatizálásig** végigvezet minden egyes részegység megépítésén, majd ezek összekapcsolásán. Úgy íródott, hogy minimális elektronikai és mechanikai tapasztalattal is biztonságosan és hiba nélkül végig tudd csinálni.

> [!CAUTION]
> **Biztonsági alapszabályok – olvasd el, mielőtt belekezdesz!**
> 1. **230 V hálózati feszültség:** A 24 V-os tápegység 230 V-os bekötését csak áramtalanított állapotban végezd (vagy használj kész villásdugós tápkábelt). Kültéren kötelező a **FI-relével (ÁVK, 30 mA)** védett konnektor!
> 2. **24 V nagy áram:** A 24 V 10–15 A tápegység rövidzárlatnál szikrázik és megolvasztja a vékony vezetéket. **Vezetékezés közben mindig legyen kihúzva a táp**, és a **20 A-es biztosíték** legyen az első elem a táp után!
> 3. **5 V feszültség beállítása:** A `24V → 5V` Buck (feszültségcsökkentő) modult **SOHA ne kösd az ESP32-re anélkül**, hogy multiméterrel le nem mérted rajta az 5,0 V-ot! Ha 24 V jut az ESP32-re, azonnal tönkremegy.
> 4. **36 m²-es napernyő és erős motor:** A 20–30 Nm-es motor erős — becsípheti az ujjad, és rossz végállásnál elszakíthatja a napernyő kötelét. Mindig **asztalon tesztelj először**, és az első éles próba alatt a kezed legyen a **piros STOP gombon**!

---

## Az építés nagy képe (6 fázis)

Ne próbálj mindent egyszerre az udvaron összerakni! Építsd meg külön-külön a három részegységet kényelmesen az íróasztalon, teszteld le őket, és **csak a végén** vidd ki a napernyőhöz:

```mermaid
flowchart TD
    F1["1. fázis: Mérések és 3D nyomtatás\n(params.scad + STL export + nyomtatás)"]
    F2["2. fázis: Kezdő alaptechnikák\n(Hall mágnes-teszt, Buck 5V, INA226 sönt)"]
    F3["3. fázis: 1. részegység – Szélmérő (Node A)\n(Anemométer + ESP32 + firmware + teszt)"]
    F4["4. fázis: 2. részegység – Vezérlődoboz (Node B)\n(IP65 doboz + elektronika + firmware + asztali teszt)"]
    F5["5. fázis: 3. részegység – Mechanika és szenzorok\n(Végállások + kuplung/enkóder + motorbölcső)"]
    F6["6. fázis: A nagy egész összeállítása\n(Felszerelés az ernyőre + éles próba + kalibráció)"]

    F1 --> F2 --> F3 --> F4 --> F5 --> F6
```

**Kapcsolódó referencia-dokumentumok** (ezeket az útmutató a megfelelő lépéseknél hivatkozza):
- Alkatrészlista: [`BOM.md`](./BOM.md)
- Lábkiosztás és kapcsolási rajz: [`WIRING.md`](./WIRING.md)
- Kalibráció, Telegram és téliesítés: [`CALIBRATION_AND_SAFETY.md`](./CALIBRATION_AND_SAFETY.md)

---

## Mire lesz szükséged? (Szerszámok és segédanyagok)

A [`BOM.md`](./BOM.md) alkatrészein felül az alábbi alapvető eszközök kellenek:

| Eszköz | Mire kell? | Kezdő tipp |
|---|---|---|
| **Digitális multiméter** | 5,0 V beállítása, vezeték-szakadás és zárlat ellenőrzése | Egy 3–5 ezer Ft-os alap multiméter tökéletes. |
| **Forrasztópáka + ón + folyasztószer** | A3144 szenzorok, ellenállások, kondenzátorok, csatlakozók forrasztása | Ha kezdő vagy, gyakorolj 5 percet két hulladék vezetéken! |
| **Zsugorcső készlet (2–8 mm) + hőlégfúvó / öngyújtó** | Forrasztások szigetelése | **Minden egyes forrasztás elé** húzd fel előre a zsugorcsövet a vezetékre! |
| **Csípőfogó, blankoló (vagy sniccer), csavarhúzók** | Vezetékek csupaszítása, csavarozás | 1,5 mm²-es motorvezetékhez érvéghüvely vagy WAGO 221 ajánlott. |
| **Fúrógép + fém/műanyag fúrószárak (3, 4, 5, 6.5, 8 mm) + lépcsős fúró** | IP65 doboz lyukasztása (gombok, csatlakozók), laposvas és kuplung átfúrása | A lépcsős fúróval (karácsonyfa-fúró) repedés nélkül vághatsz 12–16 mm-es lyukat a műanyag dobozba. |
| **Tolómérő (subler) és mérőszalag** | Oszlop, tengely és motor pontos mérése | 0,1 mm pontosság sokat segít a 3D nyomtatott illesztéseknél. |
| **Semleges (alkoholos) szilikon VAGY 2-komponensű epoxi ragasztó** | Hall-szenzorok vízálló kiöntése, mágnesek beragasztása | **FONTOS:** Ne használj szúrós ecetszagú szaniter szilikont — az ecetsav szétmarja a réz lábakat! A tubuson legyen rajta: *semleges / neutrális*. |
| **Menetrögzítő (kék, közepes erősségű – pl. Loctite 243)** | Motor hernyócsavarok, M3/M6 csavarok kilazulás ellen | Nem kötelező, de kültéri rezgésnél aranyat ér. |
| **USB adatkábel** (ESP32-höz: Micro-USB vagy USB-C) | Firmware feltöltése számítógépről | Sok olcsó töltőkábelben **nincs adatér** — ha a gép nem látja az ESP32-t, cserélj kábelt! |
| **Vékony gumicsík** (pl. régi biciklibelsőből 2×10 cm) | Csúszásgátlás az oszlopnyereg alá | Megakadályozza, hogy a 25 Nm nyomaték elfordítsa a tartót a sima festett oszlopon. |

---

## 1. fázis – Előkészület, mérések és 3D nyomtatás

> **Tipp:** Ha még nem férsz hozzá a napernyőhöz (pl. tél van), a **2., 3. és 4. fázist** (szélmérő + elektronikai vezérlődoboz + szoftver) már most megépítheted! A mechanikai 3D elemeket (`pole_motor_mount`, `coupler_and_encoder`, `endstop_clips`) elég akkor kinyomtatni, amikor lemérted az ernyőt és megjött a motor.

### 1.1 A 4 kötelező mérés felvétele

Vedd le a napernyőről a gyári kézi tekerőkart, és mérd meg tolómérővel az alábbiakat, majd írd be őket a [`cad/params.scad`](../cad/params.scad) fájlba:

1. **Középoszlop (`POLE_SHAPE`, `POLE_DIAMETER` / `POLE_SQUARE_W`):**
   - Kerek cső esetén a külső átmérő (pl. `76.0` mm → `POLE_SHAPE = "round"`). Ha nincs nagy tolómérőd, mérd meg az oszlop kerületét szabócentivel és oszd el `3,14`-gyel!
   - Szögletes oszlop esetén az egyik oldal szélessége (`POLE_SHAPE = "square"`).
2. **Tekerőtengely (`SHAFT_PROFILE`, `SHAFT_AF`, `SHAFT_PROTRUSION`):**
   - Nézd meg a keresztmetszetét: `"hex"` (hatszög), `"square"` (négyzet) vagy `"round"` (kerek).
   - Mérd meg két párhuzamos lap távolságát (`SHAFT_AF`, pl. `12.0` mm), és hogy mennyit lóg ki az oszlop falából (`SHAFT_PROTRUSION`, pl. `28.0` mm).
   - **Fém betét (`METAL_INSERT_OD`, `METAL_INSERT_LEN`):** Ha hatszög/négyzet a tengely, vegyél egy pont rápasszoló olcsó **dugókulcsfejet** (pl. 12 mm-es dugókulcs), és mérd meg a dugókulcs *külső* átmérőjét és hosszát! Ez lesz a 3D kuplung belsejében az elnyűhetetlen fém betét.
3. **24 V-os motor méretei (`MOTOR_SHAFT_DIA`, `MOTOR_SHAFT_FLAT`, `MOTOR_MOUNT_HOLES`, `MOTOR_MOUNT_PCD`, `MOTOR_BOSS_DIA`):**
   - A motor kihajtó tengelyének átmérője, és ha van rajta lapolás (D-tengely), a lapolt vastagság.
   - A motor rögzítőcsavarjainak darabszáma (ablaktörlő motornál általában 3, iparinál 4) és a furatok osztókör-átmérője (`MOTOR_MOUNT_PCD`).
   - A tengely körüli kiálló központosító váll átmérője (`MOTOR_BOSS_DIA`).
4. **IP65 kötődoboz belső méretei (`BOX_INNER_W`, `BOX_INNER_H`, `BOX_MOUNT_X`, `BOX_MOUNT_Y`):**
   - Mérd meg a megvásárolt IP65 doboz belsejében a 4 sarokcsavar távolságát, és írd be `params.scad`-ba, hogy az `electronics_tray` tökéletesen passzoljon.

### 1.2 STL fájlok exportálása OpenSCAD-ből (lépésről lépésre)

1. Töltsd le és telepítsd az ingyenes **OpenSCAD** programot ([openscad.org](https://openscad.org)).
2. Mentsd el a módosított [`cad/params.scad`](../cad/params.scad) fájlt.
3. Nyisd meg az alábbi táblázat szerinti `.scad` fájlt OpenSCAD-ben.
4. Keresd meg felül a `render_part = "assembly";` sort, és írd át a kívánt alkatrész nevére (pl. `render_part = "stator_housing";`).
5. Nyomj **`F6`**-ot (Render — várj pár másodpercet, míg lent kiírja: *Rendering finished*).
6. Kattints: **File → Export → Export as STL...**, és mentsd el.

> **Minden alkatrész 100% támaszmentes (0 support!)** és pontosan a nyomtatóasztalra (`z = 0`) van forgatva — ne forgasd el őket a szeletelőben!

### 1.3 Teljes 3D nyomtatási lista

**Kötelező szabály:** Kültérre **TILOS a PLA** (nyáron a napon meglágyul és elvetemedik)! Használj világos színű **ASA**-t (legjobb UV- és hőállóság) vagy legalább **PETG**-t.

| # | Forrásfájl (`cad/`) | `render_part` értéke | Db | Réteg | Falak | Kitöltés | Brim | Megjegyzés |
|---|---|---|---:|---|---|---|---|---|
| 1 | `diy_anemometer.scad` | `"bearing_test"` | **1** | 0,16 mm | 3 | 20% | Nem | **Ezzel kezdj!** 5 perces próbagyűrű a 608 csapágy illesztéséhez. |
| 2 | `diy_anemometer.scad` | `"stator_housing"` | **1** | 0,16 mm | 3–4 | 25% gyroid | Nem | Szélmérő álló csapágyház (csak DIY szélmérőnél). |
| 3 | `diy_anemometer.scad` | `"rotor_hub"` | **1** | 0,16 mm | 3–4 | 25% gyroid | 5 mm külső | Szélmérő forgórész (fejjel lefelé nyomtatódik). |
| 4 | `diy_anemometer.scad` | `"cup_arm"` | **3** | 0,16 mm | 4 | 20% | 5 mm külső | 3 egyforma szélkanál + kar. |
| 5 | `electronics_tray.scad` | *(nincs, egyelemű)* | **1** | 0,20 mm | 3 | 20% | Nem | Kivehető szerelőlap az IP65 dobozba. |
| 6 | `endstop_clips.scad` | `"endstop_pole_holder"` | **2** | 0,20 mm | 3–4 | 30% | Nem | 1× Nyitva + 1× Zárva Hall végállás-tartó. |
| 7 | `endstop_clips.scad` | `"slider_magnet_clip"` | **1** | 0,20 mm | 3–4 | 30% | Nem | Mágnes-tartó a mozgó csúszkára. |
| 8 | `coupler_and_encoder.scad` | `"encoder_coupler"` | **1** | 0,20 mm | **5** | **50% gyroid** | Nem | Kuplung + 6 mágneses enkóder tárcsa (nagy terhelés!). |
| 9 | `coupler_and_encoder.scad` | `"hall_pickup"` | **1** | 0,20 mm | 3–4 | 30% | Nem | Enkóder Hall-szenzor tartó. |
| 10 | `pole_motor_mount.scad` | `"pole_saddle"` | **1** | 0,20 mm | **5** | **45–50% gyroid** | Nem | Oszlopra bilincselt nyereg (nagy terhelés!). |
| 11 | `pole_motor_mount.scad` | `"motor_cradle"` | **1** | 0,20 mm | **5** | **45–50% gyroid** | Nem | Gyorsan levehető motorbölcső (álló helyzetben!). |
| 12 | `pole_motor_mount.scad` | `"rain_hood"` | **1** | 0,20 mm | 3 | 20% | Nem | Eső- és napvédő tető (fejjel lefelé nyomtatódik). |

---

## 2. fázis – Kezdő alaptechnikák (5 perces gyorstalpaló)

Ha ezeket a 4 apróságot az elején biztosra veszed, elkerülöd a kezdők 90%-ának hibáit:

### 2.1 A3144 Hall-szenzor és a mágnes polaritása (KRITIKUS!)

Az **A3144** egy „unipoláris” mágneses kapcsoló: **csak a mágnes egyik oldalára (a déli pólusra) kapcsol be**, és csak akkor, ha a mágnes a szenzor **feliratos, lapos oldala** elé kerül! Ha fordítva ragasztod be a mágnest epoxival, a szenzor sosem fog kapcsolni.

**Lábkiosztás** (tartsd magad elé úgy, hogy a **feliratos, ferde sarkú lapos oldal nézzen feléd**, a 3 láb pedig lefelé):
```text
   /-------\
   | A3144 |   <-- feliratos lapos oldal néz feléd (ide közelítsen a mágnes!)
   +-------+
    |  |  |
    1  2  3
    |  |  |
   VCC GND OUT
  (3.3V)   (4.7–10 kΩ ellenállással 3.3V-ra felhúzva!)
```

**Hogyan teszteld le a mágnesek helyes oldalát ragasztás ELŐTT?**
1. Köss össze egy A3144-et ideiglenesen (pl. próbapanelen vagy krokodilcsipesszel) az ESP32 `3V3` és `GND` lábára, az `OUT` lábra pedig tegyél egy **4,7 kΩ** (vagy 10 kΩ) ellenállást a `3V3` felé.
2. Állítsd a multimétert **DC feszültségre (20 V méréshatár)**, a fekete mérőcsúcsot érintsd a `GND`-hez, a pirosat az `OUT` lábhoz:
   - Mágnes nélkül: **~3,3 V**-ot mutat.
   - Közelíts egy neodímium mágnest a feliratos oldalhoz: amelyik lapjára a feszültség azonnal leesik **~0,1 V**-ra, **AZ a helyes oldal!**
3. **Jelöld meg alkoholos filccel** az összes neodímium mágnesnek azt az oldalát, amelyik bekapcsolta a szenzort! Így ragasztásnál garantáltan minden mágnes jó irányba fog nézni.

### 2.2 Vízálló forrasztás és kiöntés

- **Forrasztás:** Ha 3 vezetéket forrasztasz az A3144 három lábára, mindegyik lábra külön húzz **2 mm-es zsugorcsövet**, melegítsd rá, majd a három szálra együtt még egy vastagabb zsugorcsövet. Így a lábak biztosan nem érnek össze.
- **Vízállóság:** A 3D nyomtatott tartókban (szélmérő, végállások, enkóder) lévő szenzorokat töltsd ki **semleges (neutrális) szilikonnal** vagy **2-komponensű epoxival**, és hagyd megkötni 24 órán át. A vezeték mindig **lefelé** lépjen ki a tartóból (csepphurok), hogy az esővíz ne tudjon a kábel mentén befolyni.

### 2.3 A `24V → 5V` Buck modul beállítása multiméterrel

1. Kösd a 24 V táp `+` és `-` vezetékét a Buck modul **`IN+`** és **`IN-`** pontjaira (az `OUT+`/`OUT-` még **üres**, semmi nincs rákötve!).
2. Kapcsold be a 24 V-ot, és mérd meg multiméterrel az `OUT+` és `OUT-` közötti feszültséget.
3. Ha a modulon van apró sárgaréz csavaros potenciométer, tekerd kis csavarhúzóval (sokszor 10–15 fordulat is kell, mire elkezd változni!), amíg pontosan **`5,00 V` (±0,1 V)** nem jelenik meg.
4. *(Ha fix 5 V-os Mini560 modult vettél, csak ellenőrizd, hogy valóban 5,0 V-ot ad-e.)*
5. **Kapcsold ki és húzd ki a 24 V-ot**, mielőtt tovább szerelsz!

### 2.4 Az INA226 árammérő sönt előkészítése (FONTOS!)

A legtöbb boltban kapható lila/kék **INA226 modulon** gyárilag egy kis `R100` (0,1 Ω) feliratú fekete SMD ellenállás van. Ez csak ~0,8 A-ig tud mérni — a mi 24 V-os motorunk viszont 5–12 A-t vesz fel!
- **A megoldás (külső 20 A / 75 mV sönt használata — ez a legegyszerűbb és legbiztonságosabb):**
  1. Forraszd le (vagy óvatosan vágd le csípőfogóval) a modulról a gyári `R100` ellenállást! *(Ha rajta maradna párhuzamosan, eltorzítaná a mérést.)*
  2. A külső fém **20 A / 75 mV söntön** két vastag csavar és két vékony mérőcsavar van:
     - A **vastag csavarokon** megy át a nagy 24 V-os áram (egyik oldal: 20 A biztosíték kimenete → másik oldal: `BTS7960 B+`).
     - A **vékony mérőcsavarokról** vigyél két vékony, összesodort vezetéket az INA226 lapka `V+` (vagy `IN+`) és `V-` (vagy `IN-`) pontjaira (`V+` a táp/biztosíték oldalára, `V-` a BTS7960 oldalára).
  3. Ellenőrizd a [`firmware/umbrella_controller/src/config.h.example`](../firmware/umbrella_controller/src/config.h.example)-ban: 20 A / 75 mV söntnél az alapértelmezett `INA226_SHUNT_OHM 0.00375f` pontosan megfelelő (`0,075 V / 20 A = 0,00375 Ω`). *(Ha 5 mΩ-os beforrasztott söntöt használsz, írd át `0.005f`-re.)*

---

## 3. fázis – 1. részegység: Távoli szélmérő (Node A) összeszerelése

*(Ha kész gyári impulzusos szélmérőt vettél, ugorj a **3.2** ponthoz!)*

### 3.1 DIY 3D anemométer mechanika összerakása

1. **Csapágy-illesztés próbája:**
   - Nyomtasd ki a `bearing_test` gyűrűt, és próbáld bele kézzel nyomni az egyik **608-2RS** csapágyat.
   - Akkor jó, ha szorosan, de még nem repedve benyomható. Ha túl szoros vagy lötyög, állítsd a `PRESS_TOL` értéket a `params.scad`-ban (±0,05 mm), és csak ezután nyomtasd ki a `stator_housing`-ot.
2. **608-2RS csapágyak „könnyítése” (hogy enyhe szélben is forogjon):**
   - A gyári gördeszka-csapágyakban sűrű zsír van, amit a kis szél nem tud megmozdítani.
   - Emeld ki óvatosan egy tűvel/sniccerrel a gumi porvédő gyűrűket (vagy csak az egyiket), fújd ki belőle a zsírt féktisztítóval vagy WD-40-nel, töröld szárazra, majd cseppents bele **1–2 csepp vékony műszerolajat / varrógépolajat**.
   - Az alsó csapágyra érdemes visszapattintani a porvédőt; a felsőt az esővédő szoknya eleve védi.
3. **Csapágyak beszerelése az álló házba (`stator_housing`):**
   - Nyomj be egy 608 csapágyat **alulról**, egyet pedig **felülről** a `stator_housing` fészkeibe ütközésig (egy lapos fadarabbal vagy satuval egyenletesen benyomható).
4. **A3144 Hall-szenzor beszerelése a `stator_housing`-ba:**
   - Forrassz ~50 cm 3-eres vékony kábelt (pl. piros = `VCC`, fekete = `GND`, sárga/fehér = `OUT`) az A3144 lábaira, zsugorcsövezd külön a 3 lábat.
   - Helyezd a szenzort a `stator_housing` oldalán lévő téglalap zsebbe úgy, hogy a **feliratos lapos oldala KIFELÉ nézzen** (a rásimuló forgó szoknya felé!), a kábel pedig a függőleges csatornában **lefelé** fusson ki.
   - Töltsd ki a zsebet és a csatornát semleges szilikonnal vagy epoxival, simítsd síkba, hogy ne akadjon bele a rotor!
5. **A forgórész (`rotor_hub` + 3× `cup_arm` + 2× mágnes) összerakása:**
   - **Áldozati réteg átszúrása:** A `rotor_hub` tetején a középső M8 furatban szándékosan van egy hajszálvékony (0,2 mm) nyomtatási híd-réteg. Szúrd/fúrd át egy 8 mm-es fúróval vagy csavarhúzóval, hogy az M8 menetes szár simán átférjen.
   - **Mágnesek beragasztása:** A 2.1 lépésben megjelölt **2 db Ø6×3 mm neodímium mágnest** csúsztasd be alulról a rotor szoknya belső falában lévő két (180°-ra szemközti) résbe úgy, hogy **mindkét mágnes megjelölt oldala BEFELÉ** (a középső csapágyház / A3144 felé) nézzen! Zárd le a rést alulról 1–1 csepp epoxival.
   - **3 szélkanál felszerelése:** Csúsztasd be a 3 db `cup_arm`-ot a `rotor_hub` tetején lévő 120°-os foglalatokba. **Ellenőrizd:** mindhárom félkör alakú kanál nyitott oldala **azonos forgásirányba** nézzen (mindhárom óramutatóval egyezően, vagy mindhárom ellentétesen)! Rögzítsd őket 3 db **M3×12 mm** csavarral (és M3 anyával vagy csepp menetrögzítővel).
6. **Összeszerelés az M8 tengelyre:**
   - Vágj le kb. **75 mm** hosszúságú M8 rozsdamentes menetes szárat.
   - Tegyél egy **M8 önzáró anyát** a `rotor_hub` felső hatlapú fészkébe, és hajtsd bele az M8 szárat.
   - Dugd át a szárat felülről a `stator_housing` két 608 csapágyán. *(A rotor belső tetején lévő 1,5 mm-es távtartó gyűrű pontosan a felső csapágy belső gyűrűjére ül rá, így a szoknya 1,5 mm-es légréssel szabadon forog a ház körül.)*
   - Alulra tegyél egy **M8 alátétet** (olyat, amelyik csak a csapágy *belső* gyűrűjéhez ér!) és a második **M8 önzáró anyát**.
   - **Fontos:** Csak addig húzd meg az alsó anyát, amíg a tengelynek nincs függőleges kotyogása — **ne szorítsd össze a csapágyakat!**
   - **Pörgetési próba:** Fújj rá röviden a kanalakra — könnyedén, akadály nélkül kell forognia több másodpercig!

### 3.2 Node A elektronika bekötése és dobozolása

A pontos lábkiosztás a [`WIRING.md` 2. fejezetében](./WIRING.md#2-node-a--távoli-szélmérő-esp32-vagy-esp32-c3) található.

1. Kösd az anemométer A3144 szenzorát az ESP32 (vagy ESP32-C3 SuperMini) modulra:
   - `VCC` (piros) → ESP32 **`3V3`**
   - `GND` (fekete) → ESP32 **`GND`**
   - `OUT` (sárga) → ESP32 **`GPIO 4`**
2. **Zajvédelem (kötelező kültéren!):** Az ESP32 láb közvetlen közelében köss be:
   - 1 db **4,7 kΩ ellenállást** a `GPIO 4` és a `3V3` közé (külső felhúzó / pull-up).
   - 1 db **10 nF kerámia kondenzátort** a `GPIO 4` és a `GND` közé (szűri a zavarjeleket).
   *(Ha kész 12 V-os NPN anemométert használsz: annak a tápját a saját 12 V-os adaptere adja, de a `GND`-jét kösd össze az ESP32 `GND`-jével, a jel kimenetét pedig csak ezen a 4,7 kΩ / 3,3 V pull-upon keresztül a `GPIO 4`-re — **SOHA ne köss 12 V-ot GPIO lábra!**)*
3. Helyezd az ESP32-t a kis **IP65 dobozba** (`~85×85×50 mm`). A kábelek (anemométer kábele + 5 V USB tápkábel) **alulról**, tömszelencén át lépjenek be a dobozba. *(A szélmérő `stator_housing` talpát akár közvetlenül a doboz tetejére is felcsavarozhatod 4 db M4 csavarral, ha alatta gumialátéttel/szilikonnal tömíted a furatokat!)*

### 3.3 Node A firmware feltöltése és próbája

1. Telepítsd a számítógépedre a **Visual Studio Code**-ot, és azon belül a **PlatformIO IDE** bővítményt (bal oldali négyzet ikon → keresd: `PlatformIO IDE` → Install).
2. Nyisd meg VS Code-ban a `napernyo-automatizalas/firmware/wind_sensor` mappát.
3. Másold le a `src/config.h.example` fájlt **`src/config.h`** néven, és írd át benne:
   - `WIFI_SSID` és `WIFI_PASSWORD` – otthoni 2,4 GHz-es Wi-Fi adatai *(az ESP32 csak 2,4 GHz-es Wi-Fi-t lát, 5 GHz-est nem!)*.
   - `PROTOCOL_TOKEN` – egy saját rövid jelszó (pl. `"napernyo2026"`), **pontosan ugyanezt** kell majd a Node B-be is írni!
   - Ha kész szélmérőt használsz, írd át a `PULSES_PER_REV` és `WIND_KMH_PER_RPS` értékeket a műszer adatlapja szerint.
4. Csatlakoztasd a Node A ESP32-t **USB adatkábellel** a géphez.
5. VS Code alsó sávjában válaszd ki a megfelelő kártyát:
   - Normál ESP32 DevKit esetén: `env:esp32dev`
   - ESP32-C3 SuperMini esetén: `env:esp32c3`
6. Kattints az alsó sávban a **jobbra nyílra (Upload)** → ha az ESP32 nem kezd el tölteni (`Connecting...`), tartsd nyomva rajta 2 másodpercig a `BOOT` gombot.
7. Sikeres feltöltés után kattints a **dugasz ikonra (Serial Monitor, 115200 baud)**! Látnod kell a kiírt IP-címet.
8. Nyisd meg telefonon vagy böngészőben a `http://szelmero.local` (vagy a kiírt IP) oldalt → **fújj rá a kanalakra!** Ha a `Frekvencia (Hz)` és a `km/h` azonnal megugrik, **a Node A kész és tökéletesen működik!**

---

## 4. fázis – 2. részegység: Napernyő vezérlődoboz (Node B elektronika)

Ezt a teljes dobozt építsd össze az íróasztalon! Minden bekötésnél ellenőrizd a [`WIRING.md`](./WIRING.md) táblázatát.

### 4.1 Az IP65 kötődoboz kifúrása és előkészítése

1. **Doboz alja (mindig ALULRA kerüljenek a csatlakozók, hogy az eső ne folyjon beléjük!):**
   - Fúrj helyet a **2 vagy 3 db IP67 SP16/GX16 gyorscsatlakozónak** (a csavarmenetes peremüknek megfelelő átmérővel, lépcsős fúróval):
     - **Csatlakozó 1 (2 pólusú, min. 15 A):** 24 V táp bemenet.
     - **Csatlakozó 2 (4 pólusú):** oszlopon lévő 2 db végállás-szenzor (+3,3 V, GND, OPEN, CLOSE).
     - **Csatlakozó 3 (2 pólusú, min. 15 A):** 24 V motor kimenet (`M+`, `M-`).
     - *(Plusz 1 kis tömszelence vagy 4 pólusú csatlakozó az enkóder Hall szenzorának.)*
   - Ha a 5 V-os piezo csipogót kívülről hallhatóvá akarod tenni, annak a kis hangnyílását is **a doboz aljára** fúrd, hogy ne ázzon be!
2. **Doboz fedele (előlap):**
   - Fúrd ki a **3 db IP65 nyomógomb** (12 mm vagy 16 mm) és az **1 db állapotjelző LED** helyét.
   - **Tipp:** Címkézd fel (vagy színkódold) őket: kék/zöld = **NYIT**, piros = **STOP**, sárga/fekete = **ZÁR**. A STOP gomb legyen középen és könnyen elérhető!
   - Csavarozd be a gombokat a gumi tömítőgyűrűikkel együtt.

### 4.2 A modulok felszerelése a belső szerelőlapra (`electronics_tray`)

1. Próbáld bele a 3D nyomtatott `electronics_tray` lapot az IP65 dobozba, majd vedd ki az asztalra (kint sokkal könnyebb vezetékezni!).
2. Csavarozd fel a modulokat a 4 helyükre (M2,5 / M3 csavarokkal, vagy M3 sárgaréz hőbeolvasztós betéttel):
   - **Bal felső:** BTS7960 (IBT-2) motorvezérlő (a vastag kék sorkapcsa nézzen a doboz alja felé).
   - **Jobb felső:** ESP32 DevKit V1 (az USB csatlakozója úgy álljon, hogy kényelmesen hozzáférj a kábelhez).
   - **Bal alsó:** `24V → 5V` Buck modul.
   - **Jobb alsó:** INA226 modul (+ mellé gyorskötözővel rögzíthető a külső 20 A / 75 mV sönt és a WAGO 221 sorkapcsok).
   - *Miért ez az elrendezés?* Így a **bal oldal** a nagyáramú 24 V-os rész, a **jobb oldal** pedig az érzékeny 3,3 V-os elektronika — nem zavarják egymást!

### 4.3 A 24 V-os nagyáramú tápág bekötése (ESP32 még NINCS bekötve!)

Használj **1,5 mm²-es** réz vezetéket (piros = `+24V`, fekete = `GND`).

1. **Tápcsatlakozó → Biztosíték:**
   - Az IP67 2 pólusú tápcsatlakozó 1-es lábáról (`+24V`) menj közvetlenül a **20 A-es biztosítéktartó** egyik végére.
   - A 2-es lábról (`GND`) menj egy **5-ös WAGO 221 sorkapocsba** — ez lesz a közös **csillagpontos GND**!
2. **Túlfeszültség-védelem (a biztosíték UTÁN, egy másik WAGO 221 „+24V” elosztópontnál):**
   - Kösd párhuzamosan a `+24V` és a `GND` közé:
     - **SMBJ28CA** (vagy 1.5KE30CA) kétirányú TVS dióda *(kétirányú, mindegy melyik lába melyik oldalon van)*.
     - **1000 µF / 50 V elektrolit kondenzátor** *(FIGYELEM: polaritás-érzékeny! A fehér/szürke mínusz `-` csíkkal jelölt rövidebb láb megy a `GND`-re, a hosszabb a `+24V`-ra!)*
     - **100 nF kerámia kondenzátor** *(nem polaritás-érzékeny)*.
3. **INA226 sönt bekötése (high-side, a 24 V ágba!):**
   - A `+24V` elosztótól menj a **20 A / 75 mV sönt** egyik vastag csavarjára.
   - A sönt másik vastag csavarjáról menj a **`BTS7960 B+`** (vagy `VCC+`) kapcsára.
   - A `BTS7960 B-` (vagy `GND`) kapcsát kösd 1,5 mm²-es vezetékkel a **csillagpontos GND** WAGO-ba.
   - Kösd a sönt vékony mérőcsavarjait az INA226 lapkára: biztosíték oldal → `INA226 V+`, BTS7960 oldal → `INA226 V-`.
4. **Motor kimenet:**
   - A `BTS7960 M+` és `M-` kapcsairól vigyél **egymással összesodort** 1,5 mm²-es vezetékpárt az IP67 motorcsatlakozó (Csatlakozó 3) 1-es és 2-es lábára.
5. **Buck modul táp és 5,0 V ellenőrzés:**
   - Kösd a Buck `IN+` és `IN-` pontjait a `+24V` és a csillagpontos `GND` WAGO-ba.
   - **MOST ÁLLJ MEG ÉS MÉRJ!** Dugd be a 24 V-ot, mérd meg multiméterrel a Buck kimenetét (`5,00 V ± 0,1 V`, ld. 2.3. lépés), majd **húzd ki a 24 V-ot!**

### 4.4 Az 5 V / 3,3 V logikai ág, gombok és szenzorok bekötése

Most, hogy a 24 V le van húzva és az 5,0 V be van állítva, kösd be a logikai vezetékeket:

1. **5 V táp és csillagpontos GND:**
   - Buck `OUT-` (`GND`) → **csillagpontos GND** WAGO (innen egy-egy szál megy az ESP32 `GND`, a BTS7960 kis tüskesorának `GND`, az INA226 `GND`, a gombok közös `GND` és a csipogó tranzisztor emittere felé).
   - Buck `OUT+` (`+5V`) → ESP32 **`VIN` (vagy `5V`)** láb + BTS7960 kis tüskesor **`VCC`** + 5 V Piezo Buzzer `+` lába.
   - *(FONTOS: Programozáskor, amikor az ESP32-t USB-vel a számítógépre kötöd, **legyen kihúzva a 24 V táp**, hogy a két 5 V-os tápforrás ne ütközzön!)*
2. **BTS7960 vezérlő lábak → ESP32:**
   - BTS7960 **`RPWM`** → (1 kΩ soros ellenálláson át) → ESP32 **`GPIO 25`**
   - BTS7960 **`LPWM`** → (1 kΩ soros ellenálláson át) → ESP32 **`GPIO 26`**
   - BTS7960 **`R_EN` és `L_EN` összekötve** → ESP32 **`GPIO 27`**, ÉS innen egy **10 kΩ ellenállás a `GND`-re**! *(Ez a boot-védelem: garantálja, hogy ESP32 újrainduláskor a motor nem ránt meg!)*
   - A BTS7960 `R_IS` és `L_IS` lábait hagyd szabadon (a méréshez a pontosabb INA226-ot használjuk).
3. **INA226 I2C bekötése:**
   - INA226 `VCC` → ESP32 **`3V3`** *(ne 5 V-ra!)*
   - INA226 `GND` → `GND`
   - INA226 `SDA` → ESP32 **`GPIO 21`**
   - INA226 `SCL` → ESP32 **`GPIO 22`**
4. **3 db IP65 nyomógomb (fedélen):**
   - Minden gomb egyik lába megy közösen `GND`-re.
   - A másik lábuk megy az ESP32-re: **Nyitás → `GPIO 16`**, **Zárás → `GPIO 17`**, **Stop → `GPIO 4`**.
   - Mindhárom GPIO lábnál tegyél **10 kΩ ellenállást a `3V3`-ra** és **100 nF kerámia kondenzátort a `GND`-re**.
5. **Figyelmeztető csipogó (5 V piezo) és állapotjelző LED:**
   - **Csipogó (BC547 / 2N2222 tranzisztorral):**
     - ESP32 `GPIO 13` → **1 kΩ ellenállás** → tranzisztor **Bázis (B)** lába.
     - Tranzisztor **Emitter (E)** → `GND`.
     - Tranzisztor **Kollektor (C)** → 5 V piezo csipogó **`-`** lába.
     - 5 V piezo csipogó **`+`** lába → **`+5V`**.
   - **Állapot LED:** ESP32 `GPIO 14` → **330 Ω ellenállás** → LED hosszabb (`+`) lába; rövidebb (`-`) lába → `GND`.
6. **Végállás és enkóder bemenetek (a doboz alján lévő IP67 csatlakozókhoz):**
   - **Csatlakozó 2 (végállások, 4 pólusú):**
     - Pin 1: ESP32 `3V3`
     - Pin 2: `GND`
     - Pin 3: ESP32 **`GPIO 32`** (`ENDSTOP_OPEN`) + 4,7–10 kΩ pull-up `3V3`-ra + 100 nF `GND`-re
     - Pin 4: ESP32 **`GPIO 33`** (`ENDSTOP_CLOSE`) + 4,7–10 kΩ pull-up `3V3`-ra + 100 nF `GND`-re
   - **Enkóder bemenet:**
     - `+3,3V`, `GND`, és **`GPIO 18`** (`ENC_A`, + 4,7 kΩ pull-up `3V3`-ra + 10 nF `GND`-re). *(Ha 2. irány-szenzort is kötsz be: `GPIO 19` ugyanígy.)*

### 4.5 Node B firmware feltöltése és asztali főpróba

1. **Húzd ki a 24 V tápot!** Csatlakoztasd a Node B ESP32-t USB-vel a számítógépre.
2. Nyisd meg VS Code-ban a `napernyo-automatizalas/firmware/umbrella_controller` mappát.
3. Másold le a `src/config.h.example` fájlt **`src/config.h`** néven, és töltsd ki:
   - `WIFI_SSID`, `WIFI_PASSWORD`, `PROTOCOL_TOKEN` *(pontosan egyezzen a Node A-val!)*.
   - `SITE_LATITUDE`, `SITE_LONGITUDE` *(Google Maps-en jobb klikk a házadra → az első két szám a koordináta, a naplemente-záráshoz kell)*.
   - Opcionálisan `TELEGRAM_BOT_TOKEN` és `TELEGRAM_CHAT_ID` *(5 perces leírás: [`CALIBRATION_AND_SAFETY.md` 1. fejezet](./CALIBRATION_AND_SAFETY.md#1-telegram-bot-létrehozása-5-perc))*.
   - `INA226_SHUNT_OHM` *(20 A / 75 mV söntnél hagyd `0.00375f`-en)*.
4. Kattints az **Upload** gombra PlatformIO-ban.
5. Húzd ki az USB-t, csavarozd be az `electronics_tray`-t a dobozba, majd **dugd be a 24 V tápot** *(a motor még NINCS rádugva!)*.
6. **Asztali ellenőrzőlista (minden pontnak zöldnek kell lennie, mielőtt továbbmész!):**
   - [ ] A telefonodon megnyílik a `http://napernyo.local` oldal (ha Androidon nem nyílik meg a `.local`, nézd meg a routerben vagy a Serial Monitorban az ESP32 IP-címét, pl. `http://192.168.1.55`).
   - [ ] A **Szélmérő kapcsolat** zöld és `OK (0-2 mp)` látszik (bekapcsolt Node A mellett!). Fújj rá a szélmérőre → a km/h érték változzon meg a napernyő oldalán is!
   - [ ] A **Motoráram / Fesz.** kártyán ~`24.0 V` jelenik meg (nem pedig *"INA226 nincs bekötve"*).
   - [ ] A fedélen lévő **Nyit / Zár / Stop** gombokra a webes felületen vált az állapot (NYITÁS / ZÁRÁS / KÉSZENLÉT), a csipogó pedig sípol automata zárásnál.
   - [ ] Ha megnyomod a **Beállítások és kalibráció ▾ → Telegram teszt** gombot, megérkezik az üzenet a telefonodra.

---

## 5. fázis – 3. részegység: Mechanika, kuplung és szenzorok összerakása

Még mindig kényelmesen a műhelyasztalon készítsük elő az összes mechanikai alkatrészt!

### 5.1 Végállás-szenzorok (2 db) és csúszka mágnes (1 db)

1. Forrassz két darab, az oszlop magasságához mért **3-eres árnyékolt vagy sodrott kábelt** két A3144 szenzorra (hagyj rá +40 cm tartalékot, hogy a doboz aljáig kényelmesen leérjen). Zsugorcsövezd külön a 3 lábat!
2. Helyezd a két szenzort a 2 db `endstop_pole_holder` orrában lévő fészekbe úgy, hogy:
   - a **feliratos lapos oldal KIFELÉ** nézzen (a csúszka mágnese felé),
   - a kábel a függőleges horonyban **LEFELÉ** lépjen ki.
3. Öntsd ki a két fészket és a kábelhornyot **semleges szilikonnal vagy epoxival**, és hagyd megkötni.
4. A kábelek másik végét kösd be a 4 pólusú **IP67 Csatlakozó 2** dugójába (a két szenzor `+3,3V` és `GND` szálát közösítsd a dugó Pin 1 és Pin 2 lábán, a Nyitva jel megy Pin 3-ra, a Zárva jel Pin 4-re — jelöld meg szigszalaggal, melyik a NYITVA és melyik a ZÁRVA szenzor!).
5. **Csúszka mágnes (`slider_magnet_clip`):** Vegyél egy a 2.1. lépésben megjelölt Ø6×3 mm neodímium mágnest, és ragaszd be a `slider_magnet_clip` fészkébe úgy, hogy a **megjelölt oldala KIFELÉ** (a nyitott oldal felé) nézzen!
6. **Gyors asztali próba:** Dugd össze az IP67 Csatlakozó 2-t a vezérlődobozzal, tartsd a `slider_magnet_clip`-et először az egyik, majd a másik szenzor elé → a `http://napernyo.local` oldalon a **`Nyitva végállás`** és a **`Zárva végállás`** pöttyöknek azonnal zöldre kell váltaniuk!

### 5.2 Tengelykapcsoló és 6 mágneses enkóder (`encoder_coupler` + `hall_pickup`)

1. **Fém betét beszerelése (a 10–25 Nm nyomaték átviteléhez!):**
   - Nyomd bele a kiválasztott **dugókulcsfejet / acél hüvelyt** az `encoder_coupler` alsó, nagyobb furatába ütközésig (ha nagyon szoros, melegítsd fel a műanyagot picit hajszárítóval, vagy finoman reszeld meg a belsejét; egy vékony réteg epoxi tovább erősíti).
   - Fúrj egy **Ø5 mm-es** átmenő lyukat a kuplung alsó oldalán lévő előre nyomtatott gyorsstift-furaton (`z = 8 mm`) keresztül a fém hüvelyen/dugókulcson is, hogy a **Ø5 mm-es acél R-stift (biztosító-csapszeg)** könnyedén átmenjen rajta. *(Ha a napernyő tengelyén még nincs keresztfurat, azt a 6. fázisban fúrhatod át együtt, vagy a gyári tekerőkar stiftfuratát használd!)*
2. **6 db enkóder mágnes beragasztása:**
   - Nyomj és ragassz be **6 db Ø6×3 mm neodímium mágnest** az `encoder_coupler` tárcsájának peremén lévő 6 fészekbe.
   - **FONTOS:** Mind a 6 mágnesnek a **2.1. lépésben megjelölt oldala nézzen KIFELÉ**! Ha egy is fordítva kerül bele, a vezérlő 6 helyett csak 5 impulzust fog számolni fordulatonként.
3. **Motor rögzítő hernyócsavarok előkészítése:**
   - Az `encoder_coupler` felső oldalán van két 90°-ra elhelyezett `4,5 mm`-es furat. Vágj beléjük M5-ös menetet (vagy csavarj beléjük óvatosan egy sima M5 acélcsavart, ami önmagának vág menetet az ASA/PETG-be), majd tekerj bele 2 db **M5 hernyócsavart** (vagy rövid M5 imbuszcsavart).
4. **Enkóder Hall-szenzor (`hall_pickup`):**
   - Forrassz kábelt 1 db A3144 szenzorra (`ENC_A`), és ragaszd be semleges szilikonnal/epoxival a `hall_pickup` első fészkébe úgy, hogy a **feliratos lapos oldal a tárcsa (mágnesek) felé** nézzen. *(A 2. fészek az opcionális `ENC_B` szenzoré — kezdőknek 1 szenzor is tökéletesen elég!)*

### 5.3 Oszlopnyereg és motorbölcső előkészítése (`pole_saddle` + `motor_cradle` + `rain_hood`)

1. **Oszlopnyereg (`pole_saddle`) fém megerősítése:**
   - Nyomj be **4 db rozsdamentes M6 hatlapú anyát** a `pole_saddle` hátoldalán lévő 4 hatlapú anyafészekbe (1–1 csepp pillanatragasztóval rögzítsd őket a peremüknél, hogy ne potyogjanak ki szerelés közben!).
   - Vágj le **2 db kb. 110–140 mm hosszú, `20×3 mm`-es acél vagy alumínium laposvasat**.
   - Mindkét laposvas középvonalára fúrj **2 db Ø6,5 mm-es furatot, egymástól pontosan `68 mm` távolságra** (a közepétől ±34 mm-re, ez egyezik meg a `pole_motor_mount.scad` `WINGNUT_Y = 34` értékével!).
   - Csúsztasd be a két laposvasat a `pole_saddle` két függőleges belső hornyába úgy, hogy a furatok pontosan egybeessenek a 4 db M6 furattal!
2. **24 V motor felszerelése a `motor_cradle` bölcsőre:**
   - Dugd át a motor tengelyét a `motor_cradle` elülső lapjának központosító nyílásán.
   - Rögzítsd a motort 3 vagy 4 db **rozsdamentes M6 csavarral + alátéttel + önzáró anyával**.
   - Csúsztasd az `encoder_coupler`-t a motor tengelyére (a két oldalfal közötti nyitott üregben fog forogni), és húzd meg a 2 db **M5 hernyócsavart** a motor D-tengelyének lapolására (egy csepp kék menetrögzítővel!).
   - Csavarozd fel a `hall_pickup` szenzortartót a `motor_cradle` oldalfalára 2 db M4 csavarral úgy, hogy az A3144 szenzor és az enkóder tárcsa pereme között **2–3 mm légrés** legyen (semmiképp ne érjen hozzá forogva!).
3. **Motor + enkóder asztali főpróba (terhelés nélkül!):**
   - Dugd össze a motor IP67 csatlakozóját és az enkóder kábelét a vezérlődobozzal.
   - A motor legyen biztonságosan leszorítva/megfogva az asztalon (25 Nm induláskor el tudja fordítani magát!).
   - Nyomd meg a telefonon a **`NYITÁS`** gombot 2 másodpercre, majd a **`STOP`**-ot:
     - A motor lágyan induljon el (1,5 mp rámpa), majd forogjon.
     - Az `Enkóder:` számláló a webes felületen folyamatosan nőjön (6 impulzus / fordulat).
     - Ha a motor **fordítva forog**, mint ahogy a napernyőt kézzel nyitnád: cseréld fel a `M+` és `M-` vezetékeket (vagy írd át `config.h`-ban `MOTOR_INVERT_DIR true`-ra és töltsd fel újra).

---

## 6. fázis – A nagy egész összeállítása (Felszerelés a napernyőre és házfalra)

Most, hogy minden részegység külön-külön bizonyítottan működik az asztalon, állítsuk össze a kész rendszert a kertben!

### 6.1 Node A (szélmérő) végleges kihelyezése

1. Válassz egy **magas, nyitott, szélárnyéktól mentes** helyet (pl. terasz eresze, tetőszegély, kerti oszlop teteje), ahol még stabilan van **2,4 GHz-es Wi-Fi térerő** (a telefonodon legyen legalább 2 pálcika Wi-Fi azon a ponton).
2. Csavarozd fel a szélmérőt függőlegesen (a `stator_housing` 4 db M4 furatával), a kis IP65 dobozt rögzítsd alá/mellé, és dugd be az 5 V USB tápegységet egy védett/beltéri aljzatba.
3. Ellenőrizd telefonon a `http://szelmero.local` oldalt: a `Wi-Fi jelerősség` lehetőleg legyen `-80 dBm` felett (pl. `-65 dBm` kiváló, `-90 dBm` már gyenge).

### 6.2 Oszlopnyereg (`pole_saddle`) felszerelése a napernyőre

1. Tekerd be **kézzel teljesen zárt állapotba** a napernyőt, majd vedd le a gyári 21 cm-es tekerőkart.
2. Tekerj egy darab **vékony gumicsíkot** (pl. kerékpárbelső) az oszlop köré ott, ahol a bilincsek fognak — ez megakadályozza, hogy a 25 Nm-es nyomaték elfordítsa a konzolt a sima festett oszlopon.
3. Illeszd a fém laposvasakkal és M6 anyákkal előkészített `pole_saddle` nyerget az oszlopra úgy, hogy a **napernyő tekerőtengelye pontosan a nagy középső nyílás közepén** álljon.
4. Tedd be a 2 db **rozsdamentes U-bilincset / nagy teherbírású csőbilincset** a nyereg két vízszintes hornyába, és húzd meg őket egyenletesen, jó erősen!

### 6.3 Motorbölcső (`motor_cradle`) és esővédő (`rain_hood`) felrakása

1. Tekerj be a `pole_saddle` 4 db M6 furatába 4 db rozsdamentes **M6 tőcsavart** (vagy használj 4 db hosszú M6 csavart / **2 db M6 szárnyascsavart** vagy csillagfejű gombot a gyors leszereléshez).
2. Csúsztasd rá a komplett `motor_cradle` + motor + `encoder_coupler` blokkot a napernyő kilógó tekerőtengelyére úgy, hogy a bölcső 4 függőleges furata rácsússzon az M6 csavarokra, a napernyő tengelye pedig becsússzon a kuplung fém betétjébe!
3. A bölcső oldalán lévő **45°-os rombusz ablakon** át dugd be a **Ø5 mm-es acél biztosító-csapszeget (R-stift)** a kuplungon és a napernyő tengelyén keresztül, és zárd le a rugós biztosítóját!
4. Tedd a felső 2 db M6 csavarra a `rain_hood` **esővédő tetőt** is, majd húzd meg a szárnyascsavarokat / anyákat.
5. **Gyors kézi visszaállítás próbája:** Most rögtön próbáld ki, hogy valóban le tudod-e venni a motort <15 mp alatt (csapszeg kihúz + szárnyascsavarok old + motorblokk lehúz → kézi tekerőkar visszapattint). Ha szorul, most reszeld finomra!

### 6.4 Végállások és csúszka mágnes beállítása az oszlopon

1. Rögzítsd a `slider_magnet_clip`-et (a benne lévő mágnessel) UV-álló gyorskötözővel vagy kis bilinccsel a napernyő oszlopán fel-le mozgó **nyitó-csúszkára** úgy, hogy a mágnes az oszlop felé nézzen.
   - *(Ha a napernyőd belső mechanikás és nincs kívül mozgó csúszka, lásd a `README.md` 0. lépését: ilyenkor az enkóder és az áramkorlát adja a fő védelmet.)*
2. Tekerd a napernyőt **kézzel teljesen ZÁRT helyzetbe**, majd tekerj vissza róla **1–2 fordulatot** (hogy a motor soha ne feszüljön bele a kemény mechanikus ütközőbe!).
3. Tedd az oszlopra a **`ZÁRVA`** `endstop_pole_holder` tartót pontosan a csúszka mágnese elé (a szenzor orra és a mágnes között legyen **3–8 mm hézag**, ne ütközzenek egymásba!), és rögzítsd két UV-álló gyorskötözővel.
4. Nyisd meg telefonon a `http://napernyo.local` oldalt, és ellenőrizd, hogy a **`Zárva végállás`** pötty **zöld**!
5. Tekerd ki a napernyőt **kézzel teljesen NYITOTT helyzetbe** (szintén **1–2 fordulattal a kemény ütköző előtt**!), rögzítsd oda a **`NYITVA`** `endstop_pole_holder`-t, és ellenőrizd a telefonon, hogy a **`Nyitva végállás`** pötty **zöld**!

### 6.5 Vezérlődoboz, kábelezés és 24 V IP67 táp felszerelése

1. Rögzítsd a kész **Node B IP65 vezérlődobozt** az oszlopra kényelmes kezelési magasságba (kb. mellmagasságba) két rozsdamentes csőbilinccsel vagy vastag UV-álló gyorskötözővel, **a csatlakozókkal szigorúan LEFELÉ!**
2. Rögzítsd a **24 V IP67 tápegységet** az oszlop talpánál vagy védett, árnyékos, jól szellőző helyre (ne fedd le, mert hűlnie kell!).
3. Vezesd el a kábeleket kulturáltan az oszlop mentén UV-álló gyorskötözőkkel:
   - A motor vastag `M+`/`M-` kábelét **legalább 5–10 cm-rel távolabb** (pl. az oszlop másik oldalán) vezesd a végállás- és enkóder-kábelektől, hogy ne zavarja a jeleket!
   - Minden csatlakozó előtt hagyj egy kis lefelé lógó **csepphurkot (U-kanyart)**, hogy a víz onnan csöpögjön le, ne a dugóba.
4. Dugd össze mind a 3 (vagy 4) **IP67 gyorscsatlakozót** és csavard rá a hollandereket.

### 6.6 Első éles próba és végleges kalibráció

Most következik az első motoros próba az ernyőn — **lassan, felügyelettel, szélcsendes időben!**

1. Állj a vezérlődoboz mellé úgy, hogy az ujjad a **piros fizikai STOP gombon** van.
2. Kapcsold be a 24 V-os tápegységet. A telefonodon ellenőrizd a `http://napernyo.local` oldalon:
   - `Szélmérő kapcsolat`: **OK (0–2 mp)**
   - `Motoráram / Fesz.`: **~24.0 V**
   - `Zárva végállás`: **zöld** (mivel az ernyő zárva van).
3. Nyomd meg a **Beállítások és kalibráció ▾ → `Zárva = 0 beállítása`** gombot!
4. Indíts egy rövid **2 másodperces NYITÁS-t**, majd azonnal nyomj **STOP**-ot:
   - Ha valóban **nyitni** kezdett (felfelé megy a csúszka), szuper!
   - Ha zárni akarna, azonnal állítsd le, és cseréld meg a motor irányát (`M+`/`M-` csere vagy `MOTOR_INVERT_DIR`).
5. Most nyomd meg újra a **NYITÁS** gombot, és kísérd végig szemmel a teljes nyitást:
   - Figyeld a telefonon a **Motoráramot** (pl. tipikusan 3–7 A között mozog).
   - Amikor a csúszka eléri a felső `NYITVA` mágnest, a motornak **automatikusan meg kell állnia**!
   - Jegyezd fel a képernyőn látható **`Enkóder`** számot (pl. `264`) és a mért teljes nyitási időt (pl. `85 mp`).
6. Nyisd le a **Beállítások és kalibráció ▾** panelt, és állítsd be a mért adatok alapján:
   - **Teljes út (enkóder imp.):** a feljegyzett szám (pl. `264`) → innentől pontos a `0–100%` kijelzés és a végállás előtti lassítás (*soft-stop*).
   - **Motor áramkorlát (A):** a mért legmagasabb normál áram **+35–45%-a** (pl. ha max. 6,5 A volt, állíts be `9.5` A-t).
   - **Max futásidő (mp):** a mért idő **1,3×-ese** (pl. 85 mp → `115` mp).
   - Kattints a **`Beállítások mentése`** gombra!
7. Futtass le egy teljes **ZÁRÁS-t** is, ellenőrizve, hogy az alsó végállásnál simán, ütközés nélkül megáll.

> A részletes szélvédelmi értékeket, a szélmérő finomkalibrálását és az őszi téliesítés lépéseit a [`CALIBRATION_AND_SAFETY.md`](./CALIBRATION_AND_SAFETY.md) dokumentumban találod.

---

## 7. fázis – Gyors hibaelhárítás (ha valami nem működik elsőre)

| Jelenség | Legvalószínűbb ok | Megoldás |
|---|---|---|
| A gép nem látja az ESP32-t USB-n | Töltőkábel (nincs adatér) vagy hiányzó USB-soros driver | Próbálj ki másik **adat**kábelt; telepítsd a **CP2102** vagy **CH340** drivert. Feltöltéskor tartsd nyomva 2 mp-ig a `BOOT` gombot. |
| A Hall-szenzor (végállás/enkóder/szélmérő) nem reagál a mágnesre | Fordított mágnes-polaritás, fordított A3144 lábak, vagy hiányzik a pull-up ellenállás | Fordítsd meg a mágnest! Ellenőrizd, hogy a feliratos lapos oldal néz-e a mágnes felé, és megvan-e a 4,7–10 kΩ ellenállás `OUT` és `3V3` között. |
| Telefonon nem nyílik meg a `http://napernyo.local` | Egyes Android telefonok vagy routerek tiltják az mDNS (`.local`) névfeloldást | Nézd meg a router kezelőfelületén az ESP32 IP-címét (pl. `http://192.168.1.50`), és adj neki **fix IP-címet (DHCP foglalás)** a routerben! |
| `INA226 nincs bekötve` felirat vagy 0 A / irreális áram | Felcserélt `SDA`/`SCL`, rajtamaradt a gyári `R100` sönt, vagy `INA226_SHUNT_OHM` eltérés | Ellenőrizd: `SDA=GPIO21`, `SCL=GPIO22`, táp=`3V3`. Győződj meg róla, hogy a gyári `R100` ellenállás el lett távolítva külső söntnél. |
| A szélmérőnél `NINCS JEL!` látszik a napernyő oldalán | Nem egyezik a `PROTOCOL_TOKEN`, vagy a router blokkolja a Wi-Fi broadcastot | Ellenőrizd, hogy mindkét `config.h`-ban ugyanaz-e a `PROTOCOL_TOKEN`. Ha a router tiltja a `255.255.255.255`-öt, írd be a Node A `TARGET_UMBRELLA_IP` mezőjébe a napernyő fix IP-címét! |
| Motor futás közben véletlenszerűen megáll (téves végállás) | A motor PWM kábele bezavarja a hosszú szenzorvezetéket | Ellenőrizd, hogy a `GPIO 32`/`33` lábakon bent van-e a **100 nF kondenzátor GND-re**, és vezesd távolabb a motor `M+`/`M-` kábelét a szenzorkábelektől. |
| A DIY szélmérő csak nagy szélben indul el | Sűrű gyári zsír a 608 csapágyban, vagy túlhúzott M8 anya | Öblítsd ki a csapágyat féktisztítóval + 1 csepp vékony műszerolaj, és lazíts 1/8 fordulatot az alsó M8 önzáró anyán. |
