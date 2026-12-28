// =============================================================================
// DC Hibakereső Műhely – Virtuális 2-mérőcsúcsos Multiméter & SaltDome NYÁK
// =============================================================================

(function () {
  const STORAGE_KEY = "dc_repair_solved_cases_v1";

  // ---------------------------------------------------------------------------
  // Mérőpontok definíciója (SVG koordináták viewBox 0 0 820 490)
  // ---------------------------------------------------------------------------
  const TEST_POINTS = {
    TP_ADP: {
      id: "TP_ADP",
      short: "TP1",
      label: "TP1 · Adapter +24V dugó",
      x: 152,
      y: 162,
      zone: "adapter"
    },
    TP_GND: {
      id: "TP_GND",
      short: "GND",
      label: "GND · Bal oldali test (0V)",
      x: 196,
      y: 396,
      zone: "gnd"
    },
    TP_J1: {
      id: "TP_J1",
      short: "TP2",
      label: "TP2 · DC aljzat (J1) + láb",
      x: 248,
      y: 162,
      zone: "input"
    },
    TP_F1: {
      id: "TP_F1",
      short: "TP3",
      label: "TP3 · Biztosíték (F1) után",
      x: 368,
      y: 162,
      zone: "input"
    },
    TP_24V: {
      id: "TP_24V",
      short: "TP4",
      label: "TP4 · 24V fő sín (D1 után)",
      x: 492,
      y: 162,
      zone: "rail24"
    },
    TP_5V: {
      id: "TP_5V",
      short: "TP5",
      label: "TP5 · 5V stabilizátor (U1 ki)",
      x: 618,
      y: 132,
      zone: "rail5"
    },
    TP_SW1: {
      id: "TP_SW1",
      short: "TP6",
      label: "TP6 · Bekapcsoló gomb (SW1)",
      x: 726,
      y: 224,
      zone: "logic"
    },
    TP_Q1: {
      id: "TP_Q1",
      short: "TP7",
      label: "TP7 · MOSFET Drain (Q1 / Piezo)",
      x: 564,
      y: 336,
      zone: "driver"
    },
    TP_GND2: {
      id: "TP_GND2",
      short: "GND2",
      label: "GND2 · Jobb oldali test (0V)",
      x: 726,
      y: 396,
      zone: "gnd"
    }
  };

  // Diagnózis válaszlehetőségek (mind a 6 hibaeset közös listája)
  const DIAGNOSIS_CHOICES = [
    { id: "dead_adapter", label: "Hibás külső 24V tápadapter (nem ad ki feszültséget)" },
    { id: "broken_jack", label: "Kitört / hideg forrasztású DC tápcsatlakozó (J1)" },
    { id: "blown_fuse", label: "Kiégett bemeneti SMD biztosíték (F1)" },
    { id: "corroded_switch", label: "Sókorróziótól oxidálódott bekapcsoló gomb (SW1)" },
    { id: "dead_regulator", label: "Meghibásodott 24V → 5V feszültségstabilizátor (U1)" },
    { id: "shorted_mosfet", label: "Zárlatos ultrahang-meghajtó MOSFET (Q1) lehúzza a 24V sínt" }
  ];

  // ---------------------------------------------------------------------------
  // 7 forgatókönyv: 1 referencia + 6 gyakorló eset
  // ---------------------------------------------------------------------------
  const SCENARIOS = [
    {
      id: "healthy",
      isChallenge: false,
      tabLabel: "0. Referencia (Jó gép)",
      title: "Hibátlan SaltDome 24V – Tanuló mód",
      brief: "Ismerkedj meg a jó értékekkel! Kövesd végig a 24V útját az adaptertől (TP1) a biztosítékon (TP3), diódán (TP4) és az 5V stabilizátoron (TP5) át a gombig (TP6). Próbáld megnyomni az SW1 gombot is!",
      visualCue: "A NYÁK tiszta, ép forrasztásokkal, nincsenek égésnyomok vagy sókiválások. Így néz ki egy hibátlan készülék referenciaként.",
      visualHighlight: null
    },
    {
      id: "dead_adapter",
      isChallenge: true,
      tabLabel: "Eset #1",
      title: "1. eset · Teljes csend a konnektorból",
      brief: "Tünet: A SaltDome egyáltalán nem kapcsol be, sem LED, sem hang, sem pára. A tulajdonos szerint tegnap este még működött.",
      visualCue: "Nagyítóval nézve a teljes NYÁK makulátlan: sem sólerakódás, sem égés, sem repedt forrasztás nem látható. Kezdd mindig a tápforrás bemeneténél!",
      visualHighlight: "adapter",
      hints: [
        "Mindig az 1. lépéssel kezdj: DC V állásban, bedugott táppal mérd meg az adapter dugóját (TP1 ↔ GND)!",
        "Ha már TP1-en is 0,00 V-ot mérsz, ellenőrizd árammentesen (Táp KIHÚZVA, Ω/Sípoló), hogy nincs-e zárlat a 24V sínen (TP4 ↔ GND). Ha nincs zárlat (14 kΩ felett), maga az adapter adta meg magát."
      ],
      explanation: "A külső 24V tápadapter már a TP1 ponton 0,00 V-ot ad, miközben a NYÁK 24V-os sínén (TP4 ↔ GND) nincs zárlat (~14,2 kΩ). A hiba 100%-ban az adapterben van — csere új 24V / min. 0,5–1A középpont-pozitív tápegységre."
    },
    {
      id: "broken_jack",
      isChallenge: true,
      tabLabel: "Eset #2",
      title: "2. eset · Mozgatásra még néha felvillant…",
      brief: "Tünet: Korábban a tápkábel mozgatására még beindult, mára teljesen halott. A LED nem világít.",
      visualCue: "Nagyítóval a J1 DC tápcsatlakozó hátoldali forrasztása körül körkörös hajszálrepedés látható (klasszikus mechanikai törés / hideg forrasztás).",
      visualHighlight: "J1",
      hints: [
        "Mérd meg DC V állásban előbb a TP1 (adapter dugó), majd rögtön utána a TP2 (DC aljzat NYÁK-láb) feszültségét GND-hez képest!",
        "Árammentesen tedd a piros csúcsot TP1-re, a fekete COM-ot TP2-re, és válts Sípoló (folytonosság) módba!"
      ],
      explanation: "TP1-en ott van a 24,12 V, de rögtön a DC aljzat után (TP2) már 0,00 V! Árammentesen TP1 és TP2 között szakadás (OL) van. Forrasztópákával és friss ónnal újra kell forrasztani a J1 lábait (vagy cserélni az aljzatot)."
    },
    {
      id: "blown_fuse",
      isChallenge: true,
      tabLabel: "Eset #3",
      title: "3. eset · Kis szikra bedugáskor",
      brief: "Tünet: Az adapter előbb a konnektorban volt, utána dugták be a SaltDome aljába — apró szikra után teljesen elnémult.",
      visualCue: "Nagyítóval az F1 jelű SMD biztosíték tetején halvány barnás elszíneződés látszik — pont a bemeneti védelemnél.",
      visualHighlight: "F1",
      hints: [
        "Kövesd végig DC V-ben a feszültséget: TP1 → TP2 → TP3! Hol tűnik el a 24 V?",
        "Húzd ki a tápot, tedd a pirosat TP2-re, a feketét (COM) TP3-ra, és mérd ki Sípoló módban az F1 biztosíték két lábát!"
      ],
      explanation: "TP2-n megvan a 24,10 V, de az F1 biztosíték túloldalán (TP3) már 0,00 V. Árammentesen az F1 két lába (TP2 ↔ TP3) között OL (szakadás) mérhető, miközben a 24V sín nem zárlatos (~14,2 kΩ). Egy 1A–1,5A-es SMD biztosíték cseréjével a gép megmenthető!"
    },
    {
      id: "corroded_switch",
      isChallenge: true,
      tabLabel: "Eset #4",
      title: "4. eset · Táp van, de a gombra nem ébred",
      brief: "Tünet: A SaltDome gombnyomásra egyáltalán nem reagál, sem LED, sem pára. A tartály környékén korábban néha kifolyt a sós víz.",
      visualCue: "Nagyítóval az SW1 nyomógomb környékén fehér, kristályos sókiválás és zöldes-szürke oxidáció látszik a lábakon!",
      visualHighlight: "SW1",
      hints: [
        "Ellenőrizd először a 24V (TP4) és az 5V (TP5) síneket DC V-ben! Mindkettő megvan?",
        "Mérd a TP6 (SW1 gomb) pontot GND-hez képest DC V-ben, miközben lenyomva tartod az „SW1 gomb” kapcsolót jobboldalt! Leesik 0V-ra, vagy 5V-on marad? (Vagy árammentesen sípolj rá TP6 ↔ GND2 között lenyomva!)"
      ],
      explanation: "A teljes tápellátás tökéletes (24V és 5V is stabil), de az SW1 nyomógomb a sókorrózió miatt nem zár: lenyomva is ~5V marad TP6-on (árammentesen ~420 kΩ). 99%-os izopropil-alkoholos (IPA) + fogkefés tisztítással vagy egy új 6×6 mm-es taktilis nyomógomb beforrasztásával azonnal javítható."
    },
    {
      id: "dead_regulator",
      isChallenge: true,
      tabLabel: "Eset #5",
      title: "5. eset · A 24V megérkezik, az agy mégis sötét",
      brief: "Tünet: Sem a gombra, sem a távirányítóra nem reagál, se LED, se csipogás. Külső sérülés vagy vízfolt nincs rajta.",
      visualCue: "Nagyítóval semmilyen látható külső sérülés, sókiválás vagy égésnyom nem látható — tiszta méréssel kell behatárolni!",
      visualHighlight: "U1",
      hints: [
        "Kövesd a tápláncot DC V állásban: TP1 → TP2 → TP3 → TP4 (24V sín) → TP5 (5V sín)! Melyik alkatrész előtt jó még a feszültség, és melyik után esik le?",
        "TP4-en megvan a ~23,6 V (U1 bemenet), de TP5-ön (U1 kimenet) csak ~0,11 V mérhető — miközben az 5V sín árammentesen nem zárlatos (4,8 kΩ)."
      ],
      explanation: "A 24V fő sín (TP4) teljesen rendben van, de a 24V → 5V feszültségstabilizátor (U1) kimenetén (TP5) mindössze 0,11 V jelenik meg, így a mikrokontroller (IC1) nem tud elindulni. Az U1 stabilizátor (pl. 78M05 / XL1509 / AMS1117 fokozat) cseréje megoldja a hibát."
    },
    {
      id: "shorted_mosfet",
      isChallenge: true,
      tabLabel: "Eset #6",
      title: "6. eset · A megtévesztő „döglött táp” csapda",
      brief: "Tünet: Teljesen sötét, nem kapcsol be. Ha nagyon figyelsz, bedugáskor az adapter halkan kattan / pulzál.",
      visualCue: "Nagyítóval a Q1 teljesítmény-MOSFET körül enyhe sárgás hőnyom látszik a NYÁK lakkrétegén, a piezo csatlakozásánál enyhe vízkőnyom.",
      visualHighlight: "Q1",
      hints: [
        "Vigyázat, csapda! Bedugva TP1-en is csak ~0,85 V-ot mérsz, mert a tápadapter túláram-védelme letilt egy belső zárlat miatt!",
        "HÚZD KI A TÁPOT, válts Sípoló (folytonosság) vagy Ω módra, és mérd meg a 24V sín (TP4 ↔ GND) valamint a MOSFET Drain (TP7 ↔ GND2) ellenállását! Hol a legkisebb (0,6 Ω)?"
      ],
      explanation: "Klasszikus profi csapda: a zárlatos Q1 ultrahang-meghajtó MOSFET (Drain–Source között 0,6 Ω!) az L1 tekercsen át rövidre zárja a 24V sínt (~2,4 Ω GND-hez). Bedugva az adapter túláram-védelme letilt, ezért látsz 0,85 V-ot! A Q1 kiforrasztásával a 24V és 5V azonnal visszatér, új MOSFET beforrasztásával a gép újra működik."
    }
  ];

  // ---------------------------------------------------------------------------
  // Állapot
  // ---------------------------------------------------------------------------
  const state = {
    scenarioId: "healthy",
    repaired: false,
    mode: "vdc",          // vdc | cont | ohm | diode
    powerOn: true,
    sw1Pressed: false,
    redProbe: "TP_ADP",
    blackProbe: "TP_GND",
    activeProbe: "red",   // red | black
    magnifierOn: false,
    soundOn: true,
    hintIndex: 0,
    solvedCases: loadSolvedCases()
  };

  function loadSolvedCases() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? new Set(parsed) : new Set();
    } catch {
      return new Set();
    }
  }

  function saveSolvedCases() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.solvedCases]));
    } catch {
      // ignore storage errors
    }
  }

  // ---------------------------------------------------------------------------
  // Web Audio – valósághű multiméter folytonosság-sípoló (2,7 kHz)
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let lastBeepAt = 0;

  function playContinuityBeep() {
    if (!state.soundOn) return;
    const nowMs = Date.now();
    if (nowMs - lastBeepAt < 180) return;
    lastBeepAt = nowMs;

    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(2680, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.17);
    } catch {
      // Audio blocked or unsupported
    }
  }

  // ---------------------------------------------------------------------------
  // Fizikai áramköri modell (Feszültségek, Ellenállás-gráf, Dióda-irány)
  // ---------------------------------------------------------------------------
  function getEffectiveFault() {
    return state.repaired ? "healthy" : state.scenarioId;
  }

  function getNodeVoltages() {
    const fault = getEffectiveFault();
    if (!state.powerOn) {
      return {
        TP_ADP: 0, TP_GND: 0, TP_GND2: 0, TP_J1: 0,
        TP_F1: 0, TP_24V: 0, TP_5V: 0, TP_SW1: 0, TP_Q1: 0
      };
    }

    switch (fault) {
      case "healthy":
        return {
          TP_ADP: 24.10,
          TP_GND: 0.00,
          TP_GND2: 0.00,
          TP_J1: 24.10,
          TP_F1: 24.08,
          TP_24V: 23.62,
          TP_5V: 5.01,
          TP_SW1: state.sw1Pressed ? 0.02 : 5.00,
          TP_Q1: state.sw1Pressed ? 12.40 : 23.58
        };
      case "dead_adapter":
        return {
          TP_ADP: 0.00, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 0.00,
          TP_F1: 0.00, TP_24V: 0.00, TP_5V: 0.00, TP_SW1: 0.00, TP_Q1: 0.00
        };
      case "broken_jack":
        return {
          TP_ADP: 24.12, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 0.00,
          TP_F1: 0.00, TP_24V: 0.00, TP_5V: 0.00, TP_SW1: 0.00, TP_Q1: 0.00
        };
      case "blown_fuse":
        return {
          TP_ADP: 24.10, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 24.10,
          TP_F1: 0.00, TP_24V: 0.00, TP_5V: 0.00, TP_SW1: 0.00, TP_Q1: 0.00
        };
      case "corroded_switch":
        return {
          TP_ADP: 24.10, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 24.10,
          TP_F1: 24.08, TP_24V: 23.62, TP_5V: 5.01,
          TP_SW1: state.sw1Pressed ? 4.98 : 5.00,
          TP_Q1: 23.58
        };
      case "dead_regulator":
        return {
          TP_ADP: 24.10, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 24.10,
          TP_F1: 24.08, TP_24V: 23.62, TP_5V: 0.11, TP_SW1: 0.11, TP_Q1: 23.58
        };
      case "shorted_mosfet":
        // Adapter OCP hiccup / current limit clamp
        return {
          TP_ADP: 0.85, TP_GND: 0.00, TP_GND2: 0.00, TP_J1: 0.84,
          TP_F1: 0.81, TP_24V: 0.38, TP_5V: 0.00, TP_SW1: 0.00, TP_Q1: 0.10
        };
      default:
        return {
          TP_ADP: 0, TP_GND: 0, TP_GND2: 0, TP_J1: 0,
          TP_F1: 0, TP_24V: 0, TP_5V: 0, TP_SW1: 0, TP_Q1: 0
        };
    }
  }

  // Irányított ellenállás-gráf (árammentes mérésekhez; Dijkstra legrövidebb ellenállás-út)
  function computeResistance(fromId, toId) {
    if (fromId === toId) return 0.1;

    const fault = getEffectiveFault();
    const edges = [];
    const addBi = (a, b, r) => {
      edges.push([a, b, r]);
      edges.push([b, a, r]);
    };
    const addDir = (a, b, r) => {
      edges.push([a, b, r]);
    };

    // Közös GND hálózat
    addBi("TP_GND", "TP_GND2", 0.1);

    // DC jack (J1): adapter dugó <-> NYÁK bemenet
    if (fault !== "broken_jack") {
      addBi("TP_ADP", "TP_J1", 0.2);
    }

    // Bemeneti biztosíték (F1)
    if (fault !== "blown_fuse") {
      addBi("TP_J1", "TP_F1", 0.3);
    }

    // Védődióda (D1): TP_F1 (Anód) -> TP_24V (Katód)
    // Ohm állásban nyitóirányban ~18.5 kOhm (kis tesztáramnál), záróirányban OL
    addDir("TP_F1", "TP_24V", 18500);

    // 24V fő sín nyugalmi terhelés GND felé
    addBi("TP_24V", "TP_GND", 14200);

    // L1 réztekercs: 24V sín <-> MOSFET Drain (TP_Q1)
    addBi("TP_24V", "TP_Q1", 1.8);

    // Q1 MOSFET Drain <-> GND
    if (fault === "shorted_mosfet") {
      addBi("TP_Q1", "TP_GND2", 0.6);
    } else {
      addBi("TP_Q1", "TP_GND2", 180000);
    }

    // U1 24V -> 5V stabilizátor belső ellenállásai árammentesen
    addBi("TP_5V", "TP_GND", 4800);
    addBi("TP_24V", "TP_5V", 68000);

    // R1 pull-up ellenállás: 5V <-> SW1
    addBi("TP_5V", "TP_SW1", 10000);

    // SW1 nyomógomb: TP_SW1 <-> GND2
    if (state.sw1Pressed) {
      if (fault === "corroded_switch") {
        addBi("TP_SW1", "TP_GND2", 420000);
      } else {
        addBi("TP_SW1", "TP_GND2", 0.4);
      }
    }

    // Dijkstra fromId -> toId
    const dist = {};
    Object.keys(TEST_POINTS).forEach((k) => { dist[k] = Infinity; });
    dist[fromId] = 0;
    const visited = new Set();

    while (true) {
      let u = null;
      let best = Infinity;
      for (const k of Object.keys(dist)) {
        if (!visited.has(k) && dist[k] < best) {
          best = dist[k];
          u = k;
        }
      }
      if (!u || u === toId) break;
      visited.add(u);
      for (const [a, b, r] of edges) {
        if (a === u && !visited.has(b)) {
          const alt = dist[u] + r;
          if (alt < dist[b]) dist[b] = alt;
        }
      }
    }

    return dist[toId];
  }

  function computeMeasurement() {
    const red = state.redProbe;
    const blk = state.blackProbe;
    const mode = state.mode;

    // Biztonsági ellenőrzés: áram alatt tilos Ω / sípoló / dióda!
    if (state.powerOn && mode !== "vdc") {
      return {
        warning: true,
        valueText: "ERR",
        unit: "PWR!",
        beep: false,
        explain: "Áram alatt lévő áramkörön ne mérj ellenállást, folytonosságot vagy diódát! A 24V-os feszültség megzavarja a műszer mérőáramát. Kattints fent a „Táp: BEDUGVA → KIHÚZVA” gombra, és mérd meg újra!"
      };
    }

    if (mode === "vdc") {
      const v = getNodeVoltages();
      const diff = (v[red] || 0) - (v[blk] || 0);
      const formatted = Math.abs(diff) < 0.005 ? "0.00" : diff.toFixed(2);
      return {
        warning: false,
        valueText: formatted,
        unit: "V",
        beep: false,
        explain: buildVoltageExplanation(red, blk, diff)
      };
    }

    const r = computeResistance(red, blk);

    if (mode === "diode") {
      if (red === blk || r < 5) {
        return {
          warning: false,
          valueText: "0.00",
          unit: "V",
          beep: true,
          explain: `Közvetlen vezető kapcsolat (${r.toFixed(1)} Ω) a ${TEST_POINTS[red].short} és ${TEST_POINTS[blk].short} között — dióda állásban ez 0,00 V-ot (rövidzárat / közvetlen átkötést) jelent.`
        };
      }
      // Közvetlen D1 dióda mérés: Anód (TP_F1) -> Katód (TP_24V)
      if (red === "TP_F1" && blk === "TP_24V") {
        return {
          warning: false,
          valueText: "0.46",
          unit: "V",
          beep: false,
          explain: "Tökéletes nyitóirányú Schottky védődióda (D1) nyitófeszültség (~0,46 V)! Ha megcseréled a piros és fekete csúcsot, záróirányban OL-t kell mutatnia."
        };
      }
      if (red === "TP_24V" && blk === "TP_F1") {
        return {
          warning: false,
          valueText: "OL",
          unit: "V",
          beep: false,
          explain: "D1 záróirányban nem vezet (OL) — ez a normális működés! Egy jó dióda csak egy irányban engedi át az áramot."
        };
      }
      // Félvezető átmenet / általános belső út
      if (r < 50000) {
        return {
          warning: false,
          valueText: "1.42",
          unit: "V",
          beep: false,
          explain: `A ${TEST_POINTS[red].short} és ${TEST_POINTS[blk].short} között nem közvetlen dióda, hanem belső áramköri ellenállás (~${formatOhms(r).val} ${formatOhms(r).unit}) mérhető.`
        };
      }
      return {
        warning: false,
        valueText: "OL",
        unit: "V",
        beep: false,
        explain: `Nincs nyitóirányú félvezető-átmenet ${TEST_POINTS[red].short} és ${TEST_POINTS[blk].short} között (szakadás / záróirány: OL).`
      };
    }

    if (mode === "cont") {
      if (r < 35) {
        return {
          warning: false,
          valueText: r.toFixed(1),
          unit: "Ω",
          beep: true,
          explain: buildResistanceExplanation(red, blk, r, true)
        };
      }
      return {
        warning: false,
        valueText: "OL",
        unit: "",
        beep: false,
        explain: buildResistanceExplanation(red, blk, r, false)
      };
    }

    // mode === "ohm"
    if (!Number.isFinite(r) || r > 2000000) {
      return {
        warning: false,
        valueText: "OL",
        unit: "Ω",
        beep: false,
        explain: buildResistanceExplanation(red, blk, Infinity, false)
      };
    }
    const fmt = formatOhms(r);
    return {
      warning: false,
      valueText: fmt.val,
      unit: fmt.unit,
      beep: false,
      explain: buildResistanceExplanation(red, blk, r, r < 35)
    };
  }

  function formatOhms(r) {
    if (r >= 1000000) return { val: (r / 1000000).toFixed(2), unit: "MΩ" };
    if (r >= 1000) return { val: (r / 1000).toFixed(1), unit: "kΩ" };
    return { val: r.toFixed(1), unit: "Ω" };
  }

  function buildVoltageExplanation(red, blk, diff) {
    if (!state.powerOn) {
      return "A tápegység ki van húzva (PWR OFF), így minden csomópont 0,00 V. Feszültségméréshez kapcsold be a tápot (Táp: BEDUGVA)!";
    }
    if (red === blk) {
      return "Mindkét mérőcsúcs ugyanazon a ponton van, ezért a potenciálkülönbség 0,00 V.";
    }
    if (diff < -0.5) {
      return `Negatív előjel (${diff.toFixed(2)} V): a piros és fekete csúcs fel van cserélve a polaritáshoz képest — ez teljesen biztonságos digitális multiméterrel, egyszerűen csak a fekete (COM) van magasabb potenciálon.`;
    }
    const isGndRef = blk === "TP_GND" || blk === "TP_GND2";
    const isLearning = getEffectiveFault() === "healthy";

    if (!isGndRef) {
      return `Két aktív pont (${TEST_POINTS[red].short} ↔ ${TEST_POINTS[blk].short}) közti feszültségesést mérsz: ${diff.toFixed(2)} V. Általános sín-ellenőrzéshez érdemes a fekete COM csúcsot GND-re tenni („COM → GND”).`;
    }

    if (isLearning) {
      const notes = {
        TP_ADP: "Adapter kimenet (TP1): ~24,1 V DC — a külső F893-240050E tápegység egészséges.",
        TP_J1: "DC aljzat forrasztása (TP2): ~24,1 V — a csatlakozó jól érintkezik a NYÁK-kal.",
        TP_F1: "Biztosíték kimenet (TP3): ~24,08 V — az F1 SMD biztosíték sértetlenül átengedi a tápot.",
        TP_24V: "24V fő sín (TP4): ~23,62 V — a D1 Schottky védődiódán kb. 0,46 V esik, ez teljesen normális.",
        TP_5V: "5V logikai sín (TP5): stabil 5,01 V — az U1 feszültségstabilizátor megfelelően táplálja a mikrokontrollert.",
        TP_SW1: state.sw1Pressed
          ? "SW1 gomb lenyomva (TP6): 0,02 V! A gomb zárt GND felé, a mikrokontroller érzékeli a bekapcsolást."
          : "SW1 gomb felengedve (TP6): 5,00 V (pull-up). Tartsd lenyomva jobboldalt az „SW1 gomb” kapcsolót — jónál 0 V közelébe kell esnie!",
        TP_Q1: state.sw1Pressed
          ? "MOSFET Drain (TP7): ~12,4 V átlagfeszültség — a 2,4 MHz-es ultrahang-oszcillátor aktívan hajtja a piezo tárcsát!"
          : "MOSFET Drain (TP7) készenlétben: ~23,58 V (a réz L1 tekercsen át a 24V sín húzza fel, amíg a Q1 zárva van)."
      };
      return notes[red] || `${TEST_POINTS[red].label} feszültsége GND-hez képest: ${diff.toFixed(2)} V.`;
    }

    // Gyakorló módban tényszerű, nem spoileres visszajelzés
    if (Math.abs(diff) < 0.05) {
      return `${TEST_POINTS[red].label} jelenleg 0,00 V GND-hez képest. Hasonlítsd össze az előtte lévő csomóponttal — pontosan ott lesz a megszakadás vagy tápkimaradás!`;
    }
    if (diff > 0.1 && diff < 2.0) {
      return `Feltűnően alacsony feszültség (${diff.toFixed(2)} V) a ${TEST_POINTS[red].short} ponton! Ez utalhat hibás stabilizátorra, vagy arra, hogy egy zárlat miatt a táp védelme letilt. Ellenőrizd árammentesen (Ω / Sípoló) a sínek GND felé mért ellenállását!`;
    }
    return `${TEST_POINTS[red].label}: ${diff.toFixed(2)} V GND-hez képest. Jegyezd fel ezt a mért értéket, és haladj tovább a tápláncon!`;
  }

  function buildResistanceExplanation(red, blk, r, isShort) {
    const pair = new Set([red, blk]);
    const isGnd = red === "TP_GND" || red === "TP_GND2" || blk === "TP_GND" || blk === "TP_GND2";

    if (red === blk) {
      return "A két mérőcsúcs összeér ugyanazon a ponton (~0,1 Ω, sípol). Így ellenőrizheted a valódi multimétereden is, hogy jók-e a mérőzsinórok!";
    }
    if (pair.has("TP_GND") && pair.has("TP_GND2")) {
      return "Mindkét pont a közös testfólián (GND) van — 0,1 Ω és sípolás: jó testkapcsolat.";
    }
    if (pair.has("TP_ADP") && pair.has("TP_J1")) {
      return isShort
        ? "TP1 ↔ TP2 folytonos (0,2 Ω, sípol): a DC dugó és a NYÁK forrasztási pontja között ép a kontaktus."
        : "TP1 ↔ TP2 között szakadás (OL)! A tápdugó nem ér át a NYÁK-ra — gyanús a J1 DC aljzat vagy a forrasztása.";
    }
    if (pair.has("TP_J1") && pair.has("TP_F1")) {
      return isShort
        ? "F1 biztosíték két lába (TP2 ↔ TP3) folytonos (0,3 Ω, sípol): a biztosíték ép!"
        : "F1 biztosíték két lába (TP2 ↔ TP3) között szakadás (OL)! A biztosíték kiégett.";
    }
    if (pair.has("TP_SW1") && isGnd) {
      if (!state.sw1Pressed) {
        return "SW1 felengedve szakadás (OL) GND felé — ez normális. Most kattints az „SW1 gomb” kapcsolóra (lenyomva tartás) és nézd meg, lesípol-e!";
      }
      return isShort
        ? "SW1 lenyomva zár GND felé (0,4 Ω, sípol): a nyomógomb érintkezője tökéletes!"
        : "SW1 lenyomva tartva SEM sípol (nagy ellenállás / OL)! Oxidált vagy sókorróziós a nyomógomb belső érintkezője.";
    }
    if ((pair.has("TP_24V") || pair.has("TP_Q1")) && isGnd) {
      if (isShort) {
        return `RIADÓ – ZÁRLAT (${r.toFixed(1)} Ω, sípol)! A 24V sín / Q1 MOSFET gyakorlatilag rövidre van zárva GND felé! Hasonlítsd össze TP4↔GND és TP7↔GND2 értékét: ahol kisebb az ellenállás, ott van közelebb a zárlatos alkatrész.`;
      }
      return `Nincs zárlat GND felé (${formatOhms(r).val} ${formatOhms(r).unit} — bőven kΩ tartományban). A 24V-os ág és a MOSFET árammentesen nem rövidzáras.`;
    }
    if (pair.has("TP_5V") && isGnd) {
      return `5V sín ellenállása GND felé: ${formatOhms(r).val} ${formatOhms(r).unit} — normális, nincs zárlat a mikrokontroller tápágán.`;
    }
    if (!Number.isFinite(r)) {
      return `${TEST_POINTS[red].short} és ${TEST_POINTS[blk].short} között nincs vezető út (OL / szakadás).`;
    }
    const fmt = formatOhms(r);
    return `${TEST_POINTS[red].short} ↔ ${TEST_POINTS[blk].short}: ${fmt.val} ${fmt.unit}${isShort ? " (folytonos / sípol)" : " (nincs közvetlen zárlat)"}.`;
  }

  // ---------------------------------------------------------------------------
  // SVG SaltDome NYÁK & Áramköri Munkapad renderelése
  // ---------------------------------------------------------------------------
  function renderPcbSvg() {
    const stage = document.getElementById("pcb-stage");
    if (!stage) return;

    const fault = getEffectiveFault();
    const scenario = SCENARIOS.find((s) => s.id === state.scenarioId) || SCENARIOS[0];
    const v = getNodeVoltages();
    const boardAlive = fault === "healthy" && state.powerOn && state.sw1Pressed;
    const ledStandby = (fault === "healthy" || fault === "corroded_switch") && state.powerOn;

    const hl = state.magnifierOn ? scenario.visualHighlight : null;

    // Mérőcsúcsok rajzolása
    const redPt = TEST_POINTS[state.redProbe];
    const blkPt = TEST_POINTS[state.blackProbe];

    // Ha két csúcs ugyanazon a ponton van, enyhén eltoljuk őket
    const samePt = state.redProbe === state.blackProbe;
    const redOffX = samePt ? -7 : 0;
    const blkOffX = samePt ? 7 : 0;

    const testPointMarkup = Object.values(TEST_POINTS)
      .map((tp) => {
        const isRed = state.redProbe === tp.id;
        const isBlk = state.blackProbe === tp.id;
        const ringColor = isRed && isBlk ? "#e07a52" : isRed ? "#ef4444" : isBlk ? "#18181b" : "#f3d27a";
        const ringOpacity = isRed || isBlk ? "1" : "0.65";
        return `
          <g class="tp-node" data-tp="${tp.id}" tabindex="0" role="button" aria-label="${tp.label}">
            <circle cx="${tp.x}" cy="${tp.y}" r="18" fill="transparent"></circle>
            <circle class="tp-ring" cx="${tp.x}" cy="${tp.y}" r="13" fill="none" stroke="${ringColor}" stroke-width="${isRed || isBlk ? 2.8 : 1.6}" opacity="${ringOpacity}"></circle>
            <circle cx="${tp.x}" cy="${tp.y}" r="7.5" fill="#e2b857" stroke="#2a2210" stroke-width="1.5"></circle>
            <circle cx="${tp.x}" cy="${tp.y}" r="2.6" fill="#3a2f15"></circle>
            <rect x="${tp.x - 21}" y="${tp.y - 31}" width="42" height="16" rx="4" fill="#141311" fill-opacity="0.88"></rect>
            <text x="${tp.x}" y="${tp.y - 19.5}" text-anchor="middle" fill="#f7f5f0" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">${tp.short}</text>
          </g>
        `;
      })
      .join("");

    // Vizuális nagyító hibajelek
    let visualClueOverlay = "";
    if (hl === "J1") {
      visualClueOverlay = `
        <g class="mag-clue">
          <circle cx="222" cy="162" r="24" fill="rgba(224,159,69,0.22)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M214 156 L221 163 L216 170" stroke="#fef08a" stroke-width="2" fill="none"/>
          <text x="222" y="200" text-anchor="middle" fill="#fef08a" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Repedt forrasztás!</text>
        </g>`;
    } else if (hl === "F1") {
      visualClueOverlay = `
        <g class="mag-clue">
          <circle cx="308" cy="162" r="24" fill="rgba(229,111,84,0.25)" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>
          <circle cx="308" cy="162" r="7" fill="#3b1d12" opacity="0.85"/>
          <text x="308" y="200" text-anchor="middle" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Barnás égésnyom!</text>
        </g>`;
    } else if (hl === "SW1") {
      visualClueOverlay = `
        <g class="mag-clue">
          <circle cx="726" cy="268" r="30" fill="rgba(255,255,255,0.18)" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 3"/>
          <circle cx="712" cy="258" r="5" fill="#f8fafc" opacity="0.85"/>
          <circle cx="739" cy="276" r="6" fill="#d9f99d" opacity="0.75"/>
          <circle cx="720" cy="283" r="4" fill="#f8fafc" opacity="0.9"/>
          <text x="726" y="313" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Sókiválás / oxid!</text>
        </g>`;
    } else if (hl === "Q1") {
      visualClueOverlay = `
        <g class="mag-clue">
          <circle cx="564" cy="372" r="28" fill="rgba(234,179,8,0.22)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>
          <ellipse cx="564" cy="372" rx="18" ry="12" fill="#92400e" opacity="0.45"/>
          <text x="564" y="416" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Hőnyom a MOSFET-nél!</text>
        </g>`;
    } else if (hl === "adapter") {
      visualClueOverlay = `
        <g class="mag-clue">
          <rect x="14" y="102" width="122" height="118" rx="12" fill="rgba(92,164,212,0.14)" stroke="#60a5fa" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="75" y="236" text-anchor="middle" fill="#93c5fd" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">NYÁK tiszta · táp gyanús</text>
        </g>`;
    } else if (hl === "U1") {
      visualClueOverlay = `
        <g class="mag-clue">
          <circle cx="556" cy="132" r="28" fill="rgba(92,164,212,0.16)" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="556" y="176" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Nincs külső nyom – mérj!</text>
        </g>`;
    }

    const svg = `
      <svg viewBox="0 0 820 490" role="img" aria-label="SaltDome 24V áramköri munkapad és mérőpontok">
        <defs>
          <linearGradient id="pcbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#225540"/>
            <stop offset="100%" stop-color="#173c2d"/>
          </linearGradient>
          <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Munkapad alátét háttér -->
        <rect x="4" y="4" width="812" height="482" rx="16" fill="#272521" stroke="#3c3933" stroke-width="1.5"/>

        <!-- KÜLSŐ 24V TÁPADAPTER BLOKK (Bal oldal) -->
        <g id="svg-adapter-block">
          <rect x="18" y="108" width="114" height="106" rx="12" fill="#1b1a18" stroke="${state.powerOn ? "#e07a52" : "#4b4740"}" stroke-width="2"/>
          <text x="75" y="132" text-anchor="middle" fill="#f2efe9" font-family="Space Grotesk, sans-serif" font-size="12.5" font-weight="700">24V ADAPTER</text>
          <text x="75" y="150" text-anchor="middle" fill="#9e988c" font-family="JetBrains Mono, monospace" font-size="9.5">F893-240050E</text>
          <!-- Adapter állapotjelző -->
          <circle cx="34" cy="194" r="4.5" fill="${state.powerOn ? (fault === "dead_adapter" ? "#4b4740" : fault === "shorted_mosfet" ? "#f59e0b" : "#3bb273") : "#4b4740"}"/>
          <text x="44" y="198" fill="#c7c1b6" font-family="JetBrains Mono, monospace" font-size="9.5">${state.powerOn ? "230V → 24V" : "KIHÚZVA (0V)"}</text>
          <!-- DC Barrel dugó kábel -->
          <path d="M132 162 L182 162" stroke="${state.powerOn ? "#e56f54" : "#6c675e"}" stroke-width="4.5" stroke-dasharray="${state.powerOn ? "none" : "5 4"}"/>
          <path d="M75 214 L75 396 L196 396" fill="none" stroke="#8a9b92" stroke-width="3" stroke-linejoin="round"/>
          <text x="22" y="416" fill="#9e988c" font-family="JetBrains Mono, monospace" font-size="9.5">Külső palást (GND -)</text>
        </g>

        <!-- SALTDOME FŐ NYÁK (PCB) -->
        <rect x="172" y="44" width="622" height="414" rx="14" fill="url(#pcbGrad)" stroke="#0e261c" stroke-width="3"/>
        <!-- Rögzítő csavarlyukak -->
        <circle cx="190" cy="62" r="6" fill="#272521" stroke="#b99c4d" stroke-width="2"/>
        <circle cx="776" cy="62" r="6" fill="#272521" stroke="#b99c4d" stroke-width="2"/>
        <circle cx="190" cy="440" r="6" fill="#272521" stroke="#b99c4d" stroke-width="2"/>
        <circle cx="776" cy="440" r="6" fill="#272521" stroke="#b99c4d" stroke-width="2"/>

        <!-- NYÁK szitanyomat fejléc -->
        <text x="210" y="68" fill="#bfe0d0" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" opacity="0.9">SALTDOME-MAIN-PCB · REV 2.4 · 24V DC / 2.4MHz</text>

        <!-- Zóna keretek a NYÁK-on -->
        <rect x="190" y="96" width="234" height="114" rx="8" fill="rgba(255,255,255,0.03)" stroke="#5fa888" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>
        <text x="200" y="112" fill="#9dd2ba" font-family="JetBrains Mono, monospace" font-size="9.5">1. BEMENET &amp; VÉDELEM</text>

        <rect x="446" y="84" width="332" height="184" rx="8" fill="rgba(92,164,212,0.06)" stroke="#5ca4d4" stroke-width="1" stroke-dasharray="4 4" opacity="0.65"/>
        <text x="458" y="100" fill="#93c5fd" font-family="JetBrains Mono, monospace" font-size="9.5">2. 5V LOGIKA · MCU · VEZÉRLÉS</text>

        <rect x="446" y="278" width="232" height="158" rx="8" fill="rgba(229,111,84,0.06)" stroke="#e56f54" stroke-width="1" stroke-dasharray="4 4" opacity="0.65"/>
        <text x="458" y="294" fill="#fca5a5" font-family="JetBrains Mono, monospace" font-size="9.5">3. 24V ULTRAHANG-MEGHAJTÓ</text>

        <!-- RÉZVEZETŐ PÁLYÁK (TRACES) -->
        <!-- 24V fő ág -->
        <g stroke="#e56f54" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M222 162 L286 162"/>
          <path d="M330 162 L404 162"/>
          <path d="M454 162 L492 162 L492 132 L528 132"/>
          <!-- 24V leágazás tekercshez (L1) -->
          <path d="M492 162 L492 336 L504 336"/>
        </g>

        <!-- 5V logikai ág -->
        <g stroke="#5ca4d4" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M584 132 L670 132"/>
          <path d="M618 132 L618 176 L640 176"/>
          <!-- Pull-up R1 -> SW1 -->
          <path d="M670 132 L726 132 L726 224"/>
          <path d="M726 224 L694 224 L694 206"/>
        </g>

        <!-- GND testpálya -->
        <g stroke="#8a9b92" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M196 396 L726 396"/>
          <path d="M556 154 L556 396" stroke-dasharray="none" opacity="0.55"/>
          <path d="M564 388 L564 396"/>
          <path d="M726 290 L726 396"/>
        </g>

        <!-- ALKATRÉSZEK A NYÁK-ON -->

        <!-- J1: DC Barrel Jack -->
        <g>
          <rect x="180" y="140" width="44" height="44" rx="5" fill="#1d1c1a" stroke="#646058" stroke-width="1.8"/>
          <rect x="186" y="152" width="16" height="20" rx="2" fill="#3a3732"/>
          <text x="202" y="132" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">J1 (DC)</text>
        </g>

        <!-- F1: SMD Biztosíték -->
        <g>
          <rect x="286" y="150" width="44" height="24" rx="3" fill="#2a2926" stroke="#d9c074" stroke-width="1.6"/>
          <rect x="286" y="150" width="9" height="24" fill="#d4b054"/>
          <rect x="321" y="150" width="9" height="24" fill="#d4b054"/>
          <text x="308" y="166" text-anchor="middle" fill="#f7f5f0" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">1.5A</text>
          <text x="308" y="142" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">F1</text>
        </g>

        <!-- D1: Védődióda (Schottky SS34) -->
        <g>
          <rect x="404" y="148" width="50" height="28" rx="4" fill="#181715" stroke="#858077" stroke-width="1.5"/>
          <rect x="441" y="149" width="7" height="26" fill="#d6d3cd"/>
          <text x="424" y="166" text-anchor="middle" fill="#e5e0d8" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">SS34</text>
          <text x="429" y="140" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">D1 →|-</text>
        </g>

        <!-- U1: 24V -> 5V Feszültségstabilizátor -->
        <g>
          <rect x="528" y="110" width="56" height="44" rx="5" fill="#1b1a18" stroke="#9ea49e" stroke-width="1.6"/>
          <rect x="538" y="103" width="36" height="8" rx="1.5" fill="#c7cbd1"/>
          <text x="556" y="130" text-anchor="middle" fill="#f2efe9" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">U1</text>
          <text x="556" y="144" text-anchor="middle" fill="#93c5fd" font-family="JetBrains Mono, monospace" font-size="9">24V→5V</text>
        </g>

        <!-- IC1: Mikrokontroller (MCU) -->
        <g>
          <rect x="640" y="164" width="56" height="54" rx="5" fill="#171614" stroke="#7c827d" stroke-width="1.5"/>
          <circle cx="650" cy="174" r="2.5" fill="#9ca3af"/>
          <text x="668" y="191" text-anchor="middle" fill="#f2efe9" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">IC1</text>
          <text x="668" y="205" text-anchor="middle" fill="#9e988c" font-family="JetBrains Mono, monospace" font-size="8.8">MCU 5V</text>
        </g>

        <!-- Státusz LED a NYÁK-on -->
        <g>
          <circle cx="668" cy="242" r="8" fill="${boardAlive ? "#34d399" : ledStandby ? "#fbbf24" : "#2e3d35"}" stroke="#12241c" stroke-width="1.5" ${boardAlive ? 'filter="url(#softGlow)"' : ""}/>
          <text x="646" y="246" text-anchor="end" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="9.5">LED</text>
          <text x="682" y="246" fill="${boardAlive ? "#6ee7b7" : "#a3bfb1"}" font-family="JetBrains Mono, monospace" font-size="9">${boardAlive ? "PÁRÁSÍT" : ledStandby ? "KÉSZENLÉT" : "SÖTÉT"}</text>
        </g>

        <!-- R1: 10k Pull-up -->
        <g>
          <rect x="688" y="123" width="26" height="18" rx="3" fill="#234066" stroke="#93c5fd" stroke-width="1.2"/>
          <text x="701" y="135" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="8.5">10k</text>
          <text x="701" y="118" text-anchor="middle" fill="#93c5fd" font-family="JetBrains Mono, monospace" font-size="9">R1</text>
        </g>

        <!-- SW1: Taktilis nyomógomb -->
        <g>
          <rect x="706" y="248" width="40" height="40" rx="6" fill="#d6d3cd" stroke="#2d2b27" stroke-width="1.8"/>
          <circle cx="726" cy="268" r="12" fill="${state.sw1Pressed ? "#e07a52" : "#23221f"}"/>
          <text x="726" y="302" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">SW1</text>
        </g>

        <!-- L1: Réz tekercs -->
        <g>
          <text x="526" y="316" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">L1 tekercs</text>
          <rect x="504" y="322" width="44" height="28" rx="8" fill="#573422" stroke="#d98a5f" stroke-width="2"/>
          <path d="M512 336 Q518 324 524 336 T536 336 T544 336" fill="none" stroke="#f3b68c" stroke-width="2"/>
        </g>

        <!-- Q1: Ultrahang-meghajtó MOSFET -->
        <g>
          <rect x="540" y="356" width="48" height="32" rx="4" fill="#181715" stroke="#9ea49e" stroke-width="1.6"/>
          <text x="564" y="372" text-anchor="middle" fill="#f2efe9" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">Q1</text>
          <text x="564" y="383" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono, monospace" font-size="8.5">MOSFET</text>
        </g>

        <!-- PZ1: 2.4 MHz Piezo porlasztó tárcsa -->
        <g>
          <path d="M582 336 L614 336" stroke="#e56f54" stroke-width="2.5"/>
          <circle cx="638" cy="350" r="23" fill="#e5e0d4" stroke="#b99c4d" stroke-width="3"/>
          <circle cx="638" cy="350" r="10.5" fill="${boardAlive ? "#60a5fa" : "#b8c0c8"}"/>
          <text x="638" y="387" text-anchor="middle" fill="#d9ece2" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">PZ1 · 2,4MHz</text>
        </g>

        <!-- Vizuális nagyító kiemelés (ha be van kapcsolva) -->
        ${visualClueOverlay}

        <!-- KATTINTHATÓ MÉRŐPONTOK -->
        ${testPointMarkup}

        <!-- MÉRŐCSÚCSOK ÉS VEZETÉKEK (Fekete COM + Piros +) -->
        <!-- Fekete COM vezeték + csúcs -->
        <g pointer-events="none">
          <path d="M 818 440 C 790 452, ${blkPt.x + blkOffX + 46} ${blkPt.y + 72}, ${blkPt.x + blkOffX + 18} ${blkPt.y + 22}" fill="none" stroke="#18181b" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M ${blkPt.x + blkOffX + 18} ${blkPt.y + 22} L ${blkPt.x + blkOffX + 4} ${blkPt.y + 4}" stroke="#d4d4d8" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="${blkPt.x + blkOffX + 18}" cy="${blkPt.y + 22}" r="6" fill="#18181b" stroke="#f2efe9" stroke-width="1.5"/>
          <text x="${blkPt.x + blkOffX + 27}" y="${blkPt.y + 26}" fill="#f2efe9" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">COM</text>
        </g>

        <!-- Piros (+) vezeték + csúcs -->
        <g pointer-events="none">
          <path d="M 818 68 C 780 42, ${redPt.x + redOffX + 44} ${redPt.y - 68}, ${redPt.x + redOffX + 16} ${redPt.y - 22}" fill="none" stroke="#d13d2e" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M ${redPt.x + redOffX + 16} ${redPt.y - 22} L ${redPt.x + redOffX + 3} ${redPt.y - 4}" stroke="#f5f5f4" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="${redPt.x + redOffX + 16}" cy="${redPt.y - 22}" r="6" fill="#d13d2e" stroke="#ffffff" stroke-width="1.5"/>
          <text x="${redPt.x + redOffX + 25}" y="${redPt.y - 18}" fill="#fecaca" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">+</text>
        </g>
      </svg>
    `;

    stage.innerHTML = svg;

    // Eseménykezelők a mérőpontokra
    stage.querySelectorAll(".tp-node").forEach((el) => {
      const handleSelect = (ev) => {
        const tpId = el.getAttribute("data-tp");
        if (!tpId) return;
        const moveBlack = ev.shiftKey || ev.button === 2 || state.activeProbe === "black";
        if (moveBlack) {
          state.blackProbe = tpId;
        } else {
          state.redProbe = tpId;
        }
        renderAll(true);
      };
      el.addEventListener("click", handleSelect);
      el.addEventListener("contextmenu", (ev) => {
        ev.preventDefault();
        state.blackProbe = el.getAttribute("data-tp");
        renderAll(true);
      });
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          handleSelect(ev);
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // UI szinkronizálás
  // ---------------------------------------------------------------------------
  function renderScenarioTabs() {
    const container = document.getElementById("scenario-tabs");
    const countEl = document.getElementById("sim-solved-count");
    if (!container) return;

    if (countEl) {
      countEl.textContent = `${state.solvedCases.size} / 6`;
    }

    container.innerHTML = SCENARIOS.map((s) => {
      const isActive = s.id === state.scenarioId;
      const isSolved = s.isChallenge && state.solvedCases.has(s.id);
      return `
        <button type="button" class="scenario-tab ${isActive ? "active" : ""}" data-scenario="${s.id}">
          <span>${s.tabLabel}</span>
          ${isSolved ? '<span class="tab-check" aria-label="Megoldva">✓</span>' : ""}
        </button>
      `;
    }).join("");

    container.querySelectorAll(".scenario-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectScenario(btn.getAttribute("data-scenario"));
      });
    });
  }

  function selectScenario(id) {
    state.scenarioId = id;
    state.repaired = false;
    state.hintIndex = 0;
    state.magnifierOn = false;
    state.powerOn = true;
    state.sw1Pressed = false;
    state.redProbe = "TP_ADP";
    state.blackProbe = "TP_GND";

    const resultEl = document.getElementById("diagnosis-result");
    const hintBox = document.getElementById("diagnosis-hint-box");
    if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ""; }
    if (hintBox) { hintBox.hidden = true; hintBox.innerHTML = ""; }

    renderAll(false);
  }

  function renderCaseBriefAndDiagnosis() {
    const briefBar = document.getElementById("case-brief-bar");
    const diagCard = document.getElementById("diagnosis-card");
    const diagOptionsEl = document.getElementById("diagnosis-options");
    const inspBanner = document.getElementById("inspection-banner");
    const scenario = SCENARIOS.find((s) => s.id === state.scenarioId) || SCENARIOS[0];
    const isSolved = scenario.isChallenge && state.solvedCases.has(scenario.id);

    if (briefBar) {
      briefBar.className = "case-brief-bar" + (!scenario.isChallenge ? " is-learning" : isSolved ? " is-solved" : "");
      const badgeText = !scenario.isChallenge
        ? "Tanuló referencia"
        : state.repaired
          ? "Megjavítva ✓"
          : isSolved
            ? "Megoldva ✓"
            : "Mérd ki a hibát";
      briefBar.innerHTML = `
        <div>
          <p class="case-brief-title">${scenario.title}</p>
          <p class="case-brief-desc">${scenario.brief}</p>
        </div>
        <span class="case-badge ${isSolved || state.repaired ? "solved" : ""}">${badgeText}</span>
      `;
    }

    if (inspBanner) {
      if (state.magnifierOn) {
        inspBanner.hidden = false;
        inspBanner.innerHTML = `<strong>🔍 Vizuális vizsgálat eredménye:</strong> ${state.repaired ? "A hibás alkatrész cserélve / javítva, a forrasztások tiszták és épek." : scenario.visualCue}`;
      } else {
        inspBanner.hidden = true;
      }
    }

    if (diagCard && diagOptionsEl) {
      if (!scenario.isChallenge) {
        diagCard.hidden = true;
      } else {
        diagCard.hidden = false;
        diagOptionsEl.innerHTML = DIAGNOSIS_CHOICES.map((ch) => {
          const alreadyRight = isSolved && ch.id === scenario.id;
          return `
            <button type="button" class="diag-option-btn ${alreadyRight ? "correct" : ""}" data-choice="${ch.id}">
              ${ch.label}
            </button>
          `;
        }).join("");

        diagOptionsEl.querySelectorAll(".diag-option-btn").forEach((btn) => {
          btn.addEventListener("click", () => handleDiagnosisSubmit(btn.getAttribute("data-choice"), btn));
        });
      }
    }
  }

  function handleDiagnosisSubmit(choiceId, clickedBtn) {
    const scenario = SCENARIOS.find((s) => s.id === state.scenarioId);
    const resultEl = document.getElementById("diagnosis-result");
    if (!scenario || !resultEl) return;

    document.querySelectorAll(".diag-option-btn").forEach((b) => {
      b.classList.remove("wrong", "correct");
    });

    if (choiceId === scenario.id) {
      clickedBtn.classList.add("correct");
      state.solvedCases.add(scenario.id);
      saveSolvedCases();
      renderScenarioTabs();

      const nextUnsolved = SCENARIOS.find((s) => s.isChallenge && !state.solvedCases.has(s.id));
      resultEl.hidden = false;
      resultEl.className = "diagnosis-result success";
      resultEl.innerHTML = `
        <strong>Telitalálat! Helyes diagnózis.</strong>
        <p style="margin:6px 0 0">${scenario.explanation}</p>
        <div class="diagnosis-result-actions">
          <button type="button" class="btn btn-primary btn-sm" id="btn-simulate-repair">
            ${state.repaired ? "Hiba visszaállítása" : "Javítás szimulálása (mérd vissza!)"}
          </button>
          ${nextUnsolved ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-next-case">Következő eset (${nextUnsolved.tabLabel}) →</button>` : ""}
        </div>
      `;

      const repBtn = document.getElementById("btn-simulate-repair");
      if (repBtn) {
        repBtn.addEventListener("click", () => {
          state.repaired = !state.repaired;
          if (state.repaired) {
            state.powerOn = true;
            state.sw1Pressed = true;
            state.mode = "vdc";
          }
          renderAll(false);
        });
      }

      const nextBtn = document.getElementById("btn-next-case");
      if (nextBtn && nextUnsolved) {
        nextBtn.addEventListener("click", () => selectScenario(nextUnsolved.id));
      }
    } else {
      clickedBtn.classList.add("wrong");
      resultEl.hidden = false;
      resultEl.className = "diagnosis-result error";
      resultEl.innerHTML = `
        <strong>Még nem ez a valódi hibaforrás.</strong>
        <p style="margin:5px 0 0">Ne tippelj vaktában: nézd meg a feszültségeket végig a tápláncon (TP1 → TP2 → TP3 → TP4 → TP5 → TP6), vagy húzd ki a tápot és mérj folytonosságot / zárlatot! Ha elakadtál, kérj fent egy tippet.</p>
      `;
    }
  }

  function renderMultimeter(allowBeep) {
    const m = computeMeasurement();

    const lcd = document.getElementById("dmm-lcd");
    const modeTag = document.getElementById("lcd-mode-tag");
    const beepTag = document.getElementById("lcd-beep-tag");
    const powerTag = document.getElementById("lcd-power-tag");
    const valEl = document.getElementById("lcd-value");
    const unitEl = document.getElementById("lcd-unit");
    const probesEl = document.getElementById("lcd-probes");
    const warnEl = document.getElementById("dmm-warning");
    const explainEl = document.getElementById("explain-text");

    const modeLabels = {
      vdc: "DC V⎓",
      cont: "CONT )))",
      ohm: "RES Ω",
      diode: "DIODE →|-"
    };

    if (modeTag) modeTag.textContent = modeLabels[state.mode];
    if (powerTag) powerTag.textContent = state.powerOn ? "PWR ON" : "PWR OFF";
    if (beepTag) beepTag.hidden = !m.beep;
    if (valEl) valEl.textContent = m.valueText;
    if (unitEl) unitEl.textContent = m.unit;
    if (lcd) lcd.classList.toggle("is-warning", Boolean(m.warning));
    if (warnEl) warnEl.hidden = !m.warning;
    if (probesEl) {
      probesEl.innerHTML = `
        <span class="lcd-probe-red">+ ${TEST_POINTS[state.redProbe].short}</span>
        <span class="lcd-probe-sep">↔</span>
        <span class="lcd-probe-blk">COM ${TEST_POINTS[state.blackProbe].short}</span>
      `;
    }
    if (explainEl) explainEl.textContent = m.explain;

    if (allowBeep && m.beep) {
      playContinuityBeep();
    }

    // Frissítsük a gombok aktív állapotát
    const pwrBtn = document.getElementById("btn-power-toggle");
    const pwrLabel = document.getElementById("power-state-label");
    const pwrSub = document.getElementById("power-state-sub");
    if (pwrBtn) {
      pwrBtn.setAttribute("aria-pressed", String(state.powerOn));
      pwrBtn.classList.toggle("is-off", !state.powerOn);
    }
    if (pwrLabel) pwrLabel.textContent = state.powerOn ? "Táp: BEDUGVA (24V)" : "Táp: KIHÚZVA (0V)";
    if (pwrSub) pwrSub.textContent = state.powerOn
      ? "Kattints a kihúzáshoz (Ω / sípoló mérés előtt!)"
      : "Árammentes – biztonságos Ω, sípoló és dióda méréshez";

    const swBtn = document.getElementById("btn-device-sw");
    const swLabel = document.getElementById("sw1-state-label");
    if (swBtn) swBtn.setAttribute("aria-pressed", String(state.sw1Pressed));
    if (swLabel) swLabel.textContent = state.sw1Pressed ? "SW1 gomb: LENYOMVA TARTVA" : "SW1 gomb: Felengedve";

    const magBtn = document.getElementById("btn-magnifier");
    if (magBtn) magBtn.setAttribute("aria-pressed", String(state.magnifierOn));

    const redBtn = document.getElementById("btn-select-red");
    const blkBtn = document.getElementById("btn-select-black");
    if (redBtn) {
      redBtn.classList.toggle("active-red", state.activeProbe === "red");
      redBtn.setAttribute("aria-pressed", String(state.activeProbe === "red"));
    }
    if (blkBtn) {
      blkBtn.classList.toggle("active-black", state.activeProbe === "black");
      blkBtn.setAttribute("aria-pressed", String(state.activeProbe === "black"));
    }

    document.querySelectorAll(".dmm-mode-btn").forEach((btn) => {
      const active = btn.getAttribute("data-mode") === state.mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function renderAll(allowBeep) {
    renderScenarioTabs();
    renderCaseBriefAndDiagnosis();
    renderPcbSvg();
    renderMultimeter(allowBeep);
  }

  // ---------------------------------------------------------------------------
  // Globális gomb-eseménykezelők bekötése
  // ---------------------------------------------------------------------------
  function initSimulator() {
    document.getElementById("btn-select-red")?.addEventListener("click", () => {
      state.activeProbe = "red";
      renderMultimeter(false);
    });

    document.getElementById("btn-select-black")?.addEventListener("click", () => {
      state.activeProbe = "black";
      renderMultimeter(false);
    });

    document.getElementById("btn-com-gnd")?.addEventListener("click", () => {
      state.blackProbe = "TP_GND";
      state.activeProbe = "red";
      renderAll(true);
    });

    document.getElementById("btn-magnifier")?.addEventListener("click", () => {
      state.magnifierOn = !state.magnifierOn;
      renderAll(false);
    });

    document.getElementById("btn-power-toggle")?.addEventListener("click", () => {
      state.powerOn = !state.powerOn;
      renderAll(true);
    });

    document.getElementById("btn-device-sw")?.addEventListener("click", () => {
      state.sw1Pressed = !state.sw1Pressed;
      renderAll(true);
    });

    document.getElementById("btn-sound-toggle")?.addEventListener("click", (ev) => {
      state.soundOn = !state.soundOn;
      ev.currentTarget.setAttribute("aria-pressed", String(state.soundOn));
      const lbl = document.getElementById("sound-label");
      if (lbl) lbl.textContent = state.soundOn ? "Hang: BE" : "Hang: KI";
    });

    document.querySelectorAll(".dmm-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.getAttribute("data-mode");
        renderAll(true);
      });
    });

    document.getElementById("btn-get-hint")?.addEventListener("click", () => {
      const scenario = SCENARIOS.find((s) => s.id === state.scenarioId);
      const hintBox = document.getElementById("diagnosis-hint-box");
      if (!scenario || !scenario.hints || !hintBox) return;
      const idx = Math.min(state.hintIndex, scenario.hints.length - 1);
      hintBox.hidden = false;
      hintBox.innerHTML = `<strong>Tipp (${idx + 1}/${scenario.hints.length}):</strong> ${scenario.hints[idx]}`;
      if (state.hintIndex < scenario.hints.length - 1) state.hintIndex++;
    });

    document.getElementById("btn-random-case")?.addEventListener("click", () => {
      const challenges = SCENARIOS.filter((s) => s.isChallenge);
      const unsolved = challenges.filter((s) => !state.solvedCases.has(s.id));
      const pool = unsolved.length > 0 ? unsolved : challenges;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      selectScenario(pick.id);
    });

    document.getElementById("btn-reset-progress")?.addEventListener("click", () => {
      state.solvedCases.clear();
      saveSolvedCases();
      selectScenario("healthy");
    });

    // Public hook for wizard -> jump straight to a simulator scenario
    window.loadRepairScenario = function (scenarioId) {
      selectScenario(scenarioId);
      document.getElementById("szimulator")?.scrollIntoView({ behavior: "smooth" });
    };

    renderAll(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSimulator);
  } else {
    initSimulator();
  }
})();
