// =============================================================================
// Interaktív vektoros (SVG) műszaki ábrák – petjahn/electronics
// =============================================================================
// Minden ábra CSS változókat használ, így világos és sötét témában is éles,
// harmonikus és nagyítható.

window.ELECTRONICS_DIAGRAMS = Object.assign(window.ELECTRONICS_DIAGRAMS || {}, {
  "power-chain": {
    id: "power-chain",
    group: "electronics",
    interactive: true,
    title: "24 V tápellátási lánc, védelem és INA226 high-side árammérés",
    category: "Interaktív · Kattints a szakaszokra a működéshez!",
    caption: "Kattints a fenti gombokra, hogy külön-külön lásd a 24 V-os főágat, a túlfeszültség-védelmet, az INA226 árammérést és az 5 V / 3,3 V elektronikát — hétköznapi magyarázattal!",
    stages: {
      all: {
        tag: "Teljes kép",
        text: "A rendszer két világot választ el: felül fut az erős 24 V (1,5 mm² vastag vezeték, motor), alul a finom 5 V / 3,3 V elektronika (ESP32 és szenzorok). A kettő csak egyetlen közös csillagpontos GND WAGO-ban találkozik!"
      },
      supply: {
        tag: "1. 24V főág + 20A bizt.",
        text: "Hasonlat: mint a fővízcső és a főelzáró. A 24 V IP67 tápról az SP16 gyorscsatlakozón át azonnal a 20 A-es biztosítékba megy az áram — ha bármi zárlatos lesz, a filléres biztosíték olvad ki, nem a vezeték vagy a táp!"
      },
      protect: {
        tag: "2. Túlfeszültség-védelem",
        text: "Hasonlat: biztonsági nyomásszelepek. Amikor a nagy 24 V-os motor hirtelen megáll, feszültségtüskét lök vissza a vezetékbe. Az SMBJ28CA TVS dióda levágja ezt a tüskét, az 1000 µF kondenzátor pedig puffereli az indulási áramlökést."
      },
      measure: {
        tag: "3. INA226 high-side mérés",
        text: "Hasonlat: vízóra a cső elején. Mivel a külső 20A/75mV sönt a BTS7960 ELŐTT (high-side) van, nyitáskor és záráskor is mindig pozitív áramot mér! Ha elakad a napernyő, megugrik az áram, és az ESP32 0,3 mp alatt leállítja a motort."
      },
      logic: {
        tag: "4. 5V / 3,3V + Csillag-GND",
        text: "A 24V → 5V Buck (előtte multiméterrel pontosan 5,00 V-ra tekerve!) táplálja az ESP32-t és a csipogót. Az ESP32 belső 3,3 V-ja ad tápot az INA226-nak és a Hall-szenzoroknak. Minden GND egyetlen WAGO pontba fusson be!"
      }
    },
    render() {
      return `
        <div class="pwr-root" data-sim="power-chain">
          <div class="step-pills-bar">
            <button type="button" class="step-pill active" data-pwr-stage="all">Teljes séma</button>
            <button type="button" class="step-pill" data-pwr-stage="supply">1. 24V főág &amp; biztosíték</button>
            <button type="button" class="step-pill" data-pwr-stage="protect">2. Tüskevédelem (TVS)</button>
            <button type="button" class="step-pill" data-pwr-stage="measure">3. INA226 + Motor</button>
            <button type="button" class="step-pill" data-pwr-stage="logic">4. 5V/3,3V &amp; Csillag-GND</button>
          </div>

          <svg viewBox="0 0 960 404" class="tech-svg" role="img" aria-label="24V tápellátási és védelmi bekötési rajz">
            <defs>
              <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--diag-power)"/>
              </marker>
              <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--diag-logic)"/>
              </marker>
              <marker id="arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)"/>
              </marker>
            </defs>

            <!-- Zone backgrounds -->
            <rect x="14" y="14" width="932" height="186" rx="12" fill="var(--diag-zone-power)" stroke="var(--border)" stroke-dasharray="5 4"/>
            <text x="28" y="36" class="svg-zone-label" style="fill:var(--diag-power)">NAGYÁRAMÚ 24 V DC ÁG (1,5 mm² rézvezeték)</text>

            <rect x="14" y="216" width="932" height="174" rx="12" fill="var(--diag-zone-logic)" stroke="var(--border)" stroke-dasharray="5 4"/>
            <text x="28" y="238" class="svg-zone-label" style="fill:var(--diag-logic)">5 V / 3,3 V LOGIKAI ÉS SZENZOR ÁG (csillagpontos közös GND)</text>

            <!-- GROUP: supply -->
            <g data-pwr-group="supply">
              <rect x="28" y="58" width="134" height="78" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="95" y="83" text-anchor="middle" class="svg-title">24V IP67 Táp</text>
              <text x="95" y="102" text-anchor="middle" class="svg-sub">10–15 A (240–360W)</text>
              <text x="95" y="121" text-anchor="middle" class="svg-mono">230V AC + FI-relé</text>

              <line x1="162" y1="92" x2="196" y2="92" stroke="var(--diag-power)" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <rect x="198" y="68" width="80" height="48" rx="6" fill="var(--surface-alt)" stroke="var(--diag-power)" stroke-width="1.5"/>
              <text x="238" y="89" text-anchor="middle" class="svg-mono-bold">SP16 IP67</text>
              <text x="238" y="106" text-anchor="middle" class="svg-sub">2p · 15A</text>

              <line x1="278" y1="92" x2="306" y2="92" stroke="var(--diag-power)" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <rect x="308" y="68" width="86" height="48" rx="6" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="2"/>
              <text x="351" y="89" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">20A FUSE</text>
              <text x="351" y="106" text-anchor="middle" class="svg-sub">Késes bizt.</text>

              <line x1="394" y1="92" x2="438" y2="92" stroke="var(--diag-power)" stroke-width="2.5"/>
              <circle cx="438" cy="92" r="5" fill="var(--diag-power)"/>
              <text x="438" y="76" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">+24V</text>
            </g>

            <!-- GROUP: protect -->
            <g data-pwr-group="protect">
              <line x1="438" y1="97" x2="438" y2="132" stroke="var(--diag-power)" stroke-width="2"/>
              <rect x="334" y="132" width="208" height="54" rx="7" fill="var(--surface)" stroke="var(--diag-warn)" stroke-width="1.8"/>
              <text x="438" y="154" text-anchor="middle" class="svg-mono-bold">SMBJ28CA TVS dióda</text>
              <text x="438" y="173" text-anchor="middle" class="svg-sub">+ 1000 µF/50V + 100 nF → GND</text>
            </g>

            <!-- GROUP: measure -->
            <g data-pwr-group="measure">
              <line x1="443" y1="92" x2="494" y2="92" stroke="var(--diag-power)" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <rect x="496" y="58" width="144" height="66" rx="8" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="2"/>
              <text x="568" y="80" text-anchor="middle" class="svg-title">INA226 Sönt</text>
              <text x="568" y="98" text-anchor="middle" class="svg-mono">20A / 75mV (3,75mΩ)</text>
              <text x="568" y="114" text-anchor="middle" class="svg-sub">V+ (bal) · V- (jobb)</text>

              <line x1="640" y1="92" x2="672" y2="92" stroke="var(--diag-power)" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <rect x="674" y="56" width="128" height="72" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="738" y="80" text-anchor="middle" class="svg-title">BTS7960</text>
              <text x="738" y="98" text-anchor="middle" class="svg-sub">43A H-híd vezérlő</text>
              <text x="738" y="116" text-anchor="middle" class="svg-mono">B+ · B- · M+ · M-</text>

              <line x1="802" y1="92" x2="830" y2="92" stroke="var(--diag-power)" stroke-width="2.5" marker-end="url(#arr-red)"/>
              <rect x="832" y="56" width="98" height="72" rx="8" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="1.8"/>
              <text x="881" y="81" text-anchor="middle" class="svg-title">24V Motor</text>
              <text x="881" y="99" text-anchor="middle" class="svg-sub">80–120 W</text>
              <text x="881" y="116" text-anchor="middle" class="svg-mono">sodrott pár</text>

              <path d="M 568 124 L 568 242 L 494 242 L 494 262" fill="none" stroke="var(--diag-safe)" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#arr-ink)"/>
              <text x="582" y="238" class="svg-mono" style="fill:var(--diag-safe)">I2C (SDA/SCL) + 3,3V</text>
            </g>

            <!-- GROUP: logic -->
            <g data-pwr-group="logic">
              <path d="M 438 92 L 438 118 L 252 118 L 252 268" fill="none" stroke="var(--diag-power)" stroke-width="2" stroke-dasharray="6 3" marker-end="url(#arr-red)"/>

              <rect x="160" y="270" width="188" height="76" rx="8" fill="var(--surface)" stroke="var(--diag-warn)" stroke-width="1.8"/>
              <text x="254" y="294" text-anchor="middle" class="svg-title">24V → 5V Buck</text>
              <text x="254" y="313" text-anchor="middle" class="svg-sub">min. 36V bemenetű (2–3A)</text>
              <text x="254" y="333" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-warn)">MÉRD LE: 5,00 V!</text>

              <line x1="348" y1="308" x2="404" y2="308" stroke="var(--diag-logic)" stroke-width="2.2" marker-end="url(#arr-blue)"/>
              <text x="376" y="298" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">5V</text>

              <rect x="406" y="264" width="176" height="90" rx="8" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="2"/>
              <text x="494" y="289" text-anchor="middle" class="svg-title">ESP32 DevKit V1</text>
              <text x="494" y="308" text-anchor="middle" class="svg-sub">5V → VIN · Belső 3,3V LDO</text>
              <text x="494" y="326" text-anchor="middle" class="svg-mono">RPWM/LPWM · EN (10k↓)</text>
              <text x="494" y="343" text-anchor="middle" class="svg-mono">I2C · Hall · Gombok</text>

              <line x1="582" y1="308" x2="642" y2="308" stroke="var(--diag-safe)" stroke-width="2" marker-end="url(#arr-ink)"/>
              <text x="612" y="298" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">3,3V</text>

              <rect x="644" y="264" width="286" height="90" rx="8" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="1.5"/>
              <text x="787" y="289" text-anchor="middle" class="svg-title">3,3 V szenzorok + 5 V csipogó</text>
              <text x="787" y="309" text-anchor="middle" class="svg-sub">• 2× A3144 végállás + Enkóder (4,7k↑ + 100nF)</text>
              <text x="787" y="327" text-anchor="middle" class="svg-sub">• INA226 I2C (SDA 21 / SCL 22 · max 3,3V!)</text>
              <text x="787" y="345" text-anchor="middle" class="svg-sub">• 5V piezo csipogó (BC547/2N2222 tranzisztor)</text>

              <rect x="28" y="274" width="112" height="68" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="84" y="299" text-anchor="middle" class="svg-mono-bold">CSILLAG GND</text>
              <text x="84" y="317" text-anchor="middle" class="svg-sub">WAGO 221-415</text>
              <text x="84" y="333" text-anchor="middle" class="svg-sub">24V− · 5V− · ESP</text>
            </g>
          </svg>

          <div class="pin-inspector" aria-live="polite">
            <span class="pin-inspector-tag" data-pwr-tag>Teljes kép</span>
            <p class="pin-inspector-text" data-pwr-desc></p>
          </div>
        </div>
      `;
    }
  },

  "esp32-pinout": {
    id: "esp32-pinout",
    group: "electronics",
    interactive: true,
    title: "ESP32 DevKit V1 (Node B) interaktív lábkiosztás",
    category: "Interaktív · Kattints bármelyik színes lábra!",
    caption: "A strapping lábak (GPIO 0, 2, 12, 15) szándékosan üresen maradtak a stabil indulásért. Kattints bármelyik színes lábra a pontos bekötés és külső alkatrész megtekintéséhez!",
    pins: [
      { side: "left", row: 1, gpio: "3V3", role: "power", label: "3,3 V táp kimenet", detail: "INA226 VCC, A3144 Hall szenzorok VCC, és a 4,7–10 kΩ felhúzó ellenállások tápja." },
      { side: "left", row: 3, gpio: "GPIO 32", role: "sensor", label: "ENDSTOP_OPEN", detail: "Nyitva végállás A3144 Hall szenzor OUT. Kötelező: 4,7–10 kΩ pull-up 3,3 V-ra + 100 nF kerámia kondenzátor GND-re (aktív LOW)." },
      { side: "left", row: 4, gpio: "GPIO 33", role: "sensor", label: "ENDSTOP_CLOSE", detail: "Zárva végállás A3144 Hall szenzor OUT. Kötelező: 4,7–10 kΩ pull-up 3,3 V-ra + 100 nF kerámia kondenzátor GND-re (aktív LOW)." },
      { side: "left", row: 5, gpio: "GPIO 25", role: "motor", label: "RPWM (Nyitás)", detail: "BTS7960 RPWM bemenet (20 kHz PWM lágyindítás). 1 kΩ soros védőellenállás ajánlott." },
      { side: "left", row: 6, gpio: "GPIO 26", role: "motor", label: "LPWM (Zárás)", detail: "BTS7960 LPWM bemenet (20 kHz PWM lágyindítás). 1 kΩ soros védőellenállás ajánlott." },
      { side: "left", row: 7, gpio: "GPIO 27", role: "motor", label: "MOTOR_EN", detail: "BTS7960 R_EN és L_EN összekötve. KRITIKUS: 10 kΩ pull-down ellenállás GND-re, hogy bootoláskor a motor garantáltan tiltva legyen!" },
      { side: "left", row: 8, gpio: "GPIO 14", role: "ui", label: "STATUS_LED", detail: "Külső állapotjelző LED a doboz fedelén, 330 Ω soros előtét-ellenállással GND felé." },
      { side: "left", row: 9, gpio: "GPIO 13", role: "ui", label: "BUZZER_PIN", detail: "5 V aktív piezo csipogó vezérlése 1 kΩ bázisellenálláson + BC547/2N2222 NPN tranzisztoron át." },
      { side: "left", row: 10, gpio: "VIN (5V)", role: "power", label: "5 V táp bemenet", detail: "24V → 5V Buck modul kimenetéről (előtte multiméterrel pontosan 5,0 V-ra beállítva!). Programozáskor a 24V legyen kihúzva!" },
      { side: "right", row: 1, gpio: "GND", role: "gnd", label: "Csillagpontos GND", detail: "A 24V−, Buck OUT−, BTS7960 GND és minden szenzor/gomb közös földje egyetlen WAGO pontban." },
      { side: "right", row: 2, gpio: "GPIO 22", role: "i2c", label: "I2C_SCL", detail: "INA226 árammérő modul SCL órajel lába (0x40 I2C cím)." },
      { side: "right", row: 4, gpio: "GPIO 21", role: "i2c", label: "I2C_SDA", detail: "INA226 árammérő modul SDA adat lába (3,3 V logikai szint)." },
      { side: "right", row: 5, gpio: "GPIO 19", role: "sensor", label: "ENC_B (opc.)", detail: "Enkóder 2. A3144 Hall szenzor (opcionális, irányérzékeléshez). 4,7 kΩ pull-up + 10 nF GND-re." },
      { side: "right", row: 6, gpio: "GPIO 18", role: "sensor", label: "ENC_A", detail: "Tengely enkóder A3144 Hall szenzor (megszakításos számlálás, 6 mágnes/fordulat). 4,7 kΩ pull-up + 10 nF GND-re." },
      { side: "right", row: 7, gpio: "GPIO 17", role: "ui", label: "BTN_CLOSE", detail: "IP65 Zárás nyomógomb (NO → GND). 10 kΩ pull-up 3,3 V-ra + 100 nF GND-re." },
      { side: "right", row: 8, gpio: "GPIO 16", role: "ui", label: "BTN_OPEN", detail: "IP65 Nyitás nyomógomb (NO → GND). 10 kΩ pull-up 3,3 V-ra + 100 nF GND-re." },
      { side: "right", row: 9, gpio: "GPIO 4", role: "ui", label: "BTN_STOP", detail: "IP65 piros vész-STOP nyomógomb (NO → GND). 10 kΩ pull-up 3,3 V-ra + 100 nF GND-re." }
    ],
    render() {
      const roleColors = {
        motor: "var(--diag-power)",
        sensor: "var(--diag-safe)",
        i2c: "var(--diag-logic)",
        ui: "var(--diag-warn)",
        power: "#b44c26",
        gnd: "var(--ink)"
      };
      const pinsSvg = this.pins.map((p, idx) => {
        const y = 52 + (p.row - 1) * 32;
        const color = roleColors[p.role] || "var(--ink)";
        if (p.side === "left") {
          return `
            <g class="pin-item" data-pin-idx="${idx}" tabindex="0" role="button" aria-label="${p.gpio} ${p.label}">
              <line x1="255" y1="${y}" x2="310" y2="${y}" stroke="${color}" stroke-width="2"/>
              <circle cx="315" cy="${y}" r="6" fill="${color}"/>
              <rect x="24" y="${y - 12}" width="232" height="24" rx="5" fill="var(--surface)" stroke="${color}" stroke-width="1.3"/>
              <text x="34" y="${y + 4}" class="svg-mono-bold" style="fill:${color}">${p.gpio}</text>
              <text x="114" y="${y + 4}" class="svg-sub-ink">${p.label}</text>
            </g>
          `;
        } else {
          return `
            <g class="pin-item" data-pin-idx="${idx}" tabindex="0" role="button" aria-label="${p.gpio} ${p.label}">
              <line x1="550" y1="${y}" x2="605" y2="${y}" stroke="${color}" stroke-width="2"/>
              <circle cx="545" cy="${y}" r="6" fill="${color}"/>
              <rect x="604" y="${y - 12}" width="232" height="24" rx="5" fill="var(--surface)" stroke="${color}" stroke-width="1.3"/>
              <text x="614" y="${y + 4}" class="svg-mono-bold" style="fill:${color}">${p.gpio}</text>
              <text x="694" y="${y + 4}" class="svg-sub-ink">${p.label}</text>
            </g>
          `;
        }
      }).join("");

      return `
        <div class="pinout-wrapper" data-interactive-pinout>
          <div class="pinout-legend">
            <span class="leg-item"><i style="background:var(--diag-power)"></i>Motor (BTS7960)</span>
            <span class="leg-item"><i style="background:var(--diag-safe)"></i>Hall szenzorok</span>
            <span class="leg-item"><i style="background:var(--diag-logic)"></i>I2C (INA226)</span>
            <span class="leg-item"><i style="background:var(--diag-warn)"></i>Gombok / Buzzer / LED</span>
          </div>
          <svg viewBox="0 0 860 390" class="tech-svg" role="img" aria-label="ESP32 DevKit V1 interaktív lábkiosztás">
            <rect x="305" y="20" width="250" height="352" rx="14" fill="var(--diag-pcb)" stroke="var(--ink)" stroke-width="2"/>
            <rect x="355" y="28" width="150" height="44" rx="4" fill="var(--surface-alt)" stroke="var(--border)"/>
            <path d="M 375 56 L 375 38 L 395 38 L 395 56 L 415 56 L 415 38 L 435 38 L 435 56 L 455 56 L 455 38 L 485 38" fill="none" stroke="var(--diag-warn)" stroke-width="2"/>
            <rect x="348" y="84" width="164" height="128" rx="6" fill="var(--surface)" stroke="var(--border)" stroke-width="1.5"/>
            <text x="430" y="138" text-anchor="middle" class="svg-title">ESP-WROOM-32</text>
            <text x="430" y="158" text-anchor="middle" class="svg-mono">ESP32 DevKit V1</text>
            <text x="430" y="178" text-anchor="middle" class="svg-sub">Wi-Fi 2,4 GHz · 3,3V</text>
            <rect x="358" y="302" width="38" height="22" rx="4" fill="var(--surface-alt)" stroke="var(--border)"/>
            <text x="377" y="317" text-anchor="middle" class="svg-mono">EN</text>
            <rect x="464" y="302" width="44" height="22" rx="4" fill="var(--surface-alt)" stroke="var(--border)"/>
            <text x="486" y="317" text-anchor="middle" class="svg-mono">BOOT</text>
            <rect x="402" y="348" width="56" height="26" rx="4" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="1.5"/>
            <text x="430" y="365" text-anchor="middle" class="svg-mono-bold">USB</text>
            ${pinsSvg}
          </svg>
          <div class="pin-inspector" aria-live="polite">
            <span class="pin-inspector-tag">Tipp</span>
            <p class="pin-inspector-text">Kattints fent bármelyik színes lábra a pontos bekötési utasítás és külső ellenállás/kondenzátor értékek megjelenítéséhez.</p>
          </div>
        </div>
      `;
    }
  },

  "hall-polarity": {
    id: "hall-polarity",
    group: "beginner",
    interactive: true,
    title: "A3144 Hall-szenzor és mágnes-polaritás tesztlabor",
    category: "Interaktív · Húzd közelebb a mágnest és fordítsd meg!",
    caption: "Az A3144 unipoláris kapcsoló: csak akkor kapcsol LOW-ra (~0,08 V), ha a mágnes déli (S) pólusa a szenzor feliratos, ferde sarkú lapos oldala elé kerül ≤ 8 mm-re. Próbáld ki itt, mielőtt bármit beragasztasz!",
    render() {
      return `
        <div class="hall-root" data-sim="hall-lab">
          <div class="sim-controls-bar">
            <div class="sim-slider-group">
              <label for="hall-dist-range">
                <span>Mágnes távolsága a szenzortól:</span>
                <strong class="sim-val-badge" data-hall-dist-txt>4 mm</strong>
              </label>
              <input id="hall-dist-range" type="range" min="2" max="24" value="4" step="1" data-hall-dist>
              <div class="sim-scale-marks">
                <span style="color:var(--diag-safe)">2–8 mm (kapcsolási zóna)</span>
                <span>15 mm</span>
                <span>24 mm (túl messze)</span>
              </div>
            </div>
            <div class="sim-btn-cluster">
              <button type="button" class="sim-btn sim-btn-open" data-hall-flip>Mágnes megfordítása (most: S → jó)</button>
            </div>
          </div>

          <svg viewBox="0 0 880 308" class="tech-svg" role="img" aria-label="Interaktív A3144 Hall szenzor lábkiosztás és mágnes polaritás labor">
            <!-- Left panel: A3144 Front View -->
            <rect x="18" y="18" width="405" height="272" rx="12" fill="var(--surface-alt)" stroke="var(--border)"/>
            <text x="36" y="44" class="svg-title">1. A3144 lábkiosztás (feliratos oldal feléd néz)</text>

            <polygon points="146,82 264,82 280,100 280,158 130,158 130,100" fill="#23211e" stroke="var(--border-strong)" stroke-width="1.8"/>
            <text x="205" y="117" text-anchor="middle" class="svg-mono-bold svg-on-accent">A3144</text>
            <text x="205" y="137" text-anchor="middle" class="svg-sub svg-on-accent" style="opacity:0.86">lapos, feliratos oldal</text>

            <line x1="162" y1="158" x2="162" y2="215" stroke="var(--diag-power)" stroke-width="4" stroke-linecap="round"/>
            <line x1="205" y1="158" x2="205" y2="215" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
            <line x1="248" y1="158" x2="248" y2="215" stroke="var(--diag-logic)" stroke-width="4" stroke-linecap="round"/>

            <circle cx="162" cy="230" r="11" fill="var(--diag-power)"/>
            <text x="162" y="234" text-anchor="middle" class="svg-mono-bold svg-on-accent">1</text>
            <text x="162" y="256" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">VCC</text>
            <text x="162" y="272" text-anchor="middle" class="svg-sub">3,3 V</text>

            <circle cx="205" cy="230" r="11" fill="var(--ink)"/>
            <text x="205" y="234" text-anchor="middle" class="svg-mono-bold svg-on-dark">2</text>
            <text x="205" y="256" text-anchor="middle" class="svg-mono-bold">GND</text>
            <text x="205" y="272" text-anchor="middle" class="svg-sub">Föld</text>

            <circle cx="248" cy="230" r="11" fill="var(--diag-logic)"/>
            <text x="248" y="234" text-anchor="middle" class="svg-mono-bold svg-on-accent">3</text>
            <text x="248" y="256" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">OUT</text>
            <text x="248" y="272" text-anchor="middle" class="svg-sub">GPIO</text>

            <path d="M 248 190 L 340 190 L 340 146" fill="none" stroke="var(--diag-logic)" stroke-width="1.6"/>
            <rect x="312" y="102" width="56" height="44" rx="6" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="1.5"/>
            <text x="340" y="121" text-anchor="middle" class="svg-mono-bold">4,7 kΩ</text>
            <text x="340" y="137" text-anchor="middle" class="svg-sub">pull-up</text>
            <line x1="340" y1="102" x2="340" y2="74" stroke="var(--diag-power)" stroke-width="1.8"/>
            <text x="340" y="68" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">+3,3V</text>

            <!-- Right panel: Interactive Magnet Lab -->
            <rect x="444" y="18" width="418" height="272" rx="12" fill="var(--surface-alt)" stroke="var(--border)"/>
            <text x="462" y="44" class="svg-title">2. Élő mágnes-teszt (oldalnézet)</text>

            <!-- Sensor side profile -->
            <rect x="524" y="96" width="28" height="72" rx="4" fill="#23211e" stroke="var(--border-strong)" stroke-width="1.4"/>
            <line x1="552" y1="98" x2="552" y2="166" stroke="var(--diag-warn)" stroke-width="4"/>
            <text x="538" y="84" text-anchor="middle" class="svg-mono-bold">A3144</text>
            <text x="538" y="186" text-anchor="middle" class="svg-sub">feliratos →</text>

            <!-- Air gap indicator -->
            <line x1="558" y1="132" x2="626" y2="132" stroke="var(--diag-safe)" stroke-width="2" stroke-dasharray="4 3" data-hall-gap-line/>
            <text x="592" y="120" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)" data-hall-gap-lbl>4 mm</text>

            <!-- Movable Magnet -->
            <g data-hall-magnet>
              <rect x="630" y="104" width="24" height="56" rx="3" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.2" data-hall-rect-l/>
              <rect x="654" y="104" width="24" height="56" rx="3" fill="var(--diag-logic)" stroke="var(--ink)" stroke-width="1.2" data-hall-rect-r/>
              <text x="642" y="137" text-anchor="middle" class="svg-mono-bold svg-on-accent" data-hall-pole-l>S</text>
              <text x="666" y="137" text-anchor="middle" class="svg-mono-bold svg-on-accent" data-hall-pole-r>N</text>
              <text x="654" y="92" text-anchor="middle" class="svg-mono">Ø6×3 mm</text>
            </g>

            <!-- Live Multimeter Readout -->
            <rect x="462" y="206" width="184" height="66" rx="8" fill="var(--surface)" stroke="var(--border)"/>
            <text x="554" y="227" text-anchor="middle" class="svg-sub">Multiméter (OUT ↔ GND):</text>
            <text x="554" y="253" text-anchor="middle" class="svg-mono-bold" style="font-size:13.5px;fill:var(--diag-safe)" data-hall-meter>0,08 V (AKTÍV!)</text>

            <rect x="656" y="206" width="190" height="66" rx="8" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="1.6" data-hall-status-box/>
            <text x="751" y="229" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)" data-hall-status-txt>BINGO! Jó oldal (S) ✓</text>
            <text x="751" y="251" text-anchor="middle" class="svg-sub" data-hall-status-sub>Jelöld meg filccel!</text>
          </svg>

          <div class="pin-inspector" aria-live="polite">
            <span class="pin-inspector-tag" data-hall-insp-tag>AKTÍV · 0,08 V</span>
            <p class="pin-inspector-text" data-hall-insp-desc>Tökéletes! A mágnes déli (S) oldala 8 mm-en belül van a feliratos oldal előtt, ezért az A3144 lehúzza a kimenetet ~0,08 V-ra.</p>
          </div>
        </div>
      `;
    }
  },

  "anemometer-section": {
    id: "anemometer-section",
    group: "mechanics",
    interactive: false,
    title: "DIY 3D nyomtatott anemométer metszeti felépítése (Node A)",
    category: "Mechanika · cad/diy_anemometer.scad",
    caption: "A forgórész esővédő szoknyája labirintusként fedi le a felső 608-2RS csapágyat. A két 6×3 mm-es mágnes alulról csúszik be a szoknyába (180°-ra), és kifelé néző A3144 szenzort kapcsol minden fél fordulatnál.",
    render() {
      return `
        <svg viewBox="0 0 900 364" class="tech-svg" role="img" aria-label="DIY 3D anemométer metszeti ábra">
          <!-- Center M8 Shaft -->
          <rect x="434" y="54" width="22" height="264" rx="2" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="1.8"/>
          <line x1="445" y1="36" x2="445" y2="334" stroke="var(--muted)" stroke-width="1" stroke-dasharray="6 4"/>

          <!-- Top M8 Locknut -->
          <rect x="422" y="60" width="46" height="16" rx="3" fill="var(--diag-warn)" stroke="var(--ink)" stroke-width="1.4"/>
          <text x="530" y="52" class="svg-mono-bold">M8 önzáró anya (felső anyafészek)</text>
          <path d="M 472 68 L 510 50 L 524 50" fill="none" stroke="var(--muted)" stroke-width="1.2"/>

          <!-- Rotor Hub + Skirt -->
          <path d="M 342 76 L 548 76 L 548 218 L 520 218 L 520 120 L 464 120 L 464 134 L 426 134 L 426 120 L 370 120 L 370 218 L 342 218 Z"
                fill="var(--diag-zone-logic)" stroke="var(--diag-logic)" stroke-width="2"/>

          <!-- Cup Arms left and right -->
          <rect x="216" y="84" width="126" height="18" rx="3" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="1.8"/>
          <path d="M 160 93 A 32 32 0 1 1 216 93" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
          <text x="188" y="38" text-anchor="middle" class="svg-mono-bold">3× cup_arm (120°)</text>
          <line x1="188" y1="44" x2="188" y2="56" stroke="var(--muted)" stroke-width="1.2"/>

          <rect x="548" y="84" width="126" height="18" rx="3" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="1.8"/>
          <path d="M 674 93 A 32 32 0 1 0 730 93" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
          <text x="702" y="148" text-anchor="middle" class="svg-sub-ink">R = 65 mm kanálközép</text>

          <!-- 2 Magnets inside skirt -->
          <rect x="362" y="174" width="10" height="24" rx="2" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.2"/>
          <rect x="518" y="174" width="10" height="24" rx="2" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.2"/>

          <!-- Stator Housing -->
          <path d="M 384 136 L 506 136 L 506 284 L 552 284 L 552 304 L 338 304 L 338 284 L 384 284 Z"
                fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2"/>

          <!-- Upper 608 Bearing -->
          <rect x="404" y="136" width="30" height="28" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
          <rect x="456" y="136" width="30" height="28" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
          <line x1="404" y1="136" x2="434" y2="164" stroke="var(--muted)" stroke-width="1"/>
          <line x1="456" y1="136" x2="486" y2="164" stroke="var(--muted)" stroke-width="1"/>

          <!-- Lower 608 Bearing -->
          <rect x="404" y="276" width="30" height="28" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
          <rect x="456" y="276" width="30" height="28" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
          <line x1="404" y1="276" x2="434" y2="304" stroke="var(--muted)" stroke-width="1"/>
          <line x1="456" y1="276" x2="486" y2="304" stroke="var(--muted)" stroke-width="1"/>

          <!-- A3144 Sensor in stator outer pocket -->
          <rect x="496" y="176" width="10" height="20" rx="2" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.2"/>
          <line x1="501" y1="196" x2="501" y2="304" stroke="var(--diag-safe)" stroke-width="2" stroke-dasharray="3 2"/>

          <!-- Bottom M8 Locknut + Washer -->
          <rect x="420" y="306" width="50" height="14" rx="3" fill="var(--diag-warn)" stroke="var(--ink)" stroke-width="1.4"/>

          <!-- Callouts Left -->
          <text x="26" y="152" class="svg-mono-bold">2× 608-2RS csapágy</text>
          <text x="26" y="168" class="svg-sub">zsír kiöblítve + 1 csepp műszerolaj</text>
          <line x1="204" y1="148" x2="400" y2="148" stroke="var(--muted)" stroke-width="1.2"/>

          <text x="26" y="210" class="svg-mono-bold" style="fill:var(--diag-power)">2× Ø6×3 mm mágnes (180°)</text>
          <text x="26" y="226" class="svg-sub">megjelölt oldal BEFELÉ néz!</text>
          <line x1="234" y1="206" x2="358" y2="188" stroke="var(--diag-power)" stroke-width="1.2"/>

          <text x="26" y="296" class="svg-mono-bold">Alsó rögzítőperem</text>
          <text x="26" y="312" class="svg-sub">4× M4 furat + 1,5 mm légrés</text>
          <line x1="176" y1="292" x2="334" y2="292" stroke="var(--muted)" stroke-width="1.2"/>

          <!-- Callouts Right -->
          <text x="588" y="190" class="svg-mono-bold" style="fill:var(--diag-safe)">A3144 Hall szenzor</text>
          <text x="588" y="206" class="svg-sub">feliratos oldal KIFELÉ · szilikonnal kiöntve</text>
          <line x1="582" y1="186" x2="508" y2="186" stroke="var(--diag-safe)" stroke-width="1.2"/>

          <text x="588" y="248" class="svg-mono-bold" style="fill:var(--diag-logic)">Labirintus esővédő szoknya</text>
          <text x="588" y="264" class="svg-sub">az eső nem jut a felső csapágyba</text>
          <line x1="582" y1="244" x2="548" y2="212" stroke="var(--diag-logic)" stroke-width="1.2"/>

          <text x="588" y="316" class="svg-mono-bold">M8 menetes szár (~75 mm)</text>
          <text x="588" y="332" class="svg-sub">alsó anyát NE szorítsd rá a csapágyra!</text>
          <line x1="582" y1="312" x2="474" y2="312" stroke="var(--muted)" stroke-width="1.2"/>
        </svg>
      `;
    }
  },

  "coupler-mount": {
    id: "coupler-mount",
    group: "mechanics",
    interactive: false,
    title: "Gyorsan oldható motorbölcső, fém-megerősítés és kuplung (Node B)",
    category: "Mechanika · <15 mp kézi visszaállítás",
    caption: "A 10–25 Nm nyomatékot nem műanyag, hanem a 2× rozsdamentes U-bilincs, a 2× 20×3 mm-es laposvas és a kuplung belsejében lévő acél dugókulcs-betét + 5 mm-es R-stift viseli.",
    render() {
      return `
        <svg viewBox="0 0 920 356" class="tech-svg" role="img" aria-label="Gyorsan oldható motorbölcső és tengelykapcsoló oldalnézeti ábra">
          <!-- Center Umbrella Pole -->
          <rect x="34" y="24" width="116" height="248" rx="6" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2"/>
          <text x="92" y="62" text-anchor="middle" class="svg-title">Oszlop</text>
          <text x="92" y="80" text-anchor="middle" class="svg-sub">Ø76 mm vagy</text>
          <text x="92" y="96" text-anchor="middle" class="svg-sub">szögletes</text>

          <!-- Rubber strip -->
          <rect x="150" y="72" width="7" height="196" fill="var(--ink)"/>

          <!-- 2x Stainless U-Clamps -->
          <rect x="26" y="96" width="182" height="18" rx="4" fill="none" stroke="var(--diag-warn)" stroke-width="3"/>
          <rect x="26" y="226" width="182" height="18" rx="4" fill="none" stroke="var(--diag-warn)" stroke-width="3"/>

          <!-- Pole Saddle -->
          <rect x="157" y="72" width="54" height="196" rx="6" fill="var(--diag-zone-logic)" stroke="var(--diag-logic)" stroke-width="2"/>
          <rect x="188" y="72" width="10" height="196" fill="var(--diag-power)" opacity="0.85"/>

          <text x="148" y="302" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">pole_saddle</text>
          <text x="148" y="319" text-anchor="middle" class="svg-sub">+ 2× 20×3mm laposvas + 2× U-bilincs</text>
          <line x1="184" y1="270" x2="174" y2="288" stroke="var(--diag-logic)" stroke-width="1.2"/>

          <!-- Umbrella Crank Shaft protruding -->
          <rect x="150" y="158" width="150" height="24" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
          <text x="92" y="164" text-anchor="middle" class="svg-mono-bold">Ernyő</text>
          <text x="92" y="180" text-anchor="middle" class="svg-mono-bold">tengely →</text>

          <!-- 4x M6 Wingnut / Quick bolts -->
          <line x1="168" y1="118" x2="268" y2="118" stroke="var(--ink)" stroke-width="3"/>
          <rect x="258" y="109" width="14" height="18" rx="3" fill="var(--diag-warn)" stroke="var(--ink)"/>
          <line x1="168" y1="222" x2="268" y2="222" stroke="var(--ink)" stroke-width="3"/>
          <rect x="258" y="213" width="14" height="18" rx="3" fill="var(--diag-warn)" stroke="var(--ink)"/>

          <!-- Rain Hood on top -->
          <path d="M 211 50 L 664 50 L 664 110 L 652 110 L 652 62 L 223 62 L 223 116 L 211 116 Z"
                fill="var(--surface-alt)" stroke="var(--muted)" stroke-width="1.6"/>
          <text x="438" y="39" text-anchor="middle" class="svg-mono-bold">rain_hood (eső- és napvédő tető)</text>

          <!-- Motor Cradle -->
          <path d="M 211 88 L 238 88 L 238 252 L 211 252 Z" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
          <path d="M 436 88 L 464 88 L 464 252 L 436 252 Z" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
          <line x1="238" y1="96" x2="436" y2="96" stroke="var(--diag-power)" stroke-width="2" stroke-dasharray="5 3"/>
          <line x1="238" y1="244" x2="436" y2="244" stroke="var(--diag-power)" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="342" y="274" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">motor_cradle</text>
          <text x="342" y="290" text-anchor="middle" class="svg-sub">(oldalsó rombusz ablak az R-stiftnek)</text>

          <!-- Encoder Coupler + Metal Insert -->
          <rect x="282" y="138" width="134" height="64" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
          <rect x="286" y="146" width="60" height="48" rx="3" fill="var(--surface-alt)" stroke="var(--diag-warn)" stroke-width="2"/>
          <rect x="358" y="118" width="24" height="104" rx="4" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
          <rect x="364" y="120" width="12" height="8" fill="var(--diag-power)"/>
          <rect x="364" y="212" width="12" height="8" fill="var(--diag-power)"/>

          <!-- Quick release R-pin -->
          <line x1="316" y1="112" x2="316" y2="228" stroke="var(--diag-safe)" stroke-width="4" stroke-linecap="round"/>
          <circle cx="316" cy="108" r="7" fill="none" stroke="var(--diag-safe)" stroke-width="2.5"/>

          <!-- Hall Pickup Sensor -->
          <rect x="354" y="88" width="32" height="18" rx="3" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.3"/>
          <text x="370" y="80" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">A3144 (2–3mm)</text>

          <!-- Motor D-shaft -->
          <rect x="416" y="160" width="64" height="20" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="1.8"/>

          <!-- 24V Worm-Gear Motor -->
          <rect x="464" y="106" width="178" height="128" rx="12" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
          <text x="553" y="156" text-anchor="middle" class="svg-title">24 V Csigahajtóműves</text>
          <text x="553" y="176" text-anchor="middle" class="svg-title">DC Motor</text>
          <text x="553" y="198" text-anchor="middle" class="svg-mono">80–120 W · 30–50 RPM</text>
          <text x="553" y="216" text-anchor="middle" class="svg-sub">20–35 Nm · 3–4× M6 csavar</text>

          <!-- Right callout box: Quick manual release -->
          <rect x="682" y="106" width="218" height="162" rx="10" fill="var(--surface-alt)" stroke="var(--diag-safe)" stroke-width="1.6"/>
          <text x="791" y="132" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">GYORS KÉZI VISSZAÁLLÁS</text>
          <text x="698" y="158" class="svg-sub-ink">1. Ø5 mm R-stift kihúzása</text>
          <text x="698" y="180" class="svg-sub-ink">2. M6 szárnyascsavarok oldása</text>
          <text x="698" y="202" class="svg-sub-ink">3. Motorblokk lehúzása</text>
          <text x="698" y="224" class="svg-sub-ink">4. Gyári 21 cm tekerőkar</text>
          <text x="698" y="242" class="svg-sub-ink">    visszatehető (&lt; 15 mp!)</text>

          <!-- Bottom label for R-pin -->
          <text x="556" y="312" class="svg-mono-bold" style="fill:var(--diag-safe)">↑ Ø5 mm acél R-stift + fém dugókulcs-betét</text>
          <text x="556" y="329" class="svg-sub">és 6 mágneses enkóder tárcsa (2× M5 hernyócsavar)</text>
          <line x1="318" y1="230" x2="548" y2="308" stroke="var(--diag-safe)" stroke-width="1.2" stroke-dasharray="4 3"/>
        </svg>
      `;
    }
  }
});
