// =============================================================================
// DC Hibakereső Műhely – Élő, elágazó SaltDome diagnosztikai varázsló
// =============================================================================

(function () {
  const NODES = {
    start: {
      crumb: "0. Adapter teszt",
      phase: "0. Lépés · Bontás nélküli ellenőrzés",
      title: "Mérd meg a 24V-os külső tápadaptert üresen!",
      body: "Mielőtt egyetlen csavart is kitekernél: öntsd ki a vizet a SaltDome-ból, töröld szárazra, és húzd ki a DC dugót a készülékből. Az esetek felében maga a külső falitáp (F893-240050E, 24V / 0,5A) adja meg magát. A hálózati adaptert dugd a konnektorba, és mérd meg a fém csatlakozódugó feszültségét!",
      setup: {
        power: "Adapter konnektorban · Készülék LEKÖTVE",
        powerClass: "pwr-on",
        mode: "DC Feszültség (V⎓ · 200V vagy Auto)",
        red: "DC dugó belső furatának középpontja (+)",
        black: "DC dugó külső fém palástja (GND -)",
        tip: "Vigyázz, a két mérőcsúcs ne érjen össze a dugón!"
      },
      choices: [
        {
          title: "Kb. 24 V DC-t mérek (23,5 – 24,8 V stabilan)",
          sub: "Az adapter üresjáratban jó — ideje belenézni a SaltDome belsejébe.",
          next: "disassemble"
        },
        {
          title: "0,00 V-ot mérek (vagy < 5 V / folyamatosan ugrál)",
          sub: "Nincs rendes 24V kimenet a dugón.",
          next: "outcome_dead_adapter"
        },
        {
          title: "Csak a kábel tövének mozgatására ugrik fel 24 V-ra",
          sub: "Kábel- vagy dugótörés a tápadapter vezetékén.",
          next: "outcome_broken_adapter_cable"
        }
      ]
    },

    disassemble: {
      crumb: "1. Szétszerelés",
      phase: "1. Lépés · Szétszerelés és szemrevételezés",
      title: "Nyisd ki a talpat és vizsgáld meg a NYÁK-ot!",
      body: "Húzd ki a konnektorból az adaptert! Fordítsd fejjel lefelé a teljesen száraz SaltDome-ot, csavard ki az alsó talp csavarjait (gyakran a kis gumi lábak alatt rejtőznek), és óvatosan emeld le az alját — vigyázz a ventilátor és a piezo vékony vezetékeire! Jó fénynél (vagy telefonkamerával ráközelítve) nézd végig a zöld áramköri lap mindkét oldalát.",
      setup: {
        power: "TÁP KIHÚZVA (Árammentes)",
        powerClass: "pwr-off",
        mode: "Vizuális vizsgálat (+ telefon makró kamera)",
        red: "Nem szükséges még",
        black: "Nem szükséges még",
        tip: "Különösen a DC aljzat forrasztását, a nyomógombot és a piezo környékét nézd meg!"
      },
      choices: [
        {
          title: "Fehér sólerakódást, zöldes oxidációt vagy vízfoltot látok a NYÁK-on",
          sub: "Nagyon gyakori SaltDome hiba: a sós pára vagy szivárgás bejutott a panelre.",
          next: "salt_cleanup_check"
        },
        {
          title: "A panel tiszta — nincs látványos só, égés vagy törés",
          sub: "Jöhet a műszeres árammentes zárlatvizsgálat.",
          next: "unpowered_short_check"
        },
        {
          title: "Láthatóan kitört/lötyög a DC aljzat, vagy megfeketedett egy alkatrész",
          sub: "Szabad szemmel is látszik a mechanikai vagy hőkárosodás.",
          next: "visual_damage_branch"
        }
      ]
    },

    salt_cleanup_check: {
      crumb: "1b. Sótisztítás",
      phase: "1b. Lépés · Sókorrózió eltávolítása",
      title: "Tisztítsd meg a NYÁK-ot izopropil-alkohollal (IPA)!",
      body: "A kősó a levegő páratartalmától vezetővé válik, zárlatot vagy korróziót okoz a lábak között. Árammentes állapotban márts egy puha fogkefét 99%-os izopropil-alkoholba (IPA) vagy kontakt-tisztítóba, és alaposan súrold le a fehér/zöld lerakódást minden alkatrészláb és a nyomógomb körül. Hagyd 10–15 percig teljesen megszáradni!",
      setup: {
        power: "TÁP KIHÚZVA (Kötelező!)",
        powerClass: "pwr-off",
        mode: "99% IPA + puha fogkefe + szárítás",
        red: "Tisztítás közben ne csatlakoztass tápot",
        black: "Csak 100%-ban szárazon mérj tovább!",
        tip: "Ne használj csapvizet — az ásványi anyagok újabb vezető réteget hagynak!"
      },
      choices: [
        {
          title: "Szépen lejött a só, a rézpályák épek — mehet a zárlatvizsgálat",
          sub: "Ellenőrizzük árammentesen, hogy maradt-e belső zárlat.",
          next: "unpowered_short_check"
        },
        {
          title: "Több rézfólia-pálya is elrohadt / fekete kráterek vannak az IC lábainál",
          sub: "Súlyos, mély korrózió a nyomtatott áramkörön.",
          next: "outcome_severe_corrosion"
        }
      ]
    },

    visual_damage_branch: {
      crumb: "1c. Látható hiba",
      phase: "1c. Lépés · Szemmel látható sérülés azonosítása",
      title: "Melyik részen látható a sérülés?",
      body: "Fontos szabály: ha egy biztosíték vagy dióda égett el, sose cseréld ki vakon addig, amíg ki nem mérted, nincs-e mögötte zárlat (különben az új is rögtön eldurran!).",
      setup: {
        power: "TÁP KIHÚZVA (Árammentes)",
        powerClass: "pwr-off",
        mode: "Szemrevételezés + folytonosság",
        red: "Ellenőrizd a sérült alkatrész környékét",
        black: "Közös GND testpont",
        tip: "Fotózd le a panelt, mielőtt bármit kiforrasztanál — sokat segít a visszaépítésnél!"
      },
      choices: [
        {
          title: "A DC tápcsatlakozó (aljzat) lötyög, vagy gyűrűs repedés van a forrasztásán",
          sub: "Mechanikai fáradás a gyakori ki-be húzogatástól.",
          next: "outcome_broken_jack"
        },
        {
          title: "A bemeneti biztosíték (F1), védődióda (D1) vagy a MOSFET (Q1) égett meg",
          sub: "Előbb mérjük ki árammentesen, hogy van-e zárlat a 24V sínen!",
          next: "unpowered_short_check"
        }
      ]
    },

    unpowered_short_check: {
      crumb: "2. Zárlatvizsgálat",
      phase: "2. Lépés · Árammentes zárlatvizsgálat (24V ↔ GND)",
      title: "Mérd meg a 24V fő sín ellenállását GND felé!",
      body: "Áram alá helyezés ELŐTT mindig ellenőrizzük, hogy nincs-e rövidzár! Keresd meg a panelen a legnagyobb elektrolit kondenzátort (általában 25V vagy 35V-os henger) — ez szűri a 24V fő sínt. Mérd meg árammentesen a két lába közti ellenállást! (Első pillanatban csippanhat egy tizedmásodpercre, ahogy a műszer tölti a kondenzátort — utána emelkednie kell!)",
      setup: {
        power: "TÁP KIHÚZVA (Árammentes!)",
        powerClass: "pwr-off",
        mode: "Folytonosság (Sípoló) vagy Ellenállás (Ω)",
        red: "24V fő sín (nagy 35V-os kondenzátor + lába)",
        black: "GND (kondenzátor fehér csíkos - lába / DC aljzat test)",
        tip: "Ha folyamatosan sípol és 0–15 Ω alatt marad, komoly zárlat van a 24V ágon!"
      },
      choices: [
        {
          title: "Magas ellenállás (több kΩ / OL, nem sípol folyamatosan)",
          sub: "A 24V fő sín nincs zárlatban — biztonságosan megmérhetjük áram alatt!",
          next: "powered_24v_trace"
        },
        {
          title: "Folyamatosan sípol / < 15 Ω rövidzár van a 24V és GND között!",
          sub: "Ezért tilt le az adapter (vagy ezért égett ki a biztosíték)! Keressük meg a zárlatos alkatrészt.",
          next: "short_isolation"
        }
      ]
    },

    short_isolation: {
      crumb: "2b. Zárlat keresése",
      phase: "2b. Lépés · A zárlatos alkatrész behatárolása",
      title: "Melyik alkatrész lábainál a legkisebb az ellenállás?",
      body: "A SaltDome 24V-os ágán három fő gyanúsított tud zárlatot okozni: (1) a bemeneti védődióda (D1), (2) a réz tekercs melletti ultrahang-meghajtó MOSFET/tranzisztor (Q1), vagy (3) a 24V → 5V feszültségstabilizátor (U1). Először húzd ki a ventilátor és piezo csatlakozóját (ha csatlakozós), majd mérd ki az alábbi alkatrészeket Ω / dióda állásban:",
      setup: {
        power: "TÁP KIHÚZVA (Árammentes!)",
        powerClass: "pwr-off",
        mode: "Ellenállás (Ω) / Dióda (→|-)",
        red: "Sorban: Q1 lábai, D1 két vége, U1 bemenet/kimenet",
        black: "GND (vagy az alkatrész másik lába)",
        tip: "Ha valamelyik gyanús, forraszd ki az egyik/összes lábát — ha ekkor eltűnik a 24V zárlat, 100%-ban megtaláltad a hibát!"
      },
      choices: [
        {
          title: "A réz tekercs melletti 3-lábú MOSFET / tranzisztor (Q1) zárlatos (< 5 Ω)",
          sub: "Az ultrahangos párásítók egyik leggyakoribb alkatrészhibája.",
          next: "outcome_shorted_mosfet"
        },
        {
          title: "A bemeneti védődióda (D1) mindkét irányban 0 Ω / 0,00 V-ot mutat",
          sub: "Túlterhelés vagy fordított polaritás / mini-zárlat vitte el a diódát.",
          next: "outcome_shorted_diode"
        },
        {
          title: "A 24V → 5V feszültségstabilizátor (U1) kimenete vagy bemenete zárlatos",
          sub: "Az 5V-os táplánc rövidzárlatos.",
          next: "outcome_dead_regulator"
        }
      ]
    },

    powered_24v_trace: {
      crumb: "3. Feszültségkövetés",
      phase: "3. Lépés · A 24V → 5V táplánc követése áram alatt",
      title: "Hol tűnik el a feszültség a tápláncon?",
      body: "Tedd a NYÁK-ot száraz, szigetelő felületre (fa asztal, szilikon lap). FONTOS SORREND: előbb dugd be a DC dugót a SaltDome-ba, és CSAK UTÁNA az adaptert a fali konnektorba! Fekete COM csúcs végig a GND-n marad, a pirossal pedig lépkedj végig: (1) DC aljzat + lába → (2) F1 biztosíték két oldala → (3) D1 dióda után (24V) → (4) 5V stabilizátor (U1 / 78M05 / AMS1117 / Buck IC) kimenete.",
      setup: {
        power: "TÁP BEDUGVA (24V DC – biztonságos törpefeszültség)",
        powerClass: "pwr-on",
        mode: "DC Feszültség (V⎓)",
        red: "Lépkedve: DC aljzat → F1 → D1 → U1 kimenet",
        black: "Közös GND (DC aljzat test lába)",
        tip: "Ügyelj rá, hogy a piros csúcs hegye ne csússzon meg és ne zárjon össze két szomszédos IC-lábat!"
      },
      choices: [
        {
          title: "Már a DC aljzat forrasztási lábán sincs 24 V (0 V)",
          sub: "Pedig magán az adapter dugóján az előbb megvolt a 24 V!",
          next: "outcome_broken_jack"
        },
        {
          title: "A DC aljzaton van 24 V, de a bemeneti biztosíték (F1 / 0Ω) után már 0 V!",
          sub: "A feszültség pont a bemeneti biztosítéknál szakad meg.",
          next: "outcome_blown_fuse"
        },
        {
          title: "A 24 V megvan a nagy kondinál, de az 5V stabilizátor (U1) kimenete 0 V (vagy < 2 V)",
          sub: "A 24V megérkezik, de a mikrokontroller 5V-os tápja hiányzik.",
          next: "outcome_dead_regulator"
        },
        {
          title: "Megvan a 24 V ÉS a stabil 5,0 V (vagy 3,3 V) is a logikai sínen!",
          sub: "A táplánc teljesen egészséges — vizsgáljuk meg a gombot és a vezérlést!",
          next: "button_and_water_check"
        }
      ]
    },

    button_and_water_check: {
      crumb: "4. Gomb & vezérlés",
      phase: "4. Lépés · Bekapcsoló nyomógomb (SW1) és érzékelők",
      title: "Látja-e a mikrokontroller a gombnyomást?",
      body: "Ha a 24V és az 5V is megvan, a gép „agya” kap áramot! Mérd meg DC V állásban a bekapcsoló nyomógomb (SW1) lábait GND-hez képest: az egyik oldalon 0 V, a másikon ~5 V (vagy 3,3 V) lesz. Tartsd ott a piros csúcsot az 5 V-os lábon, és nyomd meg a gombot! (Alternatíva: próbáld meg bekapcsolni a SaltDome IR távirányítójával egy garantáltan jó CR2025 elemmel!)",
      setup: {
        power: "TÁP BEDUGVA (vagy KIHÚZVA sípoló módban)",
        powerClass: "pwr-on",
        mode: "DC V⎓ (vagy árammentesen Sípoló)",
        red: "SW1 nyomógomb 5V-os jel-lába",
        black: "GND (közös test)",
        tip: "Ha távirányítóval bekapcsol, de a gombbal nem, az 100%-ban gombhiba!"
      },
      choices: [
        {
          title: "Gombnyomásra az 5 V NEM esik le 0 V-ra (vagy árammentesen nem sípol lenyomva)",
          sub: "A nyomógomb belső érintkezője eloxidálódott a sópárától.",
          next: "outcome_corroded_switch"
        },
        {
          title: "Gombnyomásra szépen leesik 0 V-ra, de sem LED, sem csipogás, sem pára",
          sub: "A gomb jó, a hiba a vízszint-szenzornál vagy magánál a mikrokontrollernél van.",
          next: "outcome_mcu_or_water"
        }
      ]
    },

    // =========================================================================
    // VÉGEREDMÉNYEK (KONKRÉT JAVÍTÁSI ÚTMUTATÓK)
    // =========================================================================
    outcome_dead_adapter: {
      isOutcome: true,
      crumb: "Diagnózis: Hibás adapter",
      caution: false,
      title: "Diagnózis: A külső 24V-os tápadapter meghibásodott",
      lead: "Jó hír: a SaltDome magát valószínűleg egyáltalán nem kell szétszedni és forrasztani! A külső 24V-os adapter adta meg magát.",
      steps: [
        "NE feszegesd szét a hegesztett 230V-os adapter házát — életveszélyes hálózati feszültség van benne, és egy új táp olcsóbb, biztonságosabb.",
        "Szerezz be egy új 24V DC tápadaptert: feszültség pontosan 24V DC, áramerősség legalább 0,5A (nyugodtan lehet 1A vagy 1,5A — a készülék csak annyit vesz fel, amennyi kell neki), csatlakozó 5,5 × 2,1 mm, középpont-pozitív (Center Positive: - --(o-- +).",
        "Csatlakoztatás előtt a multiméterrel (DC V) ellenőrizd az új adapter polaritását és a ~24 V kimenetet!",
        "Megelőzés a jövőre: a SaltDome használati útmutatója szerint mindig ELŐBB dugd be a DC dugót a készülékbe, és CSAK UTÁNA a fali konnektorba, hogy elkerüld a bekapcsolási szikrát (mini-zárlatot)."
      ],
      cost: "kb. 2 000 – 3 500 Ft",
      difficulty: "Nagyon könnyű (forrasztás nélkül)",
      simScenario: "dead_adapter"
    },

    outcome_broken_adapter_cable: {
      isOutcome: true,
      crumb: "Diagnózis: Kábeltörés",
      caution: false,
      title: "Diagnózis: Megtört tápkábel a külső adapteren",
      lead: "A kábel a dugó tövénél vagy az adapter házának kivezetésénél elszakadt belül a hajlítgatástól.",
      steps: [
        "Ha a törés a 24V-os dugó tövénél van: vágd le a sérült részt, és forrassz fel egy új 5,5 × 2,1 mm-es csavaros vagy forrasztható DC dugót (ügyelve a polaritásra: belső ér = +24V, árnyékolás/csíkos = GND — mérd ki multiméterrel bedugás előtt!).",
        "Ha a törés közvetlenül a 230V-os adapter házánál van: ne bontsd meg a házat, inkább cseréld le az egész 24V / 1A adaptert.",
        "Tipp: zsugorcsővel erősítsd meg a javított csatlakozó tövét, hogy ne törjön meg újra."
      ],
      cost: "300 Ft (új DC dugó) vagy 2 500 Ft (új adapter)",
      difficulty: "Könnyű",
      simScenario: "dead_adapter"
    },

    outcome_broken_jack: {
      isOutcome: true,
      crumb: "Diagnózis: DC aljzat (J1)",
      caution: false,
      title: "Diagnózis: Hideg forrasztás vagy kitört DC tápcsatlakozó (J1)",
      lead: "Az adapter 24V-ja megérkezik a dugóig, de a mechanikai terhelés miatt megrepedt forrasztás (vagy törött érintkező) nem engedi be a NYÁK-ra.",
      steps: [
        "Árammentesítsd a panelt, és nézd meg nagyítóval a J1 aljzat 2 vagy 3 forrasztási lábát a NYÁK hátoldalán.",
        "Forrasztópákával (kb. 330–350 °C) melegítsd át a lábakat, adj hozzá friss gyantás ónt (ha el van oxidálódva, előbb ónszívóval/harisnyával távolítsd el a régi ónt).",
        "Ha maga a műanyag aljzat belső rugós nyelve törött el, forraszd ki a régit és tegyél be új 5,5 × 2,1 mm-es NYÁK-ba forrasztható DC aljzatot (kb. 150–300 Ft).",
        "Mérés visszaellenőrzéshez: árammentesen sípolj rá a bedugott (de konnektorból kihúzott!) DC dugó belső ága és a NYÁK + forrasztása között!"
      ],
      cost: "0 – 300 Ft",
      difficulty: "Könnyű (alap forrasztás)",
      simScenario: "broken_jack"
    },

    outcome_blown_fuse: {
      isOutcome: true,
      crumb: "Diagnózis: Kiégett biztosíték (F1)",
      caution: false,
      title: "Diagnózis: Kiégett bemeneti biztosíték (F1 / 0Ω védőellenállás)",
      lead: "A bemeneti biztosíték tette a dolgát: egy bekapcsolási túláram („mini-zárlat”) vagy korábbi nedvesség miatt elolvadt, megvédve a további áramkört.",
      steps: [
        "Mivel a 2. lépésben már ellenőrizted, hogy a 24V sín NEM zárlatos GND felé (> 1 kΩ), biztonságosan cserélhető a biztosíték!",
        "Forraszd le a szakadt SMD biztosítékot (két pákával, vagy egyik oldalt megemelve, majd a másik oldalt leolvasztva).",
        "Forrassz be egy új 1A – 1,5A (min. 24V / 32V) SMD biztosítékot (vagy átmeneti teszthez akár egy kis lábú üvegbiztosítékot / 1A pikobiztosítékot). SOHA ne hidald át tartósan vastag dróttal!",
        "Összeszerelés előtt teszteld: előbb DC dugó a gépbe, utána adapter a konnektorba, és ellenőrizd a 24V / 5V meglétét."
      ],
      cost: "50 – 200 Ft",
      difficulty: "Közepes (SMD forrasztás)",
      simScenario: "blown_fuse"
    },

    outcome_corroded_switch: {
      isOutcome: true,
      crumb: "Diagnózis: Sókorróziós gomb (SW1)",
      caution: false,
      title: "Diagnózis: Sókorróziótól oxidálódott bekapcsoló gomb (SW1)",
      lead: "A sóterápiás készülékek klasszikus betegsége: minden feszültség jó, csak a mikrokapcsoló belső rézlemezkéje oxidálódott el, így gombnyomásra nem ad kontaktust.",
      steps: [
        "Gyors bizonyítás (áram alatt, óvatosan): egy fém csipesszel vagy rövid drótdarabbal 1 másodpercre érintsd össze a nyomógomb 5V-os és GND lábát! Ha a SaltDome erre azonnal felébred és világít, 100%-ig biztos a gombhiba!",
        "Ideiglenes mentés: cseppents 1–2 csepp 99%-os IPA-t vagy kontakt-tisztítót közvetlenül a gomb szára mellé, majd nyomkodd meg gyorsan 30–40-szer és szárítsd ki.",
        "Tartós, profi javítás: forraszd ki a régi 4-lábú (vagy 2-lábú) 6×6 mm-es taktilis nyomógombot (mérd meg a szár magasságát tolómérővel/vonalzóval!), és forrassz be egy újat (~50 Ft)."
      ],
      cost: "50 – 150 Ft",
      difficulty: "Könnyű–közepes",
      simScenario: "corroded_switch"
    },

    outcome_dead_regulator: {
      isOutcome: true,
      crumb: "Diagnózis: 5V stabilizátor (U1)",
      caution: false,
      title: "Diagnózis: Meghibásodott 24V → 5V feszültségstabilizátor (U1)",
      lead: "A 24V megérkezik a NYÁK-ra, de a mikrokontrollerhez szükséges 5V (vagy 3,3V) nem áll elő, így a vezérlés nem tud elindulni.",
      steps: [
        "Olvasd le telefon makróval a stabilizátor IC tetején lévő kódot (gyakori típusok: 78M05 / 78L05 lineáris stabilizátor, vagy XL1509 / MP1584 / LM2596-5.0 kapcsolóüzemű step-down IC).",
        "Árammentesen mérd meg az 5V kimeneti sín ellenállását GND felé! Ha itt is < 20 Ω zárlat van, előbb forraszd ki az U1-et és mérd újra az 5V sínt: ha a zárlat eltűnt, csak az U1 volt a bűnös; ha maradt, sajnos a mikrokontroller (IC1) is zárlatos lett.",
        "Ha az 5V sín tiszta (> 500 Ω), forrassz be egy azonos típusú új 5V stabilizátort (vagy ha nincs kéznél SMD, egy apró 24V→5V mini buck modullal is kiváltható!).",
        "Első bekapcsoláskor mérd meg az 5V sínt, mielőtt teljesen összeszerelnéd a készüléket."
      ],
      cost: "200 – 800 Ft",
      difficulty: "Közepes (SMD / 3-lábú forrasztás)",
      simScenario: "dead_regulator"
    },

    outcome_shorted_mosfet: {
      isOutcome: true,
      crumb: "Diagnózis: Zárlatos MOSFET (Q1)",
      caution: false,
      title: "Diagnózis: Zárlatos ultrahang-meghajtó MOSFET / tranzisztor (Q1)",
      lead: "A 2,4 MHz-es ultrahang-oszcillátor teljesítmény-tranzisztora (gyakran BU406 / 2SC3835 / N-csatornás MOSFET, pl. IRFZ44 / AOD4184 / hasonlók) átütött. Mivel a tekercsen át a 24V sínre csatlakozik, rövidre zárja a tápot, ezért az adapter letilt!",
      steps: [
        "Húzd ki a tápot, és forraszd ki a zárlatos Q1 tranzisztort/MOSFET-et a panelből (használj ónszívót vagy harisnyát).",
        "Mérd újra árammentesen a 24V sínt (GND-hez képest)! Ha a zárlat eltűnt (több kΩ), és óvatosan áram alá helyezve a SaltDome LED-je már felvillan / csipog gombnyomásra (pára nélkül), akkor 100%-os a siker!",
        "Olvasd le a régi Q1 pontos típusjelzését (pl. 2SC... / BU... / 2N... / MOSFET kód), és forrassz be pontosan ugyanilyet (vagy megfelelő feszültségű és magas frekvenciájú helyettesítőt).",
        "FONTOS: Ellenőrizd a piezo tárcsa vízkövességét/repedését is! Ha a piezo repedt vagy szárazon ment, megint tönkreteheti az új tranzisztort."
      ],
      cost: "300 – 1 000 Ft",
      difficulty: "Közepes–haladó",
      simScenario: "shorted_mosfet"
    },

    outcome_shorted_diode: {
      isOutcome: true,
      crumb: "Diagnózis: Zárlatos védődióda (D1)",
      caution: false,
      title: "Diagnózis: Átütött bemeneti védődióda (D1 / TVS)",
      lead: "A bemeneti párhuzamos védődióda (vagy TVS túlfeszültség-védő) rövidzárba ment, hogy megvédje a belső áramkört egy feszültséglökéstől vagy fordított tápdugótól.",
      steps: [
        "Forraszd le a zárlatos D1 diódát a panelről.",
        "Mérd újra árammentesen a 24V sín ellenállását GND felé! Ha a zárlat eltűnt, próbáld ki a panelt (helyes polaritással!) — jó eséllyel azonnal életre kel!",
        "Mindenképp pótolj egy új diódát (pl. SS34 Schottky vagy SMBJ24A/26A TVS dióda — ügyelj a katódot jelző fehér csík irányára!), hogy a jövőben is védve legyen a készülék."
      ],
      cost: "100 – 300 Ft",
      difficulty: "Közepes",
      simScenario: "blown_fuse"
    },

    outcome_mcu_or_water: {
      isOutcome: true,
      crumb: "Diagnózis: Szenzor / MCU",
      caution: true,
      title: "Diagnózis: Vízszint-érzékelő tiltás vagy hibás mikrokontroller",
      lead: "A 24V, az 5V és a bekapcsológomb is jó — két dolog maradt: a vízhiány-védelem vagy maga a programozott mikrokontroller (IC1).",
      steps: [
        "Vízszint-érzékelő ellenőrzése: sok ultrahangos párásító NEM indul el száraz tartállyal (mágneses úszókapcsoló vagy két kis fémtüske érzékeli a vizet). Önts bele kevés vizet (csak az összeszerelt, szigetelt tartályba!), vagy mérd ki az úszókapcsoló folytonosságát mágnessel.",
        "Ellenőrizd az MCU (IC1) mellett lévő kvarckristályt vagy a 5V-os táplábakat, hogy biztosan eljut-e az 5V közvetlenül az IC lábáig (nem szakadt-e el egy sókorróziós furatgalván / via).",
        "Mikor érdemes elengedni? Ha az IC1 lábán ott van a stabil 5V, a gomb jele is megérkezik a lábára, nincs rövidzár, mégsem reagál semmire (se LED, se hang), akkor a gyárilag programozott mikrokontroller halt meg — ezt firmware nélkül otthon sajnos nem lehet pótolni."
      ],
      cost: "0 Ft (szenzor tisztítás) / csere (MCU hiba esetén)",
      difficulty: "Közepes",
      simScenario: "healthy"
    },

    outcome_severe_corrosion: {
      isOutcome: true,
      crumb: "Diagnózis: Súlyos korrózió",
      caution: true,
      title: "Diagnózis: Súlyos sókorrózió – pályapótlás vagy gazdasági határ",
      lead: "A sós víz hosszabb ideig áram alatt maradt a panelen, és elektrolízissel szétmarta a vékony rézpályákat.",
      steps: [
        "Ha csak 1–2 láthatóan elszakadt rézpályáról van szó: finoman kapard le a zöld lakkot a sérülés két oldalán, és vékony lakkozott rézhuzallal (vagy 1 szál sodrott dróttal) hidalj át a két ép forrasztási pont között, majd mérd ki sípolóval!",
        "Ha viszont a mikrokontroller több lába is elrohadt és a kétrétegű panel átvezetései (viái) szétmállottak, a megbízható javítás sokszor több órát emészt fel, mint egy cserepanel vagy új készülék ára — ilyenkor is nyertél: az ép 24V adapter, a ventilátor és a piezo tárcsa remek tartalék alkatrész marad!"
      ],
      cost: "0 Ft (átkötés) vagy alkatrészmentés",
      difficulty: "Haladó",
      simScenario: "corroded_switch"
    }
  };

  let history = ["start"];

  function renderWizard() {
    const trailEl = document.getElementById("wizard-trail");
    const stageEl = document.getElementById("wizard-stage");
    if (!trailEl || !stageEl) return;

    const currentId = history[history.length - 1];
    const node = NODES[currentId];
    if (!node) return;

    // Breadcrumb trail
    trailEl.innerHTML = history
      .map((id, idx) => {
        const n = NODES[id];
        const isLast = idx === history.length - 1;
        const sep = idx > 0 ? '<span class="trail-sep">→</span>' : "";
        return `${sep}<button type="button" class="trail-chip ${isLast ? "current" : ""}" data-hist-idx="${idx}" ${isLast ? "disabled" : ""}>${n.crumb}</button>`;
      })
      .join("");

    trailEl.querySelectorAll(".trail-chip:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-hist-idx"));
        history = history.slice(0, idx + 1);
        renderWizard();
      });
    });

    if (node.isOutcome) {
      stageEl.innerHTML = `
        <div class="wizard-outcome ${node.caution ? "is-caution" : ""}">
          <span class="wizard-phase-tag">Diagnosztikai eredmény &amp; javítási terv</span>
          <h3>${node.title}</h3>
          <p class="wizard-outcome-lead">${node.lead}</p>
          <ol class="repair-steps-list">
            ${node.steps.map((s) => `<li>${s}</li>`).join("")}
          </ol>
          <div class="outcome-meta-row">
            <span><strong>Becsült alkatrészköltség:</strong> ${node.cost}</span>
            <span><strong>Nehézség:</strong> ${node.difficulty}</span>
          </div>
          <div class="outcome-actions">
            ${node.simScenario ? `<button type="button" class="btn btn-primary btn-sm" id="btn-jump-sim">Gyakorold el ugyanezt a szimulátorban ↑</button>` : ""}
            <button type="button" class="btn btn-secondary btn-sm" id="btn-outcome-back">← Előző lépés</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-outcome-restart">Új diagnosztika indítása</button>
          </div>
        </div>
      `;

      document.getElementById("btn-jump-sim")?.addEventListener("click", () => {
        if (typeof window.loadRepairScenario === "function") {
          window.loadRepairScenario(node.simScenario);
        }
      });
      document.getElementById("btn-outcome-back")?.addEventListener("click", () => {
        if (history.length > 1) {
          history.pop();
          renderWizard();
        }
      });
      document.getElementById("btn-outcome-restart")?.addEventListener("click", () => {
        history = ["start"];
        renderWizard();
      });
      return;
    }

    // Active diagnostic step
    stageEl.innerHTML = `
      <div class="wizard-step-grid">
        <div>
          <span class="wizard-phase-tag">${node.phase}</span>
          <h3 class="wizard-step-title">${node.title}</h3>
          <p class="wizard-step-body">${node.body}</p>

          <p class="wizard-choices-heading">Mit mértél / mit látsz?</p>
          <div class="wizard-choices">
            ${node.choices
              .map(
                (c, i) => `
              <button type="button" class="wizard-choice-btn" data-choice-idx="${i}">
                <span class="wizard-choice-main">
                  <strong>${c.title}</strong>
                  <span>${c.sub}</span>
                </span>
                <span class="wizard-choice-arrow" aria-hidden="true">→</span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <aside class="wizard-setup-card" aria-label="Multiméter beállítás ehhez a lépéshez">
          <h4>Műszer &amp; munkapad beállítás</h4>
          <dl class="setup-rows">
            <div class="setup-row">
              <dt>Tápellátás állapota</dt>
              <dd><span class="setup-safety-pill ${node.setup.powerClass}">${node.setup.power}</span></dd>
            </div>
            <div class="setup-row">
              <dt>Multiméter állás</dt>
              <dd>${node.setup.mode}</dd>
            </div>
            <div class="setup-row">
              <dt>Piros (+) mérőcsúcs</dt>
              <dd>${node.setup.red}</dd>
            </div>
            <div class="setup-row">
              <dt>Fekete (COM) mérőcsúcs</dt>
              <dd>${node.setup.black}</dd>
            </div>
            <div class="setup-row">
              <dt>Gyakorlati tipp</dt>
              <dd style="font-weight:400; color: var(--ink-soft)">${node.setup.tip}</dd>
            </div>
          </dl>
        </aside>
      </div>
    `;

    stageEl.querySelectorAll(".wizard-choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-choice-idx"));
        const nextId = node.choices[idx]?.next;
        if (nextId && NODES[nextId]) {
          history.push(nextId);
          renderWizard();
        }
      });
    });
  }

  function initWizard() {
    document.getElementById("wizard-restart-btn")?.addEventListener("click", () => {
      history = ["start"];
      renderWizard();
    });
    renderWizard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWizard);
  } else {
    initWizard();
  }
})();
