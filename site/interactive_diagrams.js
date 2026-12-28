// =============================================================================
// Interaktív, kezdőbarát műszaki ábrák és szimulátorok – petjahn/electronics
// =============================================================================
// Külön modulban definiált 4 interaktív vizuális segédlet:
//   1. system-simulator    – Élő szél- és napernyő-szimulátor
//   2. pole-assembly-steps – 6 lépéses interaktív oszlop-összeállítás
//   3. box-layout          – Kattintható IP65 vezérlődoboz (belseje / fedél)
//   4. buck-shunt-guide    – 24V→5V Buck trimmer + INA226 sönt átalakítás

(function () {
  window.ELECTRONICS_DIAGRAMS = window.ELECTRONICS_DIAGRAMS || {};

  // ---------------------------------------------------------------------------
  // 1. ÉLŐ SZÉL- ÉS NAPERNYŐ-SZIMULÁTOR (Teljes rendszer érthetően)
  // ---------------------------------------------------------------------------
  window.ELECTRONICS_DIAGRAMS["system-simulator"] = {
    id: "system-simulator",
    group: "beginner",
    interactive: true,
    title: "Hogyan működik az egész rendszer? (Élő szimulátor)",
    category: "Interaktív · Próbáld ki a csúszkát és a gombokat!",
    caption: "Húzd a szélsebesség csúszkát vagy próbáld ki a gombokat! Rögtön látod, hogyan beszélget a tetőn lévő szélmérő (Node A) Wi-Fi-n a napernyővel (Node B), mikor kapcsolnak a mágneses végállások, és mikor zár be automatikusan vihar vagy jelvesztés esetén.",
    render() {
      return `
        <div class="sim-root" data-sim="system">
          <div class="sim-controls-bar">
            <div class="sim-slider-group">
              <label for="sim-wind-range">
                <span>Szélsebesség (Node A):</span>
                <strong class="sim-val-badge" data-sim-wind-txt>10 km/h</strong>
              </label>
              <input id="sim-wind-range" type="range" min="0" max="45" value="10" step="1" data-sim-wind-range>
              <div class="sim-scale-marks">
                <span>0 · Szélcsend</span>
                <span style="color:var(--diag-warn)">25 · Tartós határ</span>
                <span style="color:var(--diag-power)">35+ · Lökés!</span>
              </div>
            </div>

            <div class="sim-btn-cluster">
              <button type="button" class="sim-btn sim-btn-open" data-sim-cmd="open">Nyitás</button>
              <button type="button" class="sim-btn sim-btn-stop" data-sim-cmd="stop">STOP</button>
              <button type="button" class="sim-btn sim-btn-close" data-sim-cmd="close">Zárás</button>
              <button type="button" class="sim-btn" data-sim-cmd="gust">Széllökés (38 km/h)</button>
              <button type="button" class="sim-btn" data-sim-cmd="offline">Szélmérő offline</button>
              <button type="button" class="sim-btn" data-sim-cmd="sunset">Naplemente</button>
              <button type="button" class="sim-btn" data-sim-cmd="reset">Alaphelyzet</button>
            </div>
          </div>

          <svg viewBox="0 0 940 388" class="tech-svg" role="img" aria-label="Interaktív napernyő-automatizálás rendszer szimulátor">
            <!-- Sky / environment backdrop -->
            <rect x="12" y="12" width="916" height="364" rx="14" fill="var(--surface-alt)" stroke="var(--border)" data-sim-sky/>
            <!-- Ground line -->
            <line x1="28" y1="342" x2="912" y2="342" stroke="var(--border-strong)" stroke-width="2"/>

            <!-- Sun / Sunset indicator -->
            <circle cx="868" cy="54" r="20" fill="var(--diag-warn)" opacity="0.85" data-sim-sun/>
            <text x="868" y="90" text-anchor="middle" class="svg-mono" data-sim-time>14:30 · Nappal</text>

            <!-- House roofline + Node A Anemometer -->
            <path d="M 30 342 L 30 194 L 204 194 L 204 342 Z" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.6"/>
            <polygon points="20,196 117,138 214,196" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="1.6"/>
            <text x="117" y="228" text-anchor="middle" class="svg-title">Ház / Eresz</text>
            <text x="117" y="246" text-anchor="middle" class="svg-sub">5V USB táp</text>

            <!-- Node A Labels well above spinning rotor -->
            <text x="117" y="34" text-anchor="middle" class="svg-mono-bold">Node A · Szélmérő</text>
            <text x="117" y="50" text-anchor="middle" class="svg-mono" data-sim-nodea-hz>2,4 Hz · 10 km/h</text>

            <!-- Node A Mast & Spinning Rotor (centered at y=86, radius=24 -> top at y=62, clear gap!) -->
            <line x1="117" y1="138" x2="117" y2="86" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>
            <rect x="104" y="106" width="26" height="22" rx="4" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="1.6"/>
            <text x="117" y="121" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">A</text>
            <g class="sim-rotor" data-sim-rotor style="transform-origin: 117px 86px;">
              <line x1="93" y1="86" x2="141" y2="86" stroke="var(--diag-power)" stroke-width="3"/>
              <circle cx="93" cy="86" r="6" fill="var(--diag-power)"/>
              <circle cx="141" cy="86" r="6" fill="var(--diag-power)"/>
              <circle cx="117" cy="86" r="5" fill="var(--ink)"/>
            </g>

            <!-- Wi-Fi Router in the middle -->
            <rect x="260" y="138" width="120" height="58" rx="9" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="1.6"/>
            <text x="320" y="162" text-anchor="middle" class="svg-title">Wi-Fi Router</text>
            <text x="320" y="180" text-anchor="middle" class="svg-mono">UDP 2 mp-enként</text>

            <!-- Radio link A -> Router -->
            <path d="M 140 112 Q 204 106 258 154" fill="none" stroke="var(--diag-logic)" stroke-width="2" stroke-dasharray="5 4" data-sim-link-a/>
            <circle cx="204" cy="120" r="5" fill="var(--diag-logic)" data-sim-pkt-a/>

            <!-- Radio link Router -> Node B -->
            <path d="M 380 166 Q 436 166 476 226" fill="none" stroke="var(--diag-logic)" stroke-width="2" stroke-dasharray="5 4" data-sim-link-b/>
            <circle cx="436" cy="184" r="5" fill="var(--diag-logic)" data-sim-pkt-b/>

            <!-- Telegram / Phone indicator -->
            <rect x="236" y="236" width="168" height="76" rx="10" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" data-sim-phone-box/>
            <text x="320" y="259" text-anchor="middle" class="svg-mono-bold">Telefon &amp; Telegram</text>
            <text x="320" y="278" text-anchor="middle" class="svg-sub-ink" data-sim-phone-line1>http://napernyo.local</text>
            <text x="320" y="297" text-anchor="middle" class="svg-mono" data-sim-phone-line2>Állapot: Nyitva (100%)</text>
            <line x1="320" y1="196" x2="320" y2="236" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="3 3"/>

            <!-- 6x6 m Patio Umbrella (Node B) -->
            <rect x="572" y="328" width="96" height="14" rx="3" fill="var(--ink)"/>
            <rect x="613" y="106" width="14" height="222" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>

            <!-- Umbrella Canopy -->
            <g data-sim-canopy>
              <polygon points="620,66 432,126 808,126" fill="var(--surface)" stroke="var(--ink)" stroke-width="2" data-sim-canopy-poly/>
              <line x1="620" y1="66" x2="508" y2="126" stroke="var(--border-strong)" stroke-width="1.3" data-sim-rib-l/>
              <line x1="620" y1="66" x2="732" y2="126" stroke="var(--border-strong)" stroke-width="1.3" data-sim-rib-r/>
            </g>

            <!-- Endstop sensors on pole -->
            <rect x="628" y="138" width="14" height="12" rx="2" fill="var(--diag-safe)" data-sim-end-open/>
            <text x="648" y="148" class="svg-mono" style="fill:var(--diag-safe)">ENDSTOP_OPEN (100%)</text>

            <rect x="628" y="210" width="14" height="12" rx="2" fill="var(--muted)" data-sim-end-close/>
            <text x="648" y="220" class="svg-mono">ENDSTOP_CLOSE (0%)</text>

            <!-- Moving Slider + Magnet -->
            <rect x="607" y="139" width="26" height="10" rx="3" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.2" data-sim-slider/>

            <!-- Motor + Control Box (Node B, widened for clean padding) -->
            <rect x="470" y="232" width="136" height="68" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8" data-sim-box/>
            <text x="538" y="254" text-anchor="middle" class="svg-mono-bold">Node B · ESP32</text>
            <text x="538" y="272" text-anchor="middle" class="svg-sub" data-sim-motor-txt>Motor áll · 0,0 A</text>
            <text x="538" y="289" text-anchor="middle" class="svg-mono" data-sim-enc-txt>Enkóder: 270 / 270</text>

            <!-- Buzzer waves cleanly to the left of Node B -->
            <g data-sim-buzzer style="opacity:0">
              <circle cx="456" cy="242" r="8" fill="none" stroke="var(--diag-warn)" stroke-width="2"/>
              <circle cx="456" cy="242" r="15" fill="none" stroke="var(--diag-warn)" stroke-width="1.5" stroke-dasharray="3 3"/>
              <text x="456" y="218" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-warn)">BÍP-BÍP! (3 mp)</text>
            </g>

            <!-- Live status ribbon at bottom right (wider for zero clipping!) -->
            <rect x="636" y="246" width="278" height="78" rx="9" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
            <text x="650" y="269" class="svg-mono-bold" data-sim-badge style="fill:var(--diag-safe)">● KÉSZENLÉT · NYITVA (100%)</text>
            <text x="650" y="290" class="svg-sub-ink" data-sim-explain1>Minden rendben, a szél gyenge.</text>
            <text x="650" y="309" class="svg-sub" data-sim-explain2>Húzd 25 km/h fölé a szél csúszkát!</text>
          </svg>
        </div>
      `;
    }
  };

  // ---------------------------------------------------------------------------
  // 2. 6 LÉPÉSES INTERAKTÍV OSZLOP-ÖSSZEÁLLÍTÁS (Miből lesz a nagy egész?)
  // ---------------------------------------------------------------------------
  window.ELECTRONICS_DIAGRAMS["pole-assembly-steps"] = {
    id: "pole-assembly-steps",
    group: "mechanics",
    interactive: true,
    title: "Az oszlop összeállítása lépésről lépésre (Interaktív rétegző)",
    category: "Interaktív · Léptesd végig a 6 szerelési fázist!",
    caption: "Kattints a lépésekre (1 → 6), és nézd meg, milyen sorrendben kerülnek fel az elemek a napernyő oszlopára! A 6. lépés megmutatja a 15 másodperces kézi visszaállítást is.",
    steps: [
      {
        num: 1,
        short: "1. Alap & gumi",
        title: "1. lépés: Gyári kar levétele és csúszásgátló gumicsík",
        text: "Tekerd be kézzel teljesen zárt helyzetbe az ernyőt, vedd le a gyári 21 cm-es tekerőkart, és tekerj vékony gumicsíkot (pl. régi kerékpárbelső) az oszlopra a bilincsek alá. Így a 25 Nm nyomaték biztosan nem tudja elfordítani a konzolt a sima festett csövön."
      },
      {
        num: 2,
        short: "2. Oszlopnyereg",
        title: "2. lépés: Fém-megerősített oszlopnyereg (pole_saddle) felbilincselése",
        text: "A 3D nyomtatott pole_saddle belsejébe előre becsúsztatott 2× 20×3 mm-es laposvas és 4× M6 anya viseli a terhelést. Illeszd pontosan a tekerőtengely közepére, majd húzd meg egyenletesen a 2 db rozsdamentes U-bilincset!"
      },
      {
        num: 3,
        short: "3. Motor & kuplung",
        title: "3. lépés: Motorbölcső, dugókulcs-kuplung, R-stift és esővédő",
        text: "Csúsztasd rá a motor_cradle + 24V motor blokkot a tengelyre és a 4 db M6 csavarra. A bölcső oldalsó rombusz ablakán át dugd be a Ø5 mm-es acél R-stiftet (biztosító-csapszeg), majd tedd felülre a rain_hood esővédő tetőt és húzd meg a szárnyascsavarokat!"
      },
      {
        num: 4,
        short: "4. Végállások",
        title: "4. lépés: Csúszka mágnes és 2× A3144 Hall végállás",
        text: "Rögzítsd a slider_magnet_clip mágnest a mozgó csúszkára. Tekerd kézzel az ernyőt 1–2 fordulattal a kemény ütközés ELŐTTIG (előbb zárva, majd nyitva), és rögzítsd oda a 2 db vízálló endstop_pole_holder szenzort 3–8 mm légréssel!"
      },
      {
        num: 5,
        short: "5. Doboz & kábelek",
        title: "5. lépés: IP65 vezérlődoboz, 24V táp és csepphurkok",
        text: "Rögzítsd a vezérlődobozt mellmagasságba a csatlakozókkal SZIGORÚAN LEFELÉ! A vastag motorvezetéket legalább 5–10 cm-rel távolabb (az oszlop másik oldalán) vezesd a szenzorkábelektől, és minden dugó előtt hagyj lefelé lógó U-alakú csepphurkot!"
      },
      {
        num: 6,
        short: "6. Kézi mód (<15mp)",
        title: "6. lépés (Bónusz): Gyors kézi visszaállítás áramszünet vagy téliesítés esetén",
        text: "Húzd ki a Ø5 mm R-stiftet, tekerd le a szárnyascsavarokat, húzd le a motorblokkot és bontsd az IP67 gyorscsatlakozókat! A gyári 21 cm-es kézi tekerőkar 15 másodperc alatt visszatehető, az elektronika pedig bevihető száraz helyre télre."
      }
    ],
    render() {
      const btns = this.steps
        .map(
          (s, idx) =>
            `<button type="button" class="step-pill ${idx === 0 ? "active" : ""}" data-pole-step="${s.num}">${s.short}</button>`
        )
        .join("");

      return `
        <div class="stepper-root" data-sim="pole-steps">
          <div class="step-pills-bar" role="tablist" aria-label="Oszlop szerelési lépések">
            ${btns}
          </div>

          <svg viewBox="0 0 920 378" class="tech-svg" role="img" aria-label="Napernyő oszlop szerelési rétegek ábra">
            <!-- Ground + Base -->
            <line x1="40" y1="350" x2="880" y2="350" stroke="var(--border-strong)" stroke-width="2"/>
            <rect x="242" y="332" width="136" height="18" rx="4" fill="var(--ink)"/>

            <!-- Bare Pole (always visible: Step 1+) -->
            <rect x="292" y="24" width="36" height="308" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2"/>
            <!-- Crank shaft stub -->
            <rect x="328" y="168" width="36" height="12" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>
            <text x="274" y="42" text-anchor="end" class="svg-mono-bold">Középoszlop</text>

            <!-- Layer 1: Anti-slip rubber strip -->
            <g data-pole-layer="1">
              <rect x="328" y="130" width="6" height="88" fill="var(--ink)"/>
              <text x="274" y="150" text-anchor="end" class="svg-sub-ink">Csúszásgátló gumicsík</text>
              <line x1="280" y1="146" x2="326" y2="146" stroke="var(--muted)" stroke-width="1.2"/>
            </g>

            <!-- Layer 2: Pole saddle + U-clamps + flat bar -->
            <g data-pole-layer="2" style="opacity:0.15">
              <rect x="284" y="142" width="76" height="10" rx="3" fill="none" stroke="var(--diag-warn)" stroke-width="2.6"/>
              <rect x="284" y="196" width="76" height="10" rx="3" fill="none" stroke="var(--diag-warn)" stroke-width="2.6"/>
              <rect x="334" y="132" width="26" height="84" rx="4" fill="var(--diag-zone-logic)" stroke="var(--diag-logic)" stroke-width="2"/>
              <rect x="348" y="132" width="5" height="84" fill="var(--diag-power)"/>
              <text x="274" y="184" text-anchor="end" class="svg-mono-bold" style="fill:var(--diag-warn)">2× U-bilincs</text>
              <text x="274" y="200" text-anchor="end" class="svg-sub">+ pole_saddle + laposvas</text>
            </g>

            <!-- Layer 3: Motor cradle + Motor + Coupler + R-pin + Rain hood -->
            <g data-pole-layer="3" style="opacity:0.15">
              <path d="M 360 124 L 548 124 L 548 148 L 540 148 L 540 132 L 368 132 L 368 152 L 360 152 Z" fill="var(--surface-alt)" stroke="var(--muted)" stroke-width="1.5"/>
              <rect x="360" y="140" width="78" height="68" rx="5" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="1.8"/>
              <rect x="372" y="160" width="52" height="28" rx="4" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/>
              <line x1="386" y1="150" x2="386" y2="198" stroke="var(--diag-safe)" stroke-width="3.5" stroke-linecap="round"/>
              <rect x="438" y="144" width="98" height="60" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
              <text x="487" y="170" text-anchor="middle" class="svg-mono-bold">24V Motor</text>
              <text x="487" y="187" text-anchor="middle" class="svg-sub">20–35 Nm</text>
              <text x="556" y="140" class="svg-mono-bold" style="fill:var(--diag-power)">← rain_hood + motor_cradle</text>
              <text x="556" y="156" class="svg-sub">+ dugókulcs kuplung + Ø5 mm R-stift</text>
            </g>

            <!-- Layer 4: Moving slider + 2x Hall Endstops (positioned cleanly above rain_hood!) -->
            <g data-pole-layer="4" style="opacity:0.15">
              <rect x="328" y="34" width="22" height="16" rx="3" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.2"/>
              <text x="362" y="46" class="svg-mono-bold" style="fill:var(--diag-safe)">ENDSTOP_OPEN (1–2 ford. ütközés előtt)</text>
              <rect x="282" y="62" width="56" height="14" rx="4" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.5"/>
              <text x="272" y="73" text-anchor="end" class="svg-mono-bold" style="fill:var(--diag-power)">Csúszka + mágnes →</text>
              <rect x="328" y="84" width="22" height="16" rx="3" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.2"/>
              <text x="362" y="96" class="svg-mono-bold" style="fill:var(--diag-safe)">ENDSTOP_CLOSE (zárt pozíció)</text>
            </g>

            <!-- Layer 5: Control box + 24V PSU + Separated Cables + Drip loops -->
            <g data-pole-layer="5" style="opacity:0.15">
              <rect x="156" y="218" width="128" height="78" rx="8" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="2"/>
              <text x="220" y="242" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">IP65 Vezérlődoboz</text>
              <text x="220" y="260" text-anchor="middle" class="svg-sub">Nyit · STOP · Zár</text>
              <text x="220" y="279" text-anchor="middle" class="svg-mono">IP67 dugók ALUL ↓</text>
              <path d="M 184 296 C 184 320, 204 320, 204 308 L 204 320 L 420 320" fill="none" stroke="var(--diag-power)" stroke-width="2.5"/>
              <path d="M 248 296 C 248 318, 270 318, 270 304 L 270 258 L 340 258 L 340 50" fill="none" stroke="var(--diag-safe)" stroke-width="1.8" stroke-dasharray="4 3"/>
              <rect x="420" y="302" width="144" height="42" rx="6" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="1.8"/>
              <text x="492" y="321" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">24V IP67 Tápegység</text>
              <text x="492" y="336" text-anchor="middle" class="svg-sub">védett helyen · FI-relé</text>
              <text x="148" y="326" text-anchor="end" class="svg-mono" style="fill:var(--diag-logic)">Csepphurok (U-ív) →</text>
            </g>

            <!-- Layer 6: Manual crank fallback mode (clean separation from callout box!) -->
            <g data-pole-layer="6" style="display:none">
              <path d="M 364 174 L 414 174 L 414 242 L 448 242" fill="none" stroke="var(--diag-safe)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="442" y="234" width="38" height="16" rx="6" fill="var(--ink)"/>
              <!-- Label cleanly below/right of crank handle, zero collision with top-right box -->
              <text x="494" y="242" class="svg-mono-bold" style="fill:var(--diag-safe)">← Gyári 21 cm kézi tekerőkar</text>
              <text x="494" y="260" class="svg-sub">R-stift ki + szárnyascsavar le → motor levehető!</text>
              <!-- Detached motor callout box positioned cleanly top-right -->
              <rect x="618" y="102" width="268" height="114" rx="10" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="1.6" stroke-dasharray="5 4"/>
              <text x="752" y="130" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">TÉLIESÍTÉS / KÉZI MÓD</text>
              <text x="752" y="154" text-anchor="middle" class="svg-sub-ink">• Motorblokk + doboz bevihető</text>
              <text x="752" y="174" text-anchor="middle" class="svg-sub-ink">• IP67 csatlakozók lezárhatók</text>
              <text x="752" y="194" text-anchor="middle" class="svg-sub-ink">• Oszlopnyereg kint maradhat</text>
            </g>

            <!-- Info panel right side (Steps 1-5) -->
            <g data-pole-sideinfo>
              <rect x="604" y="204" width="286" height="122" rx="10" fill="var(--surface)" stroke="var(--border-strong)"/>
              <text x="620" y="230" class="svg-mono-bold" style="fill:var(--accent)">MIT LÁTSZ MOST?</text>
              <text x="620" y="254" class="svg-sub-ink">• Sötét elemek: már felszerelve</text>
              <text x="620" y="275" class="svg-sub-ink">• Halvány elemek: későbbi lépés</text>
              <text x="620" y="301" class="svg-mono">Tipp: a 6. lépés a &lt;15 mp kézi mód!</text>
            </g>
          </svg>

          <div class="pin-inspector" aria-live="polite">
            <span class="pin-inspector-tag" data-pole-badge>1 / 6 lépés</span>
            <div class="pin-inspector-body">
              <strong data-pole-title style="display:block;margin-bottom:4px">1. lépés: Gyári kar levétele és csúszásgátló gumicsík</strong>
              <p class="pin-inspector-text" data-pole-desc>Tekerd be kézzel teljesen zárt helyzetbe az ernyőt, vedd le a gyári 21 cm-es tekerőkart, és tekerj vékony gumicsíkot (pl. régi kerékpárbelső) az oszlopra a bilincsek alá. Így a 25 Nm nyomaték biztosan nem tudja elfordítani a konzolt a sima festett csövön.</p>
            </div>
          </div>
        </div>
      `;
    }
  };

  // ---------------------------------------------------------------------------
  // 3. IP65 VEZÉRLŐDOBOZ KATTINTHATÓ BELSŐ ELRENDEZÉSE (Belseje / Fedél)
  // ---------------------------------------------------------------------------
  window.ELECTRONICS_DIAGRAMS["box-layout"] = {
    id: "box-layout",
    group: "electronics",
    interactive: true,
    title: "IP65 vezérlődoboz röntgen-nézet (Kattints bármelyik modulra!)",
    category: "Interaktív · 150×110×70 mm doboz + electronics_tray",
    caption: "A doboz bal oldalán fut a nagyáramú 24 V (motor, Buck, biztosíték), a jobb oldalán az érzékeny 3,3 V elektronika (ESP32, INA226). Minden csatlakozó szigorúan a doboz ALJÁN lép ki, hogy az eső ne folyhasson be!",
    parts: {
      bts: {
        tag: "BTS7960 (Bal felső)",
        text: "43 A-es H-híd motorvezérlő. A vastag kék csavaros sorkapcsa (B+, B-, M+, M-) nézzen LEFELÉ a csatlakozók irányába! A kis tüskesor 8 lábáról mennek a vékony vezérlő szálak az ESP32-re (RPWM, LPWM, R_EN+L_EN + 10 kΩ pull-down GND-re)."
      },
      esp: {
        tag: "ESP32 DevKit V1 (Jobb felső)",
        text: "A rendszer agya. Úgy csavarozd fel, hogy a Wi-Fi antenna felfelé nézzen (távol a motor vastag kábeleitől!), az USB csatlakozóhoz pedig kényelmesen hozzáférj. Programozáskor mindig legyen kihúzva a 24 V táp!"
      },
      buck: {
        tag: "24V → 5V Buck (Bal alsó)",
        text: "Min. 36 V bemenetű step-down tápegység (pl. LM2596HV / Mini560 5V). KÖTELEZŐ: mielőtt az OUT+ szálat az ESP32 VIN lábára kötöd, multiméterrel állítsd pontosan 5,00 V-ra!"
      },
      ina: {
        tag: "INA226 + 20A/75mV sönt (Jobb alsó)",
        text: "A motor áramát méri I2C-n (SDA=GPIO21, SCL=GPIO22, táp=3,3V!). A gyári kis R100 (0,1 Ω) ellenállást távolítsd el a lapkáról, és a külső 20A/75mV fém sönt vékony mérőcsavarjait kösd a V+/V- pontokra!"
      },
      wago: {
        tag: "WAGO 221 + 20A Biztosíték + TVS",
        text: "Két 5-ös WAGO 221 karos sorkapocs: az egyik a közös csillagpontos GND (ide fut be a 24V−, Buck−, BTS7960− és ESP32 GND), a másik a biztosíték utáni +24V elosztó az SMBJ28CA TVS diódával és az 1000 µF/50V elkóval."
      },
      glands: {
        tag: "IP67 SP16 csatlakozók (DOBOZ ALJA!)",
        text: "Soha ne fúrj lyukat a doboz tetejére vagy oldalára! Alulra kerül: 1) 2 pólusú 15A tápcsatlakozó (+24V/GND), 2) 2 pólusú 15A motorcsatlakozó (M+/M−), 3) 4 pólusú végállás-csatlakozó, 4) enkóder tömszelence + csipogó hangnyílása."
      },
      btn_open: {
        tag: "IP65 Nyitás gomb (Kék/Zöld)",
        text: "12 vagy 16 mm-es vízálló pillanatkapcsoló (NO). Egyik lába közös GND-re, másik a GPIO 16-ra megy (+ 10 kΩ pull-up 3,3V-ra + 100 nF kondi GND-re)."
      },
      btn_stop: {
        tag: "IP65 Vész-STOP gomb (Piros, középen!)",
        text: "Azonnal leállítja a motort bármilyen művelet közben (GPIO 4). Legyen középen és feltűnő piros, hogy első éles tesztnél azonnal elérd!"
      },
      btn_close: {
        tag: "IP65 Zárás gomb (Sárga/Fekete)",
        text: "Elindítja a zárást (GPIO 17). Nyitás/zárás közben bármelyik ellentétes gomb vagy a STOP megállítja a motort."
      },
      led: {
        tag: "Állapotjelző LED (GPIO 14)",
        text: "330 Ω soros ellenálláson keresztül kötve. Folyamatos vagy villogó fénnyel jelzi, hogy a rendszer él, Wi-Fi-re csatlakozott vagy hibát/szélzárat észlelt."
      }
    },
    render() {
      return `
        <div class="box-root" data-sim="box-layout">
          <div class="step-pills-bar">
            <button type="button" class="step-pill active" data-box-view="inside">Doboz belseje (electronics_tray)</button>
            <button type="button" class="step-pill" data-box-view="lid">Doboz fedele (IP65 gombok &amp; LED)</button>
          </div>

          <svg viewBox="0 0 920 400" class="tech-svg" role="img" aria-label="IP65 vezérlődoboz interaktív belső és fedél elrendezés">
            <!-- INSIDE VIEW -->
            <g data-box-panel="inside">
              <!-- Outer IP65 box -->
              <rect x="44" y="18" width="832" height="304" rx="18" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2.2"/>
              <!-- Inner 3D-printed tray -->
              <rect x="66" y="36" width="788" height="266" rx="12" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>

              <!-- Zone divider -->
              <line x1="452" y1="46" x2="452" y2="292" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="6 4"/>
              <text x="86" y="58" class="svg-zone-label" style="fill:var(--diag-power)">BAL OLDAL · 24 V NAGYÁRAM</text>
              <text x="470" y="58" class="svg-zone-label" style="fill:var(--diag-logic)">JOBB OLDAL · 3,3 V / 5 V LOGIKA</text>

              <!-- BTS7960 (Top Left) -->
              <g class="box-part" data-box-part="bts" tabindex="0" role="button">
                <rect x="86" y="74" width="206" height="106" rx="9" fill="var(--diag-zone-power)" stroke="var(--diag-power)" stroke-width="2"/>
                <text x="189" y="112" text-anchor="middle" class="svg-title">BTS7960 (IBT-2)</text>
                <text x="189" y="132" text-anchor="middle" class="svg-sub">43A H-híd + hűtőborda</text>
                <rect x="122" y="150" width="134" height="20" rx="4" fill="var(--surface)" stroke="var(--diag-power)"/>
                <text x="189" y="164" text-anchor="middle" class="svg-mono-bold">B+ · B- · M+ · M- ↓</text>
              </g>

              <!-- 24V->5V Buck (Bottom Left) -->
              <g class="box-part" data-box-part="buck" tabindex="0" role="button">
                <rect x="86" y="198" width="206" height="86" rx="9" fill="var(--surface-alt)" stroke="var(--diag-warn)" stroke-width="2"/>
                <text x="189" y="230" text-anchor="middle" class="svg-title">24V → 5V Buck</text>
                <text x="189" y="249" text-anchor="middle" class="svg-sub">min. 36V bemenetű</text>
                <text x="189" y="268" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-warn)">Állítsd 5,00 V-ra!</text>
              </g>

              <!-- WAGO + Fuse + TVS (Center strip) -->
              <g class="box-part" data-box-part="wago" tabindex="0" role="button">
                <rect x="312" y="74" width="122" height="210" rx="9" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="1.6"/>
                <text x="373" y="102" text-anchor="middle" class="svg-mono-bold">20A Bizt.</text>
                <rect x="330" y="112" width="86" height="26" rx="4" fill="var(--surface)" stroke="var(--diag-power)"/>
                <text x="373" y="129" text-anchor="middle" class="svg-mono" style="fill:var(--diag-power)">20A FUSE</text>
                <text x="373" y="162" text-anchor="middle" class="svg-mono-bold">TVS + 1000µF</text>
                <text x="373" y="178" text-anchor="middle" class="svg-sub">tüskevédelem</text>
                <rect x="330" y="200" width="86" height="30" rx="4" fill="var(--surface)" stroke="var(--diag-warn)"/>
                <text x="373" y="219" text-anchor="middle" class="svg-mono-bold">WAGO +24V</text>
                <rect x="330" y="240" width="86" height="30" rx="4" fill="var(--surface)" stroke="var(--ink)"/>
                <text x="373" y="259" text-anchor="middle" class="svg-mono-bold">WAGO GND</text>
              </g>

              <!-- ESP32 DevKit V1 (Top Right, wider with clean 2-line caption!) -->
              <g class="box-part" data-box-part="esp" tabindex="0" role="button">
                <rect x="472" y="74" width="362" height="106" rx="9" fill="var(--diag-zone-logic)" stroke="var(--diag-logic)" stroke-width="2"/>
                <text x="653" y="106" text-anchor="middle" class="svg-title">ESP32 DevKit V1 (WROOM-32)</text>
                <text x="653" y="128" text-anchor="middle" class="svg-sub">Wi-Fi antenna felfelé · USB szabadon elérhető</text>
                <text x="653" y="150" text-anchor="middle" class="svg-mono">GPIO27: 10kΩ pull-down · RC szűrők a lábakon</text>
              </g>

              <!-- INA226 + Shunt (Bottom Right) -->
              <g class="box-part" data-box-part="ina" tabindex="0" role="button">
                <rect x="472" y="198" width="362" height="86" rx="9" fill="var(--surface-alt)" stroke="var(--diag-safe)" stroke-width="2"/>
                <text x="653" y="228" text-anchor="middle" class="svg-title">INA226 + Külső 20A/75mV sönt</text>
                <text x="653" y="248" text-anchor="middle" class="svg-sub">I2C (SDA 21 / SCL 22 · 3,3V) · R100 eltávolítva!</text>
                <text x="653" y="267" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">High-side árammérés (mindkét irányban +)</text>
              </g>

              <!-- Bottom IP67 Connectors (generously padded!) -->
              <g class="box-part" data-box-part="glands" tabindex="0" role="button">
                <rect x="76" y="324" width="150" height="48" rx="6" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="2"/>
                <text x="151" y="345" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">1. 24V Táp</text>
                <text x="151" y="362" text-anchor="middle" class="svg-sub">SP16 2p · 15A</text>

                <rect x="246" y="324" width="166" height="48" rx="6" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="2"/>
                <text x="329" y="345" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">2. Motor M+/M-</text>
                <text x="329" y="362" text-anchor="middle" class="svg-sub">SP16 2p · 15A</text>

                <rect x="432" y="324" width="194" height="48" rx="6" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="2"/>
                <text x="529" y="345" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-safe)">3. Végállások</text>
                <text x="529" y="362" text-anchor="middle" class="svg-sub">SP16 4p · 3V3/GND/O/C</text>

                <rect x="646" y="324" width="196" height="48" rx="6" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="2"/>
                <text x="744" y="345" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-logic)">4. Enkóder &amp; Csipogó</text>
                <text x="744" y="362" text-anchor="middle" class="svg-sub">tömszelence + hangnyílás</text>
              </g>
            </g>

            <!-- LID VIEW -->
            <g data-box-panel="lid" style="display:none">
              <rect x="140" y="32" width="640" height="328" rx="22" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2.2"/>
              <text x="460" y="72" text-anchor="middle" class="svg-title">IP65 doboz fedél (kezelőfelület az oszlopon)</text>
              <text x="460" y="92" text-anchor="middle" class="svg-sub">Kattints bármelyik gombra a GPIO bekötéshez!</text>

              <!-- Open Button -->
              <g class="box-part" data-box-part="btn_open" tabindex="0" role="button">
                <circle cx="280" cy="198" r="46" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="3.5"/>
                <circle cx="280" cy="198" r="32" fill="var(--diag-logic)"/>
                <text x="280" y="203" text-anchor="middle" class="svg-mono-bold svg-on-accent">NYITÁS</text>
                <text x="280" y="268" text-anchor="middle" class="svg-mono">GPIO 16 · IP65 NO</text>
              </g>

              <!-- STOP Button -->
              <g class="box-part" data-box-part="btn_stop" tabindex="0" role="button">
                <circle cx="460" cy="198" r="52" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="4"/>
                <circle cx="460" cy="198" r="38" fill="var(--diag-power)"/>
                <text x="460" y="203" text-anchor="middle" class="svg-mono-bold svg-on-accent">STOP</text>
                <text x="460" y="276" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">GPIO 4 · VÉSZLEÁLLÍTÓ</text>
              </g>

              <!-- Close Button -->
              <g class="box-part" data-box-part="btn_close" tabindex="0" role="button">
                <circle cx="640" cy="198" r="46" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="3.5"/>
                <circle cx="640" cy="198" r="32" fill="var(--diag-safe)"/>
                <text x="640" y="203" text-anchor="middle" class="svg-mono-bold svg-on-accent">ZÁRÁS</text>
                <text x="640" y="268" text-anchor="middle" class="svg-mono">GPIO 17 · IP65 NO</text>
              </g>

              <!-- Status LED -->
              <g class="box-part" data-box-part="led" tabindex="0" role="button">
                <circle cx="448" cy="124" r="11" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.6"/>
                <text x="470" y="128" class="svg-mono-bold">Állapot LED (GPIO 14 · 330 Ω)</text>
              </g>

              <text x="460" y="332" text-anchor="middle" class="svg-sub">A 3 gomb közös GND-t kap, és minden gomb gumitömítéssel zár a fedélen.</text>
            </g>
          </svg>

          <div class="pin-inspector" aria-live="polite">
            <span class="pin-inspector-tag" data-box-tag>Tipp</span>
            <p class="pin-inspector-text" data-box-desc>Kattints bármelyik doboz-elemre (BTS7960, ESP32, Buck, INA226, WAGO vagy csatlakozók), vagy válts a „Doboz fedele” nézetre!</p>
          </div>
        </div>
      `;
    }
  };

  // ---------------------------------------------------------------------------
  // 4. KÉT KRITIKUS KEZDŐ LÉPÉS: BUCK 5,0 V BEÁLLÍTÁS + INA226 SÖNT ÁTALAKÍTÁS
  // ---------------------------------------------------------------------------
  window.ELECTRONICS_DIAGRAMS["buck-shunt-guide"] = {
    id: "buck-shunt-guide",
    group: "beginner",
    interactive: true,
    title: "Két kritikus első lépés: Buck 5,0 V beállítás és INA226 sönt",
    category: "Interaktív labor · Így kerüld el a két leggyakoribb kezdő hibát!",
    caption: "Ezt a két lépést soha ne hagyd ki: a Buck modult üresen kell 5,00 V-ra tekerni, az INA226 lapkáról pedig el kell távolítani a gyári R100 ellenállást, ha külső 20 A / 75 mV söntöt használsz.",
    render() {
      return `
        <div class="lab-root" data-sim="buck-shunt">
          <div class="step-pills-bar">
            <button type="button" class="step-pill active" data-lab-tab="buck">A) 24V → 5V Buck beállítás multiméterrel</button>
            <button type="button" class="step-pill" data-lab-tab="shunt">B) INA226 gyári R100 → külső 20A/75mV sönt</button>
          </div>

          <!-- TAB A: BUCK CONVERTER TRIMMER SIMULATOR -->
          <div data-lab-panel="buck">
            <div class="sim-controls-bar" style="margin-top:12px">
              <div class="sim-slider-group">
                <label for="buck-trim-range">
                  <span>Sárgaréz csavar (potenciométer) tekerése:</span>
                  <strong class="sim-val-badge" data-buck-vtxt>21,8 V · VESZÉLY!</strong>
                </label>
                <input id="buck-trim-range" type="range" min="0" max="100" value="12" step="1" data-buck-range>
                <div class="sim-scale-marks">
                  <span>Gyári állapot (~24 V)</span>
                  <span style="color:var(--diag-safe)">Cél: pontosan 5,00 V!</span>
                  <span>Túl alacsony (3,3 V)</span>
                </div>
              </div>
              <div class="sim-btn-cluster">
                <button type="button" class="sim-btn" data-buck-preset="88">Beállítás 5,00 V-ra ✓</button>
                <button type="button" class="sim-btn" data-buck-preset="12">Vissza gyári ~22 V-ra</button>
              </div>
            </div>

            <svg viewBox="0 0 910 280" class="tech-svg" role="img" aria-label="24V-ról 5V-ra Buck konverter multiméteres beállítás szimulátor">
              <!-- 24V Input -->
              <rect x="20" y="88" width="124" height="92" rx="10" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="2"/>
              <text x="82" y="124" text-anchor="middle" class="svg-title">24V Táp</text>
              <text x="82" y="144" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">IN+ (+24V)</text>
              <text x="82" y="162" text-anchor="middle" class="svg-mono">IN- (GND)</text>

              <line x1="144" y1="120" x2="212" y2="120" stroke="var(--diag-power)" stroke-width="2.5"/>
              <line x1="144" y1="152" x2="212" y2="152" stroke="var(--ink)" stroke-width="2.5"/>

              <!-- Buck PCB -->
              <rect x="212" y="66" width="224" height="136" rx="12" fill="var(--diag-zone-logic)" stroke="var(--diag-logic)" stroke-width="2"/>
              <text x="324" y="92" text-anchor="middle" class="svg-title">24V → 5V Buck modul</text>
              <text x="324" y="110" text-anchor="middle" class="svg-sub">LM2596HV / MP1584 (min. 36V!)</text>

              <!-- Blue potentiometer box with brass screw -->
              <rect x="286" y="126" width="76" height="54" rx="6" fill="var(--diag-logic)" stroke="var(--ink)" stroke-width="1.4"/>
              <circle cx="324" cy="153" r="14" fill="var(--diag-warn)" stroke="var(--ink)" stroke-width="1.5"/>
              <g data-buck-screw style="transform-origin:324px 153px;">
                <line x1="314" y1="153" x2="334" y2="153" stroke="var(--ink)" stroke-width="3"/>
              </g>
              <text x="324" y="195" text-anchor="middle" class="svg-mono">← 10–15 fordulat is kellhet! →</text>

              <!-- Output leads -->
              <line x1="436" y1="120" x2="520" y2="120" stroke="var(--diag-power)" stroke-width="2.5"/>
              <line x1="436" y1="152" x2="520" y2="152" stroke="var(--ink)" stroke-width="2.5"/>
              <text x="478" y="110" text-anchor="middle" class="svg-mono-bold">OUT+</text>
              <text x="478" y="170" text-anchor="middle" class="svg-mono-bold">OUT−</text>

              <!-- Digital Multimeter -->
              <rect x="520" y="34" width="188" height="206" rx="14" fill="var(--surface-alt)" stroke="var(--ink)" stroke-width="2"/>
              <text x="614" y="58" text-anchor="middle" class="svg-mono-bold">MULTIMÉTER (DC 20V)</text>
              <rect x="538" y="70" width="152" height="58" rx="6" fill="#1e241f" stroke="var(--border-strong)" stroke-width="1.5"/>
              <text x="614" y="109" text-anchor="middle" class="svg-mono-bold" style="font-size:26px;fill:#e56f54" data-buck-lcd>21.80 V</text>
              <circle cx="614" cy="168" r="24" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
              <line x1="614" y1="168" x2="599" y2="154" stroke="var(--diag-power)" stroke-width="3" stroke-linecap="round"/>
              <text x="614" y="216" text-anchor="middle" class="svg-sub">Piros → OUT+ · Fekete → OUT−</text>

              <!-- ESP32 Status Gate (wider box so text never overflows!) -->
              <rect x="726" y="64" width="164" height="142" rx="10" fill="var(--surface)" stroke="var(--diag-power)" stroke-width="2" stroke-dasharray="5 3" data-buck-gate-box/>
              <text x="808" y="102" text-anchor="middle" class="svg-title">ESP32 VIN</text>
              <text x="808" y="132" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)" data-buck-gate-status>TILOS RÁKÖTNI!</text>
              <text x="808" y="156" text-anchor="middle" class="svg-sub" data-buck-gate-sub1>Túl magas feszültség:</text>
              <text x="808" y="174" text-anchor="middle" class="svg-sub" data-buck-gate-sub2>az ESP32 elégne!</text>
            </svg>
          </div>

          <!-- TAB B: INA226 SHUNT MOD BEFORE / AFTER -->
          <div data-lab-panel="shunt" style="display:none">
            <div class="step-pills-bar" style="margin-top:12px">
              <button type="button" class="step-pill active" data-shunt-mode="before">1. Gyári állapot (HIBÁS: max 0,8 A!)</button>
              <button type="button" class="step-pill" data-shunt-mode="after">2. Átalakítva 20A/75mV sönttel (HELYES ✓)</button>
            </div>

            <svg viewBox="0 0 900 294" class="tech-svg" role="img" aria-label="INA226 sönt átalakítás gyári és külső söntös állapot">
              <!-- BEFORE MODE -->
              <g data-shunt-svg="before">
                <rect x="24" y="24" width="388" height="246" rx="12" fill="var(--caution-bg)" stroke="var(--diag-power)" stroke-width="1.8"/>
                <text x="218" y="54" text-anchor="middle" class="svg-title" style="fill:var(--diag-power)">Gyári INA226 lapka (NE hagyd így!)</text>

                <rect x="118" y="76" width="200" height="122" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>
                <text x="218" y="100" text-anchor="middle" class="svg-mono-bold">INA226 modul</text>
                <rect x="174" y="114" width="88" height="36" rx="4" fill="var(--diag-power)" stroke="var(--ink)" stroke-width="1.5"/>
                <text x="218" y="137" text-anchor="middle" class="svg-mono-bold svg-on-accent">R100 (0,1 Ω)</text>
                <text x="218" y="178" text-anchor="middle" class="svg-sub">Max. ~0,8 A mérhető rajta!</text>

                <text x="218" y="226" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">8 A motoráramnál: túlmelegszik / hamis érték!</text>
                <text x="218" y="246" text-anchor="middle" class="svg-sub">Forraszd le vagy óvatosan csípd le ezt az SMD elemet!</text>

                <rect x="436" y="24" width="440" height="246" rx="12" fill="var(--surface-alt)" stroke="var(--border)"/>
                <text x="460" y="58" class="svg-title">Miért kell külső 20 A / 75 mV sönt?</text>
                <text x="460" y="92" class="svg-sub-ink">• Az INA226 chip max. 81,9 mV feszültségesést tud mérni.</text>
                <text x="460" y="120" class="svg-sub-ink">• A gyári 0,1 Ω ellenálláson már 0,8 A-nél eléri a 80 mV-ot!</text>
                <text x="460" y="148" class="svg-sub-ink">• A mi 24V motorunk viszont 5–12 A-t vesz fel nyitáskor.</text>
                <text x="460" y="184" class="svg-mono-bold" style="fill:var(--diag-safe)">Megoldás: 20 A / 75 mV külső fém sönt (0,00375 Ω)</text>
                <text x="460" y="210" class="svg-sub">Kattints fent a „2. Átalakítva” gombra a helyes bekötéshez →</text>
              </g>

              <!-- AFTER MODE -->
              <g data-shunt-svg="after" style="display:none">
                <rect x="20" y="18" width="860" height="258" rx="12" fill="var(--tip-bg)" stroke="var(--diag-safe)" stroke-width="1.8"/>
                <text x="450" y="46" text-anchor="middle" class="svg-title" style="fill:var(--diag-safe)">Helyes bekötés: R100 eltávolítva + külső 20 A / 75 mV fém sönt</text>

                <!-- Heavy 24V in (comfortably inside left border!) -->
                <text x="116" y="102" text-anchor="middle" class="svg-mono-bold" style="fill:var(--diag-power)">+24V (20A bizt. után)</text>
                <line x1="48" y1="120" x2="206" y2="120" stroke="var(--diag-power)" stroke-width="5"/>

                <!-- External Metal Shunt (label cleanly ABOVE shunt, zero wire collision!) -->
                <text x="324" y="80" text-anchor="middle" class="svg-mono-bold">Külső fém sönt (20A / 75mV)</text>
                <rect x="206" y="92" width="236" height="58" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>
                <!-- Outer big bolts -->
                <circle cx="230" cy="121" r="12" fill="var(--diag-warn)" stroke="var(--ink)" stroke-width="1.8"/>
                <circle cx="418" cy="121" r="12" fill="var(--diag-warn)" stroke="var(--ink)" stroke-width="1.8"/>
                <!-- Inner small sense screws -->
                <circle cx="272" cy="121" r="7" fill="var(--diag-safe)" stroke="var(--ink)" stroke-width="1.4"/>
                <circle cx="376" cy="121" r="7" fill="var(--diag-logic)" stroke="var(--ink)" stroke-width="1.4"/>
                <text x="324" y="125" text-anchor="middle" class="svg-mono-bold">3,75 mΩ</text>

                <!-- Heavy 24V out to BTS7960 -->
                <line x1="442" y1="120" x2="560" y2="120" stroke="var(--diag-power)" stroke-width="5"/>
                <rect x="560" y="92" width="140" height="56" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>
                <text x="630" y="117" text-anchor="middle" class="svg-title">BTS7960 B+</text>
                <text x="630" y="135" text-anchor="middle" class="svg-sub">nagyáramú táp</text>

                <!-- Thin twisted sense wires to INA226 -->
                <path d="M 272 130 L 272 194 L 474 194" fill="none" stroke="var(--diag-safe)" stroke-width="2.2"/>
                <path d="M 376 130 L 376 224 L 474 224" fill="none" stroke="var(--diag-logic)" stroke-width="2.2"/>
                <text x="260" y="188" text-anchor="end" class="svg-mono-bold" style="fill:var(--diag-safe)">V+ (táp oldal)</text>
                <text x="364" y="242" text-anchor="end" class="svg-mono-bold" style="fill:var(--diag-logic)">V- (BTS oldal)</text>

                <!-- INA226 board with R100 REMOVED -->
                <rect x="474" y="170" width="224" height="84" rx="8" fill="var(--surface)" stroke="var(--diag-safe)" stroke-width="2"/>
                <text x="586" y="192" text-anchor="middle" class="svg-mono-bold">INA226 modul</text>
                <rect x="536" y="202" width="100" height="22" rx="4" fill="none" stroke="var(--muted)" stroke-dasharray="4 3"/>
                <text x="586" y="217" text-anchor="middle" class="svg-mono">R100 eltávolítva ✓</text>
                <text x="586" y="244" text-anchor="middle" class="svg-sub">config.h: 0.00375f Ω</text>

                <!-- I2C out to ESP32 -->
                <line x1="698" y1="212" x2="736" y2="212" stroke="var(--diag-logic)" stroke-width="2" stroke-dasharray="4 2"/>
                <rect x="736" y="176" width="122" height="72" rx="8" fill="var(--surface)" stroke="var(--diag-logic)" stroke-width="1.6"/>
                <text x="797" y="202" text-anchor="middle" class="svg-mono-bold">ESP32 I2C</text>
                <text x="797" y="220" text-anchor="middle" class="svg-mono">SDA 21 / SCL 22</text>
                <text x="797" y="236" text-anchor="middle" class="svg-sub">VCC → 3,3V!</text>
              </g>
            </svg>
          </div>
        </div>
      `;
    }
  };

  // ---------------------------------------------------------------------------
  // Egységes interaktivitás-bekötő az ÖSSZES interaktív diagramhoz
  // ---------------------------------------------------------------------------
  window.initAllInteractiveDiagrams = function (container) {
    // 1. System Simulator
    container.querySelectorAll('[data-sim="system"]').forEach((root) => {
      const range = root.querySelector("[data-sim-wind-range]");
      const windTxt = root.querySelector("[data-sim-wind-txt]");
      const nodeaHz = root.querySelector("[data-sim-nodea-hz]");
      const rotor = root.querySelector("[data-sim-rotor]");
      const canopyPoly = root.querySelector("[data-sim-canopy-poly]");
      const ribL = root.querySelector("[data-sim-rib-l]");
      const ribR = root.querySelector("[data-sim-rib-r]");
      const slider = root.querySelector("[data-sim-slider]");
      const endOpen = root.querySelector("[data-sim-end-open]");
      const endClose = root.querySelector("[data-sim-end-close]");
      const motorTxt = root.querySelector("[data-sim-motor-txt]");
      const encTxt = root.querySelector("[data-sim-enc-txt]");
      const buzzer = root.querySelector("[data-sim-buzzer]");
      const badge = root.querySelector("[data-sim-badge]");
      const explain1 = root.querySelector("[data-sim-explain1]");
      const explain2 = root.querySelector("[data-sim-explain2]");
      const phoneLine2 = root.querySelector("[data-sim-phone-line2]");
      const linkA = root.querySelector("[data-sim-link-a]");
      const pktA = root.querySelector("[data-sim-pkt-a]");
      const sun = root.querySelector("[data-sim-sun]");
      const timeTxt = root.querySelector("[data-sim-time]");

      let wind = 10;
      let openPct = 100;
      let mode = "idle"; // idle | opening | closing | warn_close
      let reason = "Minden rendben, a szél gyenge.";
      let offline = false;
      let sunset = false;
      let lockout = false;
      let warnTicks = 0;
      let angle = 0;
      let timerId = null;

      function updateView() {
        const hz = offline ? 0 : (wind / 4.14) * 2;
        windTxt.textContent = offline ? "OFFLINE!" : `${wind} km/h`;
        nodeaHz.textContent = offline ? "NINCS JEL (4 perc)" : `${hz.toFixed(1).replace(".", ",")} Hz · ${wind} km/h`;

        const halfW = 24 + (openPct / 100) * 164;
        const bottomY = 126 + (1 - openPct / 100) * 58;
        canopyPoly.setAttribute("points", `620,66 ${620 - halfW},${bottomY} ${620 + halfW},${bottomY}`);
        ribL.setAttribute("x2", String(620 - halfW * 0.6));
        ribL.setAttribute("y2", String(bottomY));
        ribR.setAttribute("x2", String(620 + halfW * 0.6));
        ribR.setAttribute("y2", String(bottomY));

        const sy = 211 - (openPct / 100) * 72;
        slider.setAttribute("y", sy.toFixed(1));

        const atOpen = openPct >= 99;
        const atClose = openPct <= 1;
        endOpen.setAttribute("fill", atOpen ? "var(--diag-safe)" : "var(--muted)");
        endClose.setAttribute("fill", atClose ? "var(--diag-safe)" : "var(--muted)");

        const ticks = Math.round((openPct / 100) * 270);
        encTxt.textContent = `Enkóder: ${ticks} / 270`;

        const isMoving = mode === "opening" || mode === "closing";
        const amps = isMoving ? (4.8 + (openPct / 100) * 1.9).toFixed(1).replace(".", ",") : "0,0";
        motorTxt.textContent = isMoving ? `Motor fut · ${amps} A` : "Motor áll · 0,0 A";
        buzzer.style.opacity = mode === "warn_close" ? "1" : "0";

        linkA.setAttribute("stroke", offline ? "var(--diag-power)" : "var(--diag-logic)");
        pktA.style.opacity = offline ? "0" : "1";

        sun.setAttribute("cy", sunset ? "94" : "54");
        sun.setAttribute("fill", sunset ? "var(--diag-power)" : "var(--diag-warn)");
        timeTxt.textContent = sunset ? "20:42 · Naplemente" : "14:30 · Nappal";

        if (mode === "warn_close") {
          badge.textContent = "● FIGYELMEZTETÉS (3 mp sípolás)";
          badge.style.fill = "var(--diag-warn)";
          explain1.textContent = reason;
          explain2.textContent = "Automatikus biztonsági zárás indul…";
          phoneLine2.textContent = "Telegram riasztás elküldve!";
        } else if (mode === "closing") {
          badge.textContent = `● ZÁRÁS FOLYAMATBAN (${Math.round(openPct)}%)`;
          badge.style.fill = "var(--diag-logic)";
          explain1.textContent = reason;
          explain2.textContent = "Soft-stop lassítás a végállás előtt.";
          phoneLine2.textContent = `Zárás… (${Math.round(openPct)}%)`;
        } else if (mode === "opening") {
          badge.textContent = `● NYITÁS FOLYAMATBAN (${Math.round(openPct)}%)`;
          badge.style.fill = "var(--diag-logic)";
          explain1.textContent = "Lágyindítás (20 kHz PWM) + INA226.";
          explain2.textContent = "Felső Hall végállásnál megáll.";
          phoneLine2.textContent = `Nyitás… (${Math.round(openPct)}%)`;
        } else if (lockout || offline) {
          badge.textContent = atClose ? "● BIZTONSÁGBAN · ZÁRVA (SZÉLZÁR)" : "● RIASZTÁS";
          badge.style.fill = "var(--diag-power)";
          explain1.textContent = reason;
          explain2.textContent = "15 perc szélzár · Alaphelyzet gombbal oldható";
          phoneLine2.textContent = "Szélzár aktív · Zárva (0%)";
        } else {
          badge.textContent = atOpen
            ? "● KÉSZENLÉT · NYITVA (100%)"
            : atClose
            ? "● KÉSZENLÉT · ZÁRVA (0%)"
            : `● MEGÁLLÍTVA (${Math.round(openPct)}%)`;
          badge.style.fill = "var(--diag-safe)";
          explain1.textContent = reason;
          explain2.textContent = "Húzd 25 km/h fölé a szél csúszkát!";
          phoneLine2.textContent = `Állapot: ${Math.round(openPct)}%`;
        }
      }

      function triggerAutoClose(why) {
        reason = why;
        lockout = true;
        if (openPct <= 1) {
          mode = "idle";
          updateView();
          return;
        }
        mode = "warn_close";
        warnTicks = 12;
        updateView();
      }

      function tick() {
        if (!document.body.contains(root)) {
          clearInterval(timerId);
          return;
        }
        if (!offline && wind > 0) {
          angle = (angle + wind * 0.9) % 360;
          rotor.style.transform = `rotate(${angle}deg)`;
        }
        if (mode === "warn_close") {
          warnTicks--;
          if (warnTicks <= 0) mode = "closing";
          updateView();
        } else if (mode === "closing") {
          openPct = Math.max(0, openPct - 4);
          if (openPct <= 0) {
            openPct = 0;
            mode = "idle";
          }
          updateView();
        } else if (mode === "opening") {
          openPct = Math.min(100, openPct + 4);
          if (openPct >= 100) {
            openPct = 100;
            mode = "idle";
          }
          updateView();
        }
      }

      range.addEventListener("input", () => {
        offline = false;
        wind = Number(range.value);
        if (wind >= 35) {
          triggerAutoClose(`Erős széllökés (${wind} km/h ≥ 35)!`);
        } else if (wind >= 25) {
          triggerAutoClose(`Tartós szél (${wind} km/h ≥ 25)!`);
        } else {
          if (!lockout) reason = "Minden rendben, a szél gyenge.";
          updateView();
        }
      });

      root.querySelectorAll("[data-sim-cmd]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cmd = btn.getAttribute("data-sim-cmd");
          if (cmd === "open") {
            if (lockout || offline || wind >= 25) {
              reason = "Szélzár aktív — kattints az Alaphelyzetre!";
              updateView();
              return;
            }
            mode = "opening";
            reason = "Kézi / telefonos nyitás parancs.";
          } else if (cmd === "close") {
            mode = "closing";
            reason = "Kézi / telefonos zárás parancs.";
          } else if (cmd === "stop") {
            mode = "idle";
            reason = "Vész-STOP → motor azonnal leállt.";
          } else if (cmd === "gust") {
            offline = false;
            wind = 38;
            range.value = "38";
            triggerAutoClose("Széllökés (38 km/h) → Telegram!");
          } else if (cmd === "offline") {
            offline = true;
            triggerAutoClose("Szélmérő 4 perce offline → zárás!");
          } else if (cmd === "sunset") {
            sunset = true;
            triggerAutoClose("Naplemente + 15 perc → esti zárás!");
          } else if (cmd === "reset") {
            wind = 10;
            range.value = "10";
            offline = false;
            sunset = false;
            lockout = false;
            openPct = 100;
            mode = "idle";
            reason = "Alaphelyzet visszaállítva.";
          }
          updateView();
        });
      });

      updateView();
      timerId = setInterval(tick, 100);
    });

    // 2. Pole Assembly Stepper
    container.querySelectorAll('[data-sim="pole-steps"]').forEach((root) => {
      const stepsData = window.ELECTRONICS_DIAGRAMS["pole-assembly-steps"].steps;
      const pills = root.querySelectorAll("[data-pole-step]");
      const badge = root.querySelector("[data-pole-badge]");
      const title = root.querySelector("[data-pole-title]");
      const desc = root.querySelector("[data-pole-desc]");
      const sideInfo = root.querySelector("[data-pole-sideinfo]");

      function setStep(num) {
        pills.forEach((b) => b.classList.toggle("active", Number(b.getAttribute("data-pole-step")) === num));
        const info = stepsData[num - 1];
        if (info) {
          badge.textContent = `${num} / 6 lépés`;
          title.textContent = info.title;
          desc.textContent = info.text;
        }
        const isManual = num === 6;
        for (let i = 1; i <= 5; i++) {
          const layer = root.querySelector(`[data-pole-layer="${i}"]`);
          if (!layer) continue;
          if (isManual && i === 3) {
            layer.style.display = "none";
          } else {
            layer.style.display = "";
            layer.style.opacity = i <= num ? "1" : "0.14";
          }
        }
        const layer6 = root.querySelector('[data-pole-layer="6"]');
        if (layer6) layer6.style.display = isManual ? "" : "none";
        if (sideInfo) sideInfo.style.display = isManual ? "none" : "";
      }

      pills.forEach((b) => b.addEventListener("click", () => setStep(Number(b.getAttribute("data-pole-step")))));
      setStep(1);
    });

    // 3. IP65 Box X-Ray Interactive
    container.querySelectorAll('[data-sim="box-layout"]').forEach((root) => {
      const partsData = window.ELECTRONICS_DIAGRAMS["box-layout"].parts;
      const viewBtns = root.querySelectorAll("[data-box-view]");
      const panels = root.querySelectorAll("[data-box-panel]");
      const partEls = root.querySelectorAll("[data-box-part]");
      const tagEl = root.querySelector("[data-box-tag]");
      const descEl = root.querySelector("[data-box-desc]");

      viewBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-box-view");
          viewBtns.forEach((b) => b.classList.toggle("active", b === btn));
          panels.forEach((p) => {
            p.style.display = p.getAttribute("data-box-panel") === target ? "" : "none";
          });
        });
      });

      function pickPart(el) {
        const key = el.getAttribute("data-box-part");
        const data = partsData[key];
        if (!data) return;
        partEls.forEach((p) => p.classList.remove("selected"));
        el.classList.add("selected");
        tagEl.textContent = data.tag;
        descEl.textContent = data.text;
      }

      partEls.forEach((el) => {
        el.addEventListener("click", () => pickPart(el));
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pickPart(el);
          }
        });
      });
    });

    // 4. Buck + INA226 Shunt Beginner Lab
    container.querySelectorAll('[data-sim="buck-shunt"]').forEach((root) => {
      const tabBtns = root.querySelectorAll("[data-lab-tab]");
      const tabPanels = root.querySelectorAll("[data-lab-panel]");
      tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const t = btn.getAttribute("data-lab-tab");
          tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
          tabPanels.forEach((p) => (p.style.display = p.getAttribute("data-lab-panel") === t ? "" : "none"));
        });
      });

      const range = root.querySelector("[data-buck-range]");
      const vtxt = root.querySelector("[data-buck-vtxt]");
      const lcd = root.querySelector("[data-buck-lcd]");
      const screw = root.querySelector("[data-buck-screw]");
      const gateBox = root.querySelector("[data-buck-gate-box]");
      const gateStatus = root.querySelector("[data-buck-gate-status]");
      const gateSub1 = root.querySelector("[data-buck-gate-sub1]");
      const gateSub2 = root.querySelector("[data-buck-gate-sub2]");

      function updateBuck() {
        const val = Number(range.value);
        const volts = Math.max(2.4, 24.0 - val * 0.2159);
        const deg = val * 14.4;
        screw.style.transform = `rotate(${deg}deg)`;
        lcd.textContent = `${volts.toFixed(2)} V`;

        if (volts >= 4.9 && volts <= 5.15) {
          vtxt.textContent = `${volts.toFixed(2).replace(".", ",")} V · TÖKÉLETES ✓`;
          lcd.style.fill = "#57b589";
          gateBox.setAttribute("stroke", "var(--diag-safe)");
          gateStatus.textContent = "RÁKÖTHETŐ ✓";
          gateStatus.style.fill = "var(--diag-safe)";
          gateSub1.textContent = "Húzd ki a 24V tápot,";
          gateSub2.textContent = "majd kösd VIN-re!";
        } else if (volts > 5.15) {
          vtxt.textContent = `${volts.toFixed(1).replace(".", ",")} V · VESZÉLY!`;
          lcd.style.fill = "#e56f54";
          gateBox.setAttribute("stroke", "var(--diag-power)");
          gateStatus.textContent = "TILOS RÁKÖTNI!";
          gateStatus.style.fill = "var(--diag-power)";
          gateSub1.textContent = "Túl magas feszültség:";
          gateSub2.textContent = "az ESP32 elégne!";
        } else {
          vtxt.textContent = `${volts.toFixed(2).replace(".", ",")} V · Túl alacsony`;
          lcd.style.fill = "#e09f45";
          gateBox.setAttribute("stroke", "var(--diag-warn)");
          gateStatus.textContent = "TÚL ALACSONY";
          gateStatus.style.fill = "var(--diag-warn)";
          gateSub1.textContent = "ESP32 újraindulna;";
          gateSub2.textContent = "tekerd 5,00 V-ra!";
        }
      }

      if (range) {
        range.addEventListener("input", updateBuck);
        root.querySelectorAll("[data-buck-preset]").forEach((b) => {
          b.addEventListener("click", () => {
            range.value = b.getAttribute("data-buck-preset");
            updateBuck();
          });
        });
        updateBuck();
      }

      const shuntBtns = root.querySelectorAll("[data-shunt-mode]");
      const shuntSvgs = root.querySelectorAll("[data-shunt-svg]");
      shuntBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = btn.getAttribute("data-shunt-mode");
          shuntBtns.forEach((b) => b.classList.toggle("active", b === btn));
          shuntSvgs.forEach((g) => (g.style.display = g.getAttribute("data-shunt-svg") === m ? "" : "none"));
        });
      });
    });

    // 5. Hall Magnet Polarity Interactive Lab (clean inspector bar below SVG!)
    container.querySelectorAll('[data-sim="hall-lab"]').forEach((root) => {
      const distRange = root.querySelector("[data-hall-dist]");
      const distTxt = root.querySelector("[data-hall-dist-txt]");
      const flipBtn = root.querySelector("[data-hall-flip]");
      const magnetGroup = root.querySelector("[data-hall-magnet]");
      const poleLeft = root.querySelector("[data-hall-pole-l]");
      const poleRight = root.querySelector("[data-hall-pole-r]");
      const rectLeft = root.querySelector("[data-hall-rect-l]");
      const rectRight = root.querySelector("[data-hall-rect-r]");
      const gapLine = root.querySelector("[data-hall-gap-line]");
      const gapLbl = root.querySelector("[data-hall-gap-lbl]");
      const meterVal = root.querySelector("[data-hall-meter]");
      const statusBox = root.querySelector("[data-hall-status-box]");
      const statusTxt = root.querySelector("[data-hall-status-txt]");
      const statusSub = root.querySelector("[data-hall-status-sub]");
      const inspTag = root.querySelector("[data-hall-insp-tag]");
      const inspDesc = root.querySelector("[data-hall-insp-desc]");

      let southFacing = true;

      function updateHall() {
        const mm = Number(distRange.value);
        distTxt.textContent = `${mm} mm`;
        const dx = (mm - 4) * 5.2;
        magnetGroup.setAttribute("transform", `translate(${dx.toFixed(1)}, 0)`);

        const xEnd = 626 + dx;
        gapLine.setAttribute("x2", xEnd.toFixed(1));
        gapLbl.setAttribute("x", ((558 + xEnd) / 2).toFixed(1));
        gapLbl.textContent = `${mm} mm`;

        poleLeft.textContent = southFacing ? "S" : "N";
        poleRight.textContent = southFacing ? "N" : "S";
        rectLeft.setAttribute("fill", southFacing ? "var(--diag-power)" : "var(--diag-logic)");
        rectRight.setAttribute("fill", southFacing ? "var(--diag-logic)" : "var(--diag-power)");

        const triggered = southFacing && mm <= 8;
        if (triggered) {
          meterVal.textContent = "0,08 V (AKTÍV!)";
          meterVal.style.fill = "var(--diag-safe)";
          statusBox.setAttribute("stroke", "var(--diag-safe)");
          statusTxt.textContent = "BINGO! Jó oldal (S) ✓";
          statusTxt.style.fill = "var(--diag-safe)";
          statusSub.textContent = "Jelöld meg filccel!";
          if (inspTag) inspTag.textContent = "AKTÍV · 0,08 V";
          if (inspDesc) inspDesc.textContent = "Tökéletes! A mágnes déli (S) oldala 8 mm-en belül van a feliratos oldal előtt, ezért az A3144 lehúzza a kimenetet ~0,08 V-ra. Ezt az oldalt jelöld meg alkoholos filccel ragasztás előtt!";
        } else if (!southFacing && mm <= 8) {
          meterVal.textContent = "3,30 V (NINCS JEL)";
          meterVal.style.fill = "var(--diag-warn)";
          statusBox.setAttribute("stroke", "var(--diag-warn)");
          statusTxt.textContent = "Fordított pólus (N)!";
          statusTxt.style.fill = "var(--diag-warn)";
          statusSub.textContent = "Fordítsd meg a mágnest!";
          if (inspTag) inspTag.textContent = "ROSSZ OLDAL · 3,30 V";
          if (inspDesc) inspDesc.textContent = "Nem kapcsolt! Az A3144 unipoláris Hall-szenzor: az északi (N) pólusra egyáltalán nem reagál. Fordítsd meg a mágnest, hogy a déli (S) oldal nézzen a szenzor feliratos lapja felé!";
        } else {
          meterVal.textContent = "3,30 V (HIGH)";
          meterVal.style.fill = "var(--ink)";
          statusBox.setAttribute("stroke", "var(--border)");
          statusTxt.textContent = "Még túl messze van";
          statusTxt.style.fill = "var(--ink)";
          statusSub.textContent = "Húzd ≤ 8 mm-re!";
          if (inspTag) inspTag.textContent = "NYUGALMI · 3,30 V";
          if (inspDesc) inspDesc.textContent = "Mágnes nélkül (vagy 8 mm-nél távolabb) a 4,7 kΩ pull-up ellenállás 3,3 V-on tartja az OUT lábat. Húzd közelebb a mágnest a csúszkával!";
        }
      }

      if (distRange) distRange.addEventListener("input", updateHall);
      if (flipBtn) {
        flipBtn.addEventListener("click", () => {
          southFacing = !southFacing;
          flipBtn.textContent = southFacing ? "Mágnes megfordítása (most: S → jó)" : "Mágnes megfordítása (most: N → fordított)";
          updateHall();
        });
      }
      updateHall();
    });

    // 6. Power Chain Stage Explainer
    container.querySelectorAll('[data-sim="power-chain"]').forEach((root) => {
      const stages = window.ELECTRONICS_DIAGRAMS["power-chain"].stages;
      const btns = root.querySelectorAll("[data-pwr-stage]");
      const tagEl = root.querySelector("[data-pwr-tag]");
      const descEl = root.querySelector("[data-pwr-desc]");

      function setStage(key) {
        btns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-pwr-stage") === key));
        const info = stages[key];
        if (info) {
          tagEl.textContent = info.tag;
          descEl.textContent = info.text;
        }
        root.querySelectorAll("[data-pwr-group]").forEach((g) => {
          const grp = g.getAttribute("data-pwr-group");
          g.style.opacity = key === "all" || grp === key ? "1" : "0.22";
        });
      }

      btns.forEach((b) => b.addEventListener("click", () => setStage(b.getAttribute("data-pwr-stage"))));
      setStage("all");
    });
  };
})();
