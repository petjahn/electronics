#pragma once
#include <pgmspace.h>

// =============================================================================
// Mobilbarat magyar webes felulet (PWA-szeru, ESP32 flash-bol kiszolgalva)
// =============================================================================

static const char INDEX_HTML[] PROGMEM = R"rawliteral(
<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#0f172a">
<title>Napernyő Vezérlő</title>
<style>
  :root{--bg:#0f172a;--card:#1e293b;--line:#334155;--txt:#f1f5f9;--muted:#94a3b8;
        --ok:#22c55e;--warn:#f59e0b;--err:#ef4444;--acc:#38bdf8}
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--txt);padding:14px}
  .wrap{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}
  .row{display:flex;justify-content:space-between;align-items:center;gap:10px}
  h1{margin:0;font-size:20px}
  h2{margin:0 0 10px;font-size:15px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px}
  .badge{padding:5px 11px;border-radius:999px;font-weight:700;font-size:12px;background:#334155}
  .b-ok{background:#14532d;color:#86efac}
  .b-run{background:#0c4a6e;color:#7dd3fc}
  .b-warn{background:#78350f;color:#fde68a}
  .b-err{background:#7f1d1d;color:#fecaca}
  .bar-bg{height:14px;background:#0f172a;border-radius:999px;overflow:hidden;margin:12px 0 6px;border:1px solid var(--line)}
  .bar-fill{height:100%;background:linear-gradient(90deg,#0284c7,#38bdf8);width:0%;transition:width .3s}
  .btns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:12px}
  button{border:none;border-radius:12px;padding:15px 10px;font-size:15px;font-weight:700;color:#fff;cursor:pointer;touch-action:manipulation}
  button:active{transform:scale(.97)}
  .btn-open{background:#0284c7}
  .btn-stop{background:#dc2626}
  .btn-close{background:#16a34a}
  .btn-sec{background:#334155;padding:10px 12px;font-size:13px;width:100%;margin-top:8px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .metric{background:#0f172a;border:1px solid var(--line);border-radius:12px;padding:10px 12px}
  .metric .lbl{font-size:11px;color:var(--muted)}
  .metric .val{font-size:20px;font-weight:700;margin-top:2px}
  .small{font-size:12px;color:var(--muted)}
  .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#475569}
  .dot.on{background:var(--ok)}
  .dot.err{background:var(--err)}
  details summary{cursor:pointer;font-weight:700;color:var(--acc);list-style:none}
  .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
  label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted)}
  input[type=number]{background:#0f172a;border:1px solid var(--line);color:#fff;padding:8px;border-radius:8px;font-size:14px;width:100%}
  .chk{flex-direction:row;align-items:center;gap:8px;grid-column:1 / -1;font-size:13px;color:var(--txt)}
  .alert{background:#7f1d1d;border:1px solid #ef4444;color:#fee2e2;padding:10px 12px;border-radius:12px;font-size:13px;display:none}
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <div class="row">
      <h1>6×6 m Napernyő</h1>
      <span id="stateBadge" class="badge">Betöltés...</span>
    </div>
    <div id="alertBox" class="alert" style="margin-top:10px"></div>

    <div class="bar-bg"><div id="posBar" class="bar-fill"></div></div>
    <div class="row small">
      <span>Zárva (0%)</span>
      <strong id="posTxt">0%</strong>
      <span>Nyitva (100%)</span>
    </div>

    <div class="btns">
      <button class="btn-open" onclick="cmd('open')">NYITÁS</button>
      <button class="btn-stop" onclick="cmd('stop')">STOP</button>
      <button class="btn-close" onclick="cmd('close')">ZÁRÁS</button>
    </div>

    <button id="clearBtn" class="btn-sec" style="display:none" onclick="cmd('clear_fault')">
      Hiba / Szélzár feloldása
    </button>
  </div>

  <div class="card">
    <h2>Élő szenzorok</h2>
    <div class="grid">
      <div class="metric">
        <div class="lbl">Szél (10 mp átlag)</div>
        <div class="val" id="windAvg">-- km/h</div>
      </div>
      <div class="metric">
        <div class="lbl">Széllökés (csúcs)</div>
        <div class="val" id="windGust">-- km/h</div>
      </div>
      <div class="metric">
        <div class="lbl">Motoráram / Fesz.</div>
        <div class="val" id="motorCur">-- A</div>
        <div class="small" id="busVolt">-- V</div>
      </div>
      <div class="metric">
        <div class="lbl">Szélmérő kapcsolat</div>
        <div class="val" style="font-size:16px" id="windLink">--</div>
        <div class="small" id="windMeta">--</div>
      </div>
    </div>

    <div class="row small" style="margin-top:12px">
      <span><span id="dotClose" class="dot"></span>Zárva végállás</span>
      <span><span id="dotOpen" class="dot"></span>Nyitva végállás</span>
      <span>Enkóder: <strong id="encTxt">0</strong></span>
    </div>
    <div class="row small" style="margin-top:8px">
      <span id="clockTxt">Idő: --:--</span>
      <span id="sunsetTxt">Esti zárás: --:--</span>
    </div>
  </div>

  <div class="card">
    <details>
      <summary>Beállítások és kalibráció ▾</summary>
      <div class="form-grid">
        <label>Tartós szél határ (km/h)<input id="s_wavg" type="number" step="1"></label>
        <label>Széllökés határ (km/h)<input id="s_wgust" type="number" step="1"></label>
        <label>Szél tiltási idő (perc)<input id="s_cool" type="number" step="1"></label>
        <label>Szélmérő offline (mp)<input id="s_off" type="number" step="10"></label>
        <label>Motor áramkorlát (A)<input id="s_cur" type="number" step="0.5"></label>
        <label>Max futásidő (mp)<input id="s_maxt" type="number" step="5"></label>
        <label>Teljes út (enkóder imp.)<input id="s_ticks" type="number" step="1"></label>
        <label>Naplemente eltolás (perc)<input id="s_sunoff" type="number" step="5"></label>
        <label class="chk"><input id="s_sunen" type="checkbox"> Esti automatikus zárás engedélyezése</label>
        <label class="chk"><input id="s_encchk" type="checkbox"> Enkóder elakadás-figyelés aktív</label>
      </div>
      <button class="btn-sec" style="background:#0284c7" onclick="saveSettings()">Beállítások mentése</button>
      <div class="grid" style="margin-top:8px">
        <button class="btn-sec" onclick="cmd('zero_encoder')">Zárva = 0 beállítása</button>
        <button class="btn-sec" onclick="cmd('test_telegram')">Telegram teszt</button>
      </div>
    </details>
  </div>
</div>

<script>
let settingsLoaded = false;

async function cmd(action) {
  try {
    const r = await fetch('/api/cmd?action=' + encodeURIComponent(action), {method:'POST'});
    const j = await r.json();
    if (!j.ok && j.msg) alert(j.msg);
    refresh();
  } catch (e) { alert('Kommunikációs hiba: ' + e); }
}

async function saveSettings() {
  const payload = {
    wind_avg: parseFloat(document.getElementById('s_wavg').value),
    wind_gust: parseFloat(document.getElementById('s_wgust').value),
    cooldown_min: parseInt(document.getElementById('s_cool').value, 10),
    offline_s: parseInt(document.getElementById('s_off').value, 10),
    current_a: parseFloat(document.getElementById('s_cur').value),
    max_run_s: parseInt(document.getElementById('s_maxt').value, 10),
    total_ticks: parseInt(document.getElementById('s_ticks').value, 10),
    sunset_offset: parseInt(document.getElementById('s_sunoff').value, 10),
    sunset_en: document.getElementById('s_sunen').checked,
    enc_stall_en: document.getElementById('s_encchk').checked
  };
  const r = await fetch('/api/settings', {
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)
  });
  const j = await r.json();
  alert(j.ok ? 'Beállítások elmentve!' : ('Hiba: ' + (j.msg || '')));
  refresh();
}

async function refresh() {
  try {
    const r = await fetch('/api/status');
    const d = await r.json();

    const sb = document.getElementById('stateBadge');
    sb.textContent = d.state_hu;
    sb.className = 'badge ' + (d.state === 'FAULT' ? 'b-err' :
      (d.wind_lockout ? 'b-warn' : ((d.state === 'OPENING' || d.state === 'CLOSING' || d.state === 'PRE_CLOSE_WARN') ? 'b-run' : 'b-ok')));

    const ab = document.getElementById('alertBox');
    if (d.last_reason) { ab.style.display='block'; ab.textContent = d.last_reason; }
    else { ab.style.display='none'; }

    document.getElementById('clearBtn').style.display = (d.state === 'FAULT' || d.wind_lockout) ? 'block' : 'none';
    document.getElementById('posBar').style.width = d.pos_pct + '%';
    document.getElementById('posTxt').textContent = d.pos_pct + '%';

    document.getElementById('windAvg').textContent = d.wind_online ? (d.wind_avg.toFixed(1) + ' km/h') : 'OFFLINE';
    document.getElementById('windGust').textContent = d.wind_online ? (d.wind_gust.toFixed(1) + ' km/h') : 'OFFLINE';
    document.getElementById('motorCur').textContent = d.current_a.toFixed(2) + ' A';
    document.getElementById('busVolt').textContent = d.ina_ok ? (d.bus_v.toFixed(1) + ' V') : 'INA226 nincs bekötve';
    document.getElementById('windLink').textContent = d.wind_online ? ('OK (' + d.wind_age_s + ' mp)') : 'NINCS JEL!';
    document.getElementById('windLink').style.color = d.wind_online ? '#86efac' : '#fca5a5';
    document.getElementById('windMeta').textContent = d.wind_online ? ('RSSI: ' + d.wind_rssi + ' dBm') : 'Ellenőrizd a szélmérőt';

    document.getElementById('dotClose').className = 'dot' + (d.end_close ? ' on' : '');
    document.getElementById('dotOpen').className  = 'dot' + (d.end_open  ? ' on' : '');
    document.getElementById('encTxt').textContent = d.encoder_pos + ' / ' + d.cfg.total_ticks;
    document.getElementById('clockTxt').textContent = 'Idő: ' + d.time_str;
    document.getElementById('sunsetTxt').textContent = 'Esti zárás: ' + d.sunset_str;

    if (!settingsLoaded) {
      document.getElementById('s_wavg').value   = d.cfg.wind_avg;
      document.getElementById('s_wgust').value  = d.cfg.wind_gust;
      document.getElementById('s_cool').value   = d.cfg.cooldown_min;
      document.getElementById('s_off').value    = d.cfg.offline_s;
      document.getElementById('s_cur').value    = d.cfg.current_a;
      document.getElementById('s_maxt').value   = d.cfg.max_run_s;
      document.getElementById('s_ticks').value  = d.cfg.total_ticks;
      document.getElementById('s_sunoff').value = d.cfg.sunset_offset;
      document.getElementById('s_sunen').checked  = d.cfg.sunset_en;
      document.getElementById('s_encchk').checked = d.cfg.enc_stall_en;
      settingsLoaded = true;
    }
  } catch (e) {}
}

refresh();
setInterval(refresh, 1000);
</script>
</body>
</html>
)rawliteral";
