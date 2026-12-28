// =============================================================================
// DC Hibakereső Műhely – Univerzális 5 lépéses módszer, Készülékmátrix & Alkatrész-kisokos
// =============================================================================

(function () {
  // ---------------------------------------------------------------------------
  // 1. Az univerzális 5 lépéses „Nem kapcsol be” módszertan
  // ---------------------------------------------------------------------------
  const METHOD_STEPS = [
    {
      num: "01",
      title: "Tápforrás leválasztva",
      desc: "Mindig a falitápot, USB-töltőt vagy akkut mérd meg először, terhelés nélkül. Az esetek 40%-ában maga az adapter vagy a kábel hibás.",
      mode: "Mód: DC V⎓ · Készülék nélkül"
    },
    {
      num: "02",
      title: "Csatlakozó & vizuális szemle",
      desc: "Keress lötyögő DC/USB aljzatot, gyűrűs forrasztásrepedést, só-/vízkorróziót, felpúposodott kondenzátort vagy égésnyomot.",
      mode: "Mód: Szemrevételezés + Sípoló"
    },
    {
      num: "03",
      title: "Árammentes zárlat & védelem",
      desc: "Kihúzott táppal mérd meg a fő tápsínek ellenállását GND-hez (< 20 Ω = zárlat!), és sípold ki a bemeneti biztosítékot (F1) és diódát (D1).",
      mode: "Mód: Ω / Sípoló · TÁP KI!"
    },
    {
      num: "04",
      title: "Lépcsőzetes táplánc követés",
      desc: "Kövesd a feszültséget áram alatt lépésről lépésre: Bemenet (24V/12V/5V) → Biztosíték → Dióda → Stabilizátor (5V / 3,3V). Ahol eltűnik, ott a hiba!",
      mode: "Mód: DC V⎓ · COM = GND"
    },
    {
      num: "05",
      title: "Vezérlés & terhelés leválasztás",
      desc: "Ha minden táp jó, ellenőrizd a bekapcsológombot és szenzorokat; zárlatnál húzd le / forraszd le egyenként a nagyáramú fokozatokat (MOSFET, motor).",
      mode: "Mód: DC V⎓ / Sípoló"
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. Készülékkategória összehasonlító mátrix
  // ---------------------------------------------------------------------------
  const DEVICE_MATRIX = [
    {
      id: "saltdome",
      label: "SaltDome / Ultrahangos diffúzor (24V)",
      danger: false,
      rails: [
        "Külső falitáp: 24V DC (0,5A–1A, középpont +)",
        "Belső fő sín: ~23,6V (Schottky dióda után) → Piezo & ventilátor",
        "Logikai sín: 5,0V (78M05 / step-down stabilizátorból) → MCU, LED, IR vevő"
      ],
      faults: [
        "Sóköd-korrózió a nyomógombon (SW1) és a NYÁK lábain",
        "Mini-zárlat bedugáskor → kiégett SMD biztosíték (F1) vagy halott adapter",
        "Zárlatos 2,4 MHz meghajtó MOSFET/tranzisztor (Q1) → letiltó táp",
        "Vízköves/repedt piezo tárcsa vagy beragadt vízszint-szenzor"
      ],
      tips: [
        "Mindig előbb a készülékbe dugd a DC dugót, utána a konnektorba!",
        "99% IPA + fogkefe a legjobb barátod sólerakódásnál",
        "Száraz tartályban sok modell szándékosan nem indul el (vízszint-védelem)"
      ]
    },
    {
      id: "usb5v",
      label: "USB kisgépek / LED lámpák / hangszórók (5V)",
      danger: false,
      rails: [
        "Bemenet: 5,0V DC (USB-C / Micro-USB VBUS láb)",
        "Töltő IC (pl. TP4056) → 3,7V–4,2V Li-Ion akku sín",
        "Logikai sín: 3,3V LDO stabilizátorból (pl. AMS1117 / 662K)"
      ],
      faults: [
        "Kitört Micro-USB / USB-C aljzat vagy elszakadt forrasztási pad",
        "Mélykisült Li-Ion akku (< 2,5V) — a védelem tiltja a bekapcsolást",
        "Kiégett bemeneti TVS dióda vagy TP4056 töltő IC túlfeszültség (pl. 9V/12V rossz töltő) miatt",
        "Oxidált vagy mechanikusan eltört bekapcsológomb"
      ],
      tips: [
        "Próbáld meg egy sima 5V USB-A → USB-C kábellel (sok olcsó kütyü USB-C PD töltőről nem hajlandó indulni a hiányzó 5,1 kΩ CC ellenállások miatt!)",
        "Mérd meg az akku feszültségét közvetlenül a két sarkán (jó: 3,2–4,2V)"
      ]
    },
    {
      id: "dc12v",
      label: "Router / Modem / LED vezérlő (12V)",
      danger: false,
      rails: [
        "Külső falitáp: 12V DC (1A–3A, barrel jack)",
        "Több belső buck (step-down) konverter: 12V → 5V → 3,3V és 1,8V / 1,2V",
        "Induktivitások (szürke/fekete négyzet tekercsek) mellett könnyű kimérni a síneket"
      ],
      faults: [
        "Elfáradt külső 12V tápadapter: üresen 12V-ot mutat, de bedugva 6–8V-ra beesik!",
        "Felpúposodott kimeneti elektrolit kondenzátorok a 24/7 melegedéstől",
        "Zárlatos SMD kerámia kondenzátor (MLCC) valamelyik buck konverter kimenetén"
      ],
      tips: [
        "Mérd meg a 12V-ot TERHELÉS ALATT is (a panelre bedugva)! Ha beesik, az adapter kondenzátorai fáradtak el.",
        "Hőkamera híján 1 csepp IPA segít megtalálni a zárlatos SMD kondit: ahol azonnal elpárolog, az melegszik!"
      ]
    },
    {
      id: "ac230",
      label: "⚠️ 230V AC belső tápos gépek (HATÁR)",
      danger: true,
      rails: [
        "Közvetlen 230V AC hálózati bemenet (nincs külső falitáp)",
        "Egyenirányítás után ~325V DC a nagy primer pufferkondenzátoron!",
        "Életveszélyes áramütés még kihúzott konnektor után percekkel is!"
      ],
      faults: [
        "Kávéfőző, mikró, hajszárító, TV belső tápegysége, fali adapter belseje",
        "Ezekben a primer oldalon nincs galvanikus leválasztás a hálózattól",
        "Egy rossz helyre csúszó mérőcsúcs rövidzárat, ívhúzást és súlyos áramütést okozhat"
      ],
      tips: [
        "Kezdő / DIY szinten a szabály egyszerű: csak a külső 5V–24V DC adapter UTÁNI oldalon mérj áram alatt!",
        "Ha 230V-os belső tápos eszköz romlik el, legfeljebb kihúzott dugvillával, kisütött kondikkal, szakember felügyeletével — vagy bízd szervizre."
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 3. Alkatrész- és mérési kisokos kártyák (8 db)
  // ---------------------------------------------------------------------------
  const COMPONENTS = [
    {
      id: "adapter",
      category: "tap",
      name: "Külső tápadapter (24V / 12V / 5V DC)",
      meta: "F893-240050E · DC V⎓ állás",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="10" height="12" rx="2"/><path d="M7 6V3M11 6V3M14 12h4l2 2v4"/></svg>`,
      desc: "A 230V AC hálózatból állítja elő a biztonságos 24V DC törpefeszültséget. Ha a belső kondenzátorai kiszáradnak, üresen még néha jó, de terhelés alatt összeroskad.",
      good: "Üresen és bedugva is stabil 23,5–24,8 V DC (helyes polaritással).",
      bad: "0 V, ugráló feszültség, vagy bedugáskor 1–5 V-ra zuhan (miközben a panel nem zárlatos).",
      fix: "Ne bontsd szét a hegesztett házat! Cseréld új 24V / min. 0,5–1A, 5,5×2,1 mm középpont-pozitív adapterre."
    },
    {
      id: "jack",
      category: "tap",
      name: "DC tápcsatlakozó (J1 Barrel Jack / USB)",
      meta: "Mechanikai bemenet · DC V⎓ / Sípoló",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="12" height="10" rx="2"/><circle cx="9" cy="12" r="2"/><path d="M15 10h6M15 14h6"/></svg>`,
      desc: "A ki-be dugdosástól itt keletkezik a legtöbb mechanikai feszültség. A forrasztóón körkörösen megrepedhet a láb körül (úgynevezett hideg forrasztás).",
      good: "Dugó belső érintkezője és NYÁK + lába között < 0,5 Ω (sípol), 24V átjut.",
      bad: "Dugón van 24V, de a NYÁK lábán 0V; vagy kábelmozgatásra ugrál.",
      fix: "Friss gyantás ónnal forraszd újra mindegyik lábát (330–350 °C), törött belső rugónál cseréld ki az aljzatot."
    },
    {
      id: "fuse",
      category: "vedelem",
      name: "SMD biztosíték (F1 / 0Ω ellenállás)",
      meta: "Soros bemeneti védelem · Sípoló / Ω (TÁP KI!)",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4M18 12h4"/><rect x="6" y="8" width="12" height="8" rx="1.5"/><path d="M9 12c1-2 2-2 3 0s2 2 3 0"/></svg>`,
      desc: "Apró téglalap alkatrész közvetlenül a tápbemenet után (gyakran „F1”, „1.5A” vagy „000” felirattal). Zárlat vagy bekapcsolási áramlökés esetén kiég, védve a panelt.",
      good: "Két lába között 0,1–0,5 Ω és folyamatosan sípol; mindkét oldalán 24V.",
      bad: "Két lába között OL (szakadás, nem sípol); egyik oldalon 24V, másikon 0V.",
      fix: "Csere ELŐTT mérj zárlatot a mögötte lévő 24V sínen! Ha nincs zárlat, forrassz be azonos (1–1,5A) SMD biztosítékot."
    },
    {
      id: "diode",
      category: "vedelem",
      name: "Védődióda / Schottky & TVS dióda (D1)",
      meta: "Polaritás- és túlfeszültség-védelem · Dióda →|- (TÁP KI!)",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h5M16 12h5"/><polygon points="8 7 16 12 8 17 8 7"/><line x1="16" y1="7" x2="16" y2="17"/></svg>`,
      desc: "Fekete SMD alkatrész egyik oldalán világos katód-csíkkal (pl. SS34). Sorosan a fordított polaritás ellen, párhuzamosan (TVS) a túlfeszültség ellen véd.",
      good: "Nyitóirányban 0,25–0,65 V (Schottky ~0,45V), fordítva OL.",
      bad: "Mindkét irányban 0,00 V és sípol (zárlatos!), vagy mindkét irányban OL (szakadt).",
      fix: "Forraszd le és cseréld azonos típusra — a katód-csík irányát pontosan úgy állítsd be, mint az eredeti volt!"
    },
    {
      id: "reg",
      category: "tap",
      name: "24V → 5V feszültségstabilizátor (U1)",
      meta: "78M05 / AMS1117 / Buck IC · DC V⎓ és Ω",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="10" rx="2"/><path d="M9 16v5M12 16v5M15 16v5M9 6V3h6v3"/></svg>`,
      desc: "A 24V fő sínből állítja elő a mikrokontroller, a LED és az IR vevő számára szükséges tiszta 5,0V (vagy 3,3V) feszültséget.",
      good: "Bemeneten ~24V, kimeneten stabil 5,0V (±0,2V); kimenet↔GND nem zárlatos (> 500 Ω).",
      bad: "Bemeneten 24V megvan, de kimeneten 0V (vagy 24V átjut a kimenetre → halálos az MCU-nak!).",
      fix: "Olvasd le a típuskódját, cseréld azonosra — vagy ha nagy hely van, egy kis 24V→5V mini buck modullal is kiváltható."
    },
    {
      id: "switch",
      category: "vezerles",
      name: "Taktilis nyomógomb (SW1)",
      meta: "Bekapcsoló gomb · Sípoló (TÁP KI!) vagy DC V⎓",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M2 8h3M2 16h3M19 8h3M19 16h3"/></svg>`,
      desc: "Apró kattanós mikrokapcsoló, amely lenyomáskor az 5V-os pull-up jelet GND-re húzza. A SaltDome-ban a sópára miatt ez az egyik leggyakoribb meghibásodás.",
      good: "Felengedve OL (5V), lenyomva < 1 Ω sípol (0V).",
      bad: "Lenyomva is > 100 Ω / OL marad, vagy épp beragadva állandóan 0 Ω.",
      fix: "Teszteld csipesszel rövidre zárva! IPA-s átmosás átmenetileg segíthet, a tartós megoldás új 6×6 mm-es gomb beforrasztása."
    },
    {
      id: "mosfet",
      category: "meghajto",
      name: "Ultrahang-meghajtó MOSFET / Tranzisztor (Q1)",
      meta: "2,4 MHz teljesítményfokozat · Ω / Dióda (TÁP KI!)",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="11" rx="1.5"/><circle cx="12" cy="8" r="1.5"/><path d="M8 15v6M12 15v6M16 15v6"/></svg>`,
      desc: "Nagyfrekvenciás (2,4 MHz) kapcsolóelem a réz tekercs (L1) és a piezo tárcsa mellett. Túlmelegedéskor vagy szárazon futáskor Drain–Source irányban rövidzárba ég.",
      good: "Drain és Source (GND) között > 10 kΩ (dióda állásban fordítva ~0,5V testdióda).",
      bad: "Mindhárom láb között < 5 Ω rövidzár! Ez lehúzza a 24V sínt és letiltja az adaptert.",
      fix: "Forraszd ki, ellenőrizd hogy eltűnt-e a 24V zárlat, majd pótold azonos típusú tranzisztorral/MOSFET-tel."
    },
    {
      id: "corrosion",
      category: "vedelem",
      name: "Sókorrózió és nedvesség a NYÁK-on",
      meta: "SaltDome specifikus · Vizuális + IPA + Sípoló",
      svg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M9 14l2 2 4-4"/></svg>`,
      desc: "A kősó nedvességgel keveredve elektrolitként viselkedik: áram alatt napok alatt elmarja a vékony rézfóliákat, és fehér/zöld kristályos zárlatot képez az IC lábai közt.",
      good: "Tiszta, fényes forrasztási pontok, folytonos pályák (0,1–0,3 Ω).",
      bad: "Fehér kristályos gyűrűk, matt szürke/zöld lábak, szakadt pályák (OL).",
      fix: "99%-os izopropil-alkohol (IPA) + puha fogkefe + teljes szárítás. Szakadt pályát vékony rézdróttal hidalj át!"
    }
  ];

  // ---------------------------------------------------------------------------
  // Renderelés
  // ---------------------------------------------------------------------------
  let activeMatrixId = "saltdome";
  let activeCompFilter = "all";

  function renderMethodSteps() {
    const grid = document.getElementById("method-steps-grid");
    if (!grid) return;
    grid.innerHTML = METHOD_STEPS.map(
      (s) => `
      <article class="method-step-card">
        <span class="method-num">LÉPÉS ${s.num}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <div class="method-mode-pill">${s.mode}</div>
      </article>
    `
    ).join("");
  }

  function renderDeviceMatrix() {
    const tabsEl = document.getElementById("matrix-tabs");
    const bodyEl = document.getElementById("matrix-body");
    if (!tabsEl || !bodyEl) return;

    tabsEl.innerHTML = DEVICE_MATRIX.map(
      (d) => `
      <button type="button" role="tab" aria-selected="${d.id === activeMatrixId}" class="matrix-tab-btn ${d.id === activeMatrixId ? "active" : ""} ${d.danger ? "danger-tab" : ""}" data-matrix="${d.id}">
        ${d.label}
      </button>
    `
    ).join("");

    tabsEl.querySelectorAll(".matrix-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMatrixId = btn.getAttribute("data-matrix");
        renderDeviceMatrix();
      });
    });

    const cur = DEVICE_MATRIX.find((d) => d.id === activeMatrixId) || DEVICE_MATRIX[0];
    bodyEl.innerHTML = `
      <div class="matrix-detail-grid">
        <div class="matrix-col">
          <h4>Jellemző feszültségsínek</h4>
          <ul>${cur.rails.map((x) => `<li>${x}</li>`).join("")}</ul>
        </div>
        <div class="matrix-col">
          <h4>Leggyakoribb hibák</h4>
          <ul>${cur.faults.map((x) => `<li>${x}</li>`).join("")}</ul>
        </div>
        <div class="matrix-col">
          <h4>Műhely-tippek &amp; biztonság</h4>
          <ul>${cur.tips.map((x) => `<li>${x}</li>`).join("")}</ul>
        </div>
      </div>
    `;
  }

  function renderComponents() {
    const filtersEl = document.getElementById("comp-filters");
    const gridEl = document.getElementById("comp-grid");
    if (!filtersEl || !gridEl) return;

    const filterDefs = [
      { id: "all", label: "Összes (8)" },
      { id: "tap", label: "Tápellátás" },
      { id: "vedelem", label: "Védelem & sókorrózió" },
      { id: "vezerles", label: "Vezérlés" },
      { id: "meghajto", label: "Meghajtó fokozat" }
    ];

    filtersEl.innerHTML = filterDefs
      .map(
        (f) => `
        <button type="button" class="comp-filter-btn ${f.id === activeCompFilter ? "active" : ""}" data-filter="${f.id}">
          ${f.label}
        </button>
      `
      )
      .join("");

    filtersEl.querySelectorAll(".comp-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCompFilter = btn.getAttribute("data-filter");
        renderComponents();
      });
    });

    const visible = activeCompFilter === "all"
      ? COMPONENTS
      : COMPONENTS.filter((c) => c.category === activeCompFilter);

    gridEl.innerHTML = visible
      .map(
        (c) => `
        <article class="comp-card">
          <div class="comp-card-head">
            <div class="comp-svg-badge" aria-hidden="true">${c.svg}</div>
            <div>
              <h3>${c.name}</h3>
              <span class="comp-card-meta">${c.meta}</span>
            </div>
          </div>
          <p class="comp-desc">${c.desc}</p>
          <div class="comp-measure-grid">
            <div class="measure-pill good">
              <strong>Jó mérés</strong>
              ${c.good}
            </div>
            <div class="measure-pill bad">
              <strong>Hibás mérés</strong>
              ${c.bad}
            </div>
          </div>
          <p class="comp-fix"><strong>Javítás:</strong> ${c.fix}</p>
        </article>
      `
      )
      .join("");
  }

  function initReference() {
    renderMethodSteps();
    renderDeviceMatrix();
    renderComponents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReference);
  } else {
    initReference();
  }
})();
