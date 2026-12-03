// DOM UI: loading, title + terrain cards, weather presets, HUD telemetry, toasts, menu, settings.
import { CRANE_CREDIT } from '../world/towTruck.js';
import { DRIVER_CREDIT } from '../vehicles/driver.js';
import { fmtTime } from '../challenges/challenges.js';
import { ACHIEVEMENTS, TERRAINS } from '../world/career.js';
import { PARTS, partStats } from '../vehicles/parts.js';

const $ = (s) => document.querySelector(s);

// A gauge needle has a little mass: it swings to the reading on a damped spring (damping ratio 0.75: a ~3 %
// overshoot) and settles. The reading itself is exact; only the needle's travel is smoothed. Long frames are
// cut to 0.1 s and stepped in small pieces so a background tab never flings it.
export function needleStep(n, target, dt) {
  const K = 220, C = 2 * Math.sqrt(K) * 0.75;
  let left = Math.min(0.1, Math.max(0, dt));
  while (left > 1e-6) {
    const h = Math.min(1 / 120, left); left -= h;
    n.w += (K * (target - n.v) - C * n.w) * h;
    n.v += n.w * h;
  }
  return n.v;
}
const $$ = (s) => [...document.querySelectorAll(s)];

function stars(n) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += n >= i ? '★' : n >= i - 0.5 ? '<span class="half">★</span>' : '<span class="off">★</span>';
  return `<span class="stars">${s.replace(/<span class="half">★<\/span>/g, '<span style="background:linear-gradient(90deg,var(--accent) 50%,rgba(255,255,255,.25) 50%);-webkit-background-clip:text;background-clip:text;color:transparent">★</span>')}</span>`;
}

const GRADIENTS = {
  hub: 'linear-gradient(160deg,#8fae6a,#3f5a2c 60%,#16220f)',
  canyon: 'linear-gradient(160deg,#c98a4b,#6b3f22 60%,#2a1a10)', forest: 'linear-gradient(160deg,#6f8a5a,#2c3d22 60%,#121a0e)',
  mud: 'linear-gradient(160deg,#7a6a4a,#3d2f1f 60%,#1a130b)', desert: 'linear-gradient(160deg,#e3c08a,#a8733f 60%,#4a2e18)',
  creek: 'linear-gradient(160deg,#7fa3a0,#2f4a3e 60%,#101a16)', ultimate: 'linear-gradient(160deg,#9a8f80,#3e3a33 60%,#141210)',
};

// ---------- instrument cluster: analogue dials drawn once as SVG; only the needles and arcs move
// A dial sweeps 240 degrees clockwise from lower-left (150 deg) to lower-right (390 deg), like a car's speedometer.
const DIAL0 = 150, DIAL = 240;
const SPEED_MAX = 6;           // km/h on the dial (scale speed; high range tops out around 2.5-3 on the flat)
const RPM_MAX = 30;            // x1000 motor rpm; red line from 27.5 (top speed in either range sits just below it)
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
const arcPath = (cx, cy, r, a0, a1) => {
  const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
function dialSVG(id, { max, major, minor, red, inner }) {
  const ang = (v) => DIAL0 + DIAL * v / max;
  let ticks = '', nums = '';
  for (let v = 0; v <= max + 1e-6; v += minor) {
    const big = Math.abs(v / major - Math.round(v / major)) < 1e-6, a = ang(v), hot = red !== undefined && v >= red - 1e-6;
    const [x0, y0] = polar(100, 100, 86, a), [x1, y1] = polar(100, 100, big ? 73 : 79, a);
    ticks += `<line x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" class="${big ? 'tk-major' : 'tk-minor'}${hot ? ' tk-red' : ''}"/>`;
    if (big) { const [tx, ty] = polar(100, 100, 60, a); nums += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" class="${hot ? 'tk-red' : ''}">${Math.round(v)}</text>`; }
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <defs><radialGradient id="${id}-face" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#202124"/><stop offset="1" stop-color="#0a0a0b"/></radialGradient>
      <linearGradient id="${id}-bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6c70"/><stop offset=".5" stop-color="#26272a"/><stop offset="1" stop-color="#4a4c50"/></linearGradient></defs>
    <circle cx="100" cy="100" r="96" fill="url(#${id}-face)" stroke="url(#${id}-bezel)" stroke-width="5"/>
    ${red !== undefined ? `<path d="${arcPath(100, 100, 82, ang(red), ang(max))}" class="redzone"/>` : ''}
    ${inner ? `<path d="${arcPath(100, 100, 50, DIAL0, DIAL0 + DIAL)}" class="inner-track"/><path d="${arcPath(100, 100, 50, DIAL0, DIAL0 + DIAL)}" class="inner-fill" pathLength="100" stroke-dasharray="0 100"/>` : ''}
    <g class="ticks">${ticks}</g><g class="nums">${nums}</g>
    <g class="needle" style="transform:rotate(${DIAL0}deg)"><path d="M100 97.2 L186 100 L100 102.8 L84 100 Z"/></g>
    <circle cx="100" cy="100" r="9" class="hub"/>
  </svg>`;
}
// small 120-degree gauge (battery: E..F, motor temperature: C..H) with an icon and a needle
function miniSVG(id, lo, hi, icon, redHigh) {
  const a0 = 210, a1 = 330, cx = 50, cy = 50, r = 38;
  const tick = (a, big) => { const [x0, y0] = polar(cx, cy, r, a), [x1, y1] = polar(cx, cy, r - (big ? 8 : 5), a); return `<line x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" class="${big ? 'tk-major' : 'tk-minor'}"/>`; };
  let t = ''; for (let i = 0; i <= 4; i++) t += tick(a0 + (a1 - a0) * i / 4, i % 2 === 0);
  const [lx, ly] = polar(cx, cy, r + 9, a0), [hx, hy] = polar(cx, cy, r + 9, a1);
  return `<svg viewBox="0 0 100 62" aria-hidden="true">
    <path d="${arcPath(cx, cy, r + 2, redHigh ? a1 - 24 : a0, redHigh ? a1 : a0 + 24)}" class="redzone thin"/>
    ${t}<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" class="mini-end">${lo}</text><text x="${hx.toFixed(1)}" y="${(hy + 3).toFixed(1)}" class="mini-end">${hi}</text>
    <g transform="translate(43 30) scale(.58)" class="mini-ico">${icon}</g>
    <g class="needle" style="transform:rotate(${a0}deg);transform-origin:50px 50px"><path d="M50 48.6 L86 50 L50 51.4 L44 50 Z"/></g>
    <circle cx="50" cy="50" r="4.5" class="hub"/>
  </svg>`;
}
const ICON_BAT = '<rect x="1" y="4" width="20" height="12" rx="2"/><path d="M5 2v2M17 2v2M5 10h4M13 10h4M15 8v4"/>';
const ICON_TEMP = '<path d="M11 2v11"/><circle cx="11" cy="16" r="4"/><path d="M15 5h4M15 9h4"/>';

export class UI {
  constructor() {
    this.buildCluster();
    this.handlers = {};
    $('#btn-start').onclick = () => this.emit('start');
    $$('#weather button').forEach((b) => (b.onclick = () => this.emit('preset', b.dataset.p)));
    $('#b-reset').onclick = () => this.emit('reset');
    $('#b-recover2').onclick = () => this.emit('reset');
    $('#b-cam').onclick = () => this.emit('camera');
    $('#b-lights').onclick = () => this.emit('lights');
    $('#b-range').onclick = () => this.emit('range');
    $('#b-diff').onclick = () => this.emit('diff');
    $('#b-dig').onclick = () => this.emit('dig');
    for (const [id, ev] of [['#tc-range', 'range'], ['#tc-diff', 'diff'], ['#tc-dig', 'dig']]) $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); this.emit(ev); });
    $('#b-menu').onclick = () => this.emit('menu');
    $('#b-orient').onclick = () => this.emit('orient');
    $('#m-resume').onclick = () => this.emit('resume');
    $('#m-close').onclick = () => this.emit('resume');
    $('#m-restart').onclick = () => this.emit('restart');
    $('#m-hub').onclick = () => this.emit('hub');
    $('#b-ring').onclick = () => this.emit('ringStart');
    $('#m-title').onclick = () => this.emit('title');
    $$('.tabs button').forEach((b) => (b.onclick = () => this.tab(b.dataset.tab)));
    this.toastT = null;
  }
  on(ev, fn) { (this.handlers[ev] ||= []).push(fn); }
  emit(ev, ...a) { (this.handlers[ev] || []).forEach((f) => f(...a)); }

  tab(id) {
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
    $$('.tab').forEach((t) => t.classList.toggle('on', t.id === id));
  }

  // ---------- loading
  showLoading(soft, msg) {
    const l = $('#loading');
    l.classList.remove('hidden', 'fade');
    l.classList.toggle('soft', soft);
    l.querySelector('.logo').style.display = soft ? 'none' : '';
    this.loadProgress(0, msg);
  }
  loadProgress(p, msg) { $('.load-bar i').style.width = Math.round(p * 100) + '%'; if (msg) $('.load-text').textContent = msg; }
  hideLoading() { const l = $('#loading'); l.classList.add('fade'); setTimeout(() => l.classList.contains('fade') && l.classList.add('hidden'), 650); }

  // ---------- cards
  buildCards(levels, onPick) {
    this.levels = levels;
    const html = (l, more) => `
      <button class="card" data-id="${l.id}">
        <div class="img" style="background-image:url(assets/previews/${l.id}.jpg), ${GRADIENTS[l.id]}"></div>
        <div class="body">
          <h3>${l.name}</h3>
          ${stars(l.stars)}
          <div class="meta">${l.terrain}<br/>Difficulty: <b>${l.difficulty}</b>
          <div class="more">Technical: <b>${l.technical}</b> · Max slope: <b>${l.maxSlope}</b><br/>Est. time: <b>${l.est}</b> · Best for: <b>${l.bestFor}</b></div></div>
        </div>
      </button>`;
    this.levelNames = Object.fromEntries(levels.map((l) => [l.id, l.name]));
    $('#cards').innerHTML = levels.map((l) => html(l)).join('');
    $('#menu-cards').innerHTML = levels.map((l) => html(l, true)).join('');
    $$('.card').forEach((c) => (c.onclick = () => onPick(c.dataset.id)));
  }
  setMedals(n) { $('#h-medals').textContent = `MEDALS ${n}`; }
  // career rank under the medal count (world/career.js)
  setRank(r) { const el = $('#h-rank'); if (el && r) el.innerHTML = `RANK ${r.level} · ${r.title}<i style="--p:${(r.into / r.need * 100).toFixed(1)}%"></i>`; }

  // the Garage tab: every part category with its options (accessories toggle), what the chosen one does, and
  // the truck's stats against stock; Inspect circles the truck with the menu out of the way
  renderGarage(parts) {
    const el = $('#garage'); if (!el || !parts) return;
    const st = partStats(parts), bar = (k, v) => `<div class="gs"><span>${k}</span><i style="--p:${(v * 100).toFixed(0)}%"></i></div>`;
    const rows = Object.entries(PARTS).map(([cat, c]) => {
      const on = (o) => (c.multi ? (parts.acc || []).includes(o.id) : parts[cat] === o.id);
      const chosen = c.options.filter(on);
      const chips = c.options.map((o) => `<button class="gp${on(o) ? ' on' : ''}" data-cat="${cat}" data-id="${o.id}" title="${o.desc}">${o.name}</button>`).join('');
      const what = chosen.length ? chosen.map((o) => o.desc).join(' ') : 'None fitted.';
      return `<div class="g-row"><h5>${c.name}</h5><div class="g-chips">${chips}</div><p>${what}</p></div>`;
    }).join('');
    el.innerHTML = `<div class="g-top"><div class="g-stats">${bar('Grip', st.grip)}${bar('Top speed', st.speed)}${bar('Torque', st.torque)}${bar('Stability', st.stability)}${bar('Runtime', st.runtime)}<small>The middle of each bar is stock.</small></div><button class="btn" id="g-inspect">INSPECT TRUCK</button></div>${rows}`;
    el.querySelectorAll('.gp').forEach((b) => (b.onclick = () => this.emit('part', b.dataset.cat, b.dataset.id)));
    $('#g-inspect').onclick = () => this.emit('inspect');
  }
  setInspect(on) { $('#inspect-hint')?.classList.toggle('hidden', !on); $('#hud')?.classList.toggle('hidden', on); }

  // the Career tab: rank and XP, driving statistics overall and per vehicle, trail completion, achievements
  renderCareer(c, names = {}) {
    if (!c) return;
    const r = c.rank, st = c.stats, km = (m) => (m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`);
    const hm = (s) => `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
    const stat = (k, v) => `<div class="cs"><span>${k}</span><b>${v}</b></div>`;
    const vehicles = Object.entries(c.vehicles).filter(([, v]) => v.distance > 0.5).map(([id, v]) => {
      const name = this.vehicles?.find((x) => x.id === id)?.short || id.toUpperCase();
      return `<tr><td>${name}</td><td>${km(v.distance)}</td><td>${hm(v.time)}</td><td>${v.topSpeed.toFixed(1)} km/h</td><td>${v.rollovers}</td></tr>`;
    }).join('');
    const trails = TERRAINS.map((t) => { const f = Math.round((c.trail_[t] || 0) * 100); return `<div class="ct"><span>${names[t] || t}</span><i style="--p:${f}%"></i><b>${f}%</b></div>`; }).join('');
    const got = ACHIEVEMENTS.filter((a) => c.unlocked[a.id]).length;
    const ach = ACHIEVEMENTS.map((a) => `<div class="ca${c.unlocked[a.id] ? ' on' : ''}"><b>${a.name}</b><span>${a.desc}</span></div>`).join('');
    $('#career').innerHTML = `
      <div class="c-rank"><div><small>RANK ${r.level}</small><h3>${r.title}</h3></div><div class="c-xp"><i style="--p:${(r.into / r.need * 100).toFixed(1)}%"></i><span>${r.into} / ${r.need} XP to rank ${r.level + 1} · ${c.xp} XP in all</span></div></div>
      <h4>Driving</h4><div class="c-stats">${stat('Distance', km(st.distance))}${stat('Time', hm(st.time))}${stat('Top speed', st.topSpeed.toFixed(1) + ' km/h')}${stat('Rollovers', st.rollovers)}${stat('Crane recoveries', st.recoveries)}${stat('Bridges crossed', st.bridges)}${stat('Creeks forded', st.creeks)}${stat('Medals', Object.keys(c.medals).length)}</div>
      ${vehicles ? `<h4>Vehicles</h4><table class="c-veh"><tr><th></th><th>Distance</th><th>Time</th><th>Top speed</th><th>Rollovers</th></tr>${vehicles}</table>` : ''}
      <h4>Trail completion</h4><div class="c-trails">${trails}</div>
      <h4>Achievements <small>${got} / ${ACHIEVEMENTS.length}</small></h4><div class="c-ach">${ach}</div>`;
  }
  // locked terrains: greyed cards with what they need (open-world unlocks, world/progress.js)
  setLocks(locks, medals) {
    $$('.card').forEach((c) => {
      const lk = locks[c.dataset.id];
      c.classList.toggle('locked', !!lk?.locked);
      let tag = c.querySelector('.lock');
      if (lk?.locked) {
        if (!tag) { tag = document.createElement('div'); tag.className = 'lock'; c.querySelector('.body').prepend(tag); }
        tag.textContent = `Locked · ${lk.need} medals`;
      } else tag?.remove();
    });
  }
  setCardLoading(id, on) { $$('.card').forEach((c) => c.classList.toggle('loading', on && c.dataset.id === id)); }

  setLevel(def, ch) {
    $('#m-hub').classList.toggle('hidden', def.id === 'hub');
    $$('.card').forEach((c) => c.classList.toggle('sel', c.dataset.id === def.id));
    $('#h-terrain').textContent = def.name;
    $('#h-stars').innerHTML = stars(def.stars);
    $('#h-diff').textContent = 'Difficulty: ' + def.difficulty;
    $('#title-level').innerHTML = `Terrain: <b>${def.name}</b> · ${def.terrain} · Best for ${def.bestFor.toLowerCase()}`;
    this.setChallenge(null);
    this.refreshChallenges(ch);
  }

  setPreset(p) { $$('#weather button').forEach((b) => b.classList.toggle('on', b.dataset.p === p)); }

  setState(s) {
    $('#title').classList.toggle('hidden', s !== 'title');
    $('#hud').classList.toggle('hidden', !(s === 'play' || s === 'paused'));
    $('#weather').classList.toggle('hidden', !(s === 'title' || s === 'paused' || s === 'play'));
    $('#weather').classList.toggle('compact', s === 'play');
    if (s !== 'paused') $('#menu').classList.add('hidden');
  }
  setTouch(on) { $('#touch').classList.toggle('hidden', !on); $('#hud').classList.toggle('touch-on', on); }
  flashKeys() { const k = $('#keys'); k.classList.remove('fade'); clearTimeout(this.keysT); this.keysT = setTimeout(() => k.classList.add('fade'), 12000); }
  setCamLabel(n) { $('#b-cam-l').textContent = n.toUpperCase(); }

  // ---------- vehicle picker (title screen and Settings): body shells on the same RC chassis
  initVehicles(list, current) {
    this.vehicles = list;
    const chips = list.map((v) => `<button data-veh="${v.id}" role="radio" title="${v.name}">${v.short}</button>`).join('');
    $('#veh-pick').innerHTML = chips; $('#s-veh').innerHTML = chips;
    $$('[data-veh]').forEach((b) => (b.onclick = () => this.emit('vehicle', b.dataset.veh)));
    // CC BY: credit each model's author, link the source and the license, and say it was changed
    const credited = list.filter((v) => v.credit).map(({ credit: c }) => `${this.creditHtml(c)} by ${c.author} (${c.changes})`);
    $('#credits').innerHTML = (credited.length ? `Vehicle bodies: ${credited.join(' and ')}, from Sketchfab under <a href="${list.find((v) => v.credit).credit.licenseUrl}" target="_blank" rel="noopener">CC BY 4.0</a>, adapted for the game. ` : '')
      + `Recovery crane: ${this.creditHtml(CRANE_CREDIT)} by ${CRANE_CREDIT.author} (${CRANE_CREDIT.changes}), from Sketchfab under <a href="${CRANE_CREDIT.licenseUrl}" target="_blank" rel="noopener">${CRANE_CREDIT.license}</a>. `
      + `Driver: ${this.creditHtml(DRIVER_CREDIT)} by ${DRIVER_CREDIT.author} (${DRIVER_CREDIT.changes}), from Sketchfab under <a href="${DRIVER_CREDIT.licenseUrl}" target="_blank" rel="noopener">${DRIVER_CREDIT.license}</a>.`;
    this.setVehicle(current);
  }
  creditHtml(c) { return `<a href="${c.url}" target="_blank" rel="noopener">“${c.title}”</a>`; }
  setVehicle(id) {
    const v = this.vehicles?.find((x) => x.id === id) || this.vehicles?.[0];
    if (!v) return;
    $$('[data-veh]').forEach((b) => { const on = b.dataset.veh === v.id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const c = v.credit;
    $('#veh-credit').innerHTML = c ? `${v.name} body: ${this.creditHtml(c)} by ${c.author}, <a href="${c.licenseUrl}" target="_blank" rel="noopener">${c.license}</a>, adapted (${c.changes}). Same RC chassis, tyres and handling.` : '';
  }

  // ---------- HUD
  buildCluster() {
    const set = (sel, html) => { const el = $(sel); if (el) el.insertAdjacentHTML('afterbegin', html); };
    set('#g-speedo', dialSVG('gs', { max: SPEED_MAX, major: 1, minor: 0.5 }));
    set('#g-tach', dialSVG('gt', { max: RPM_MAX, major: 5, minor: 2.5, red: 27.5, inner: true }));
    set('#g-bat', miniSVG('gb', 'E', 'F', ICON_BAT, false));
    set('#g-temp', miniSVG('gc', 'C', 'H', ICON_TEMP, true));
    this.needle = {
      speed: $('#g-speedo .needle'), rpm: $('#g-tach .needle'), throttle: $('#g-tach .inner-fill'),
      bat: $('#g-bat .needle'), temp: $('#g-temp .needle'),
    };
  }

  hud(d) {
    const turn = (el, deg) => { if (el) el.style.transform = `rotate(${deg.toFixed(1)}deg)`; };
    const k = (v) => Math.max(0, Math.min(1, v));
    const now = performance.now(), dt = this._hudT ? (now - this._hudT) / 1000 : 0; this._hudT = now;
    const ns = (this._ns ||= { speed: { v: 0, w: 0 }, rpm: { v: 0, w: 0 }, bat: { v: k(d.battery), w: 0 }, temp: { v: 0, w: 0 } });
    // the readouts are exact; the needles swing to them (needleStep)
    $('#t-speed').textContent = d.speed.toFixed(1);
    turn(this.needle.speed, DIAL0 + DIAL * needleStep(ns.speed, k(d.speed / SPEED_MAX), dt));
    turn(this.needle.rpm, DIAL0 + DIAL * needleStep(ns.rpm, k(d.rpm), dt));
    this.needle.throttle?.setAttribute('stroke-dasharray', `${(k(d.throttle) * 100).toFixed(1)} 100`);
    turn(this.needle.bat, 210 + 120 * needleStep(ns.bat, k(d.battery), dt));
    turn(this.needle.temp, 210 + 120 * needleStep(ns.temp, k((d.temp - 15) / 70), dt));
    $('#t-gear').textContent = d.gear;
    if (d.dir !== this._dir) { this._dir = d.dir; for (const i of $('#t-dir').children) i.classList.toggle('on', i.dataset.d === d.dir); }
    this.drivetrain(d);
    $('#t-batv').textContent = Math.round(d.battery * 100) + '%';
    $('#t-tracv').textContent = Math.round(d.traction * 100) + '%';
    $('#t-tempv').textContent = Math.round(d.temp) + '°';
    // warning lights, as on a dash: lit only while the condition holds
    $('#l-slip').classList.toggle('on', d.traction < 0.45 && d.throttle > 0.2);
    $('#l-bat').classList.toggle('on', d.battery < 0.2);
    $('#l-hot').classList.toggle('on', d.temp > 70);
    $('#h-surface').textContent = d.surface.toUpperCase();
    $('#recover').classList.toggle('hidden', !d.rolled);
  }

  // drivetrain panel: axle diagram + range / diff / dig state
  drivetrain(d) {
    const key = d.gear + d.diff + d.dig;
    if (key === this._dtKey) return;
    this._dtKey = key;
    const front = d.diff === 'LOCKED', rear = d.diff !== 'OPEN';
    $('#d-front').setAttribute('class', front ? '' : 'open');
    $('#d-rear').setAttribute('class', d.dig ? 'dug' : rear ? '' : 'open');
    $('#d-shaftR').setAttribute('class', d.dig ? 'dug' : '');
    $('#t-drive').textContent = d.dig ? 'DIG' : '4WD';
    $('#t-drive').classList.toggle('fwdonly', d.dig);
    $('#t-difflbl').textContent = d.diff === 'LOCKED' ? 'F+R LOCKED' : d.diff === 'FRONT OPEN' ? 'F OPEN · R LOCK' : 'F+R OPEN';
    $('#t-difflbl').classList.toggle('open', d.diff !== 'LOCKED');
    $('#t-range').textContent = d.gear === 'L' ? 'LOW' : 'HIGH';
    $('#l-low').classList.toggle('on', d.gear === 'L');
    $('#l-lock').classList.toggle('on', d.diff !== 'OPEN');
    $('#l-dig').classList.toggle('on', d.dig);
    $('#b-diff').classList.toggle('amber', d.diff !== 'LOCKED');
    $('#b-dig').classList.toggle('on', d.dig);
    $('#tc-range').textContent = d.gear === 'L' ? 'LOW' : 'HIGH';
    $('#tc-diff').classList.toggle('amber', d.diff !== 'LOCKED');
    $('#tc-diff').textContent = d.diff === 'LOCKED' ? 'LOCKED' : d.diff === 'OPEN' ? 'OPEN' : 'F OPEN';
    $('#tc-dig').classList.toggle('on', d.dig);
  }

  // the "drive into a ring" prompt (world/challengeRings.js); null hides it
  ringPrompt(html) {
    const el = $('#ring-prompt');
    if (!html) { el.classList.add('hidden'); return; }
    el.querySelector('.rp-text').innerHTML = html;
    el.classList.remove('hidden');
  }
  setChallenge(c, stateText = '') {
    const el = $('#h-challenge');
    if (!c) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    el.querySelector('.ch-name').textContent = c.name;
    el.querySelector('.ch-desc').textContent = c.desc;
    el.querySelector('.ch-state').textContent = stateText;
    if (stateText.startsWith('Drive')) el.querySelector('.ch-time').textContent = '0:00.0';
  }
  challengeTime(t) { $('#h-challenge .ch-time').textContent = t; }

  refreshChallenges(ch) {
    if (!ch) return;
    $('#ch-list').innerHTML = ch.list.map((c) => {
      const b = ch.bestFor(c), medal = ch.medalOf ? ch.medalOf(c) : null;
      const tier = c.tier ? `<span class="tier tier-${c.tier.toLowerCase()}">${c.tier}</span>` : '';
      const par = c.par ? ` <span class="par">Par ${fmtTime(c.par)}</span>` : '';
      const med = medal ? `<span class="medal medal-${medal}" title="${medal} medal"></span>` : '';
      return `<button class="ch-item ${ch.active?.id === c.id ? 'on' : ''}" data-id="${c.id}">
        <h4>${med}${c.name} ${tier}</h4><p>${c.desc}${par}</p>
        <div class="best">${ch.active?.id === c.id ? 'ACTIVE · TAP TO CLEAR' : 'BEST'}<b>${b ? fmtTime(b) : '—'}</b></div></button>`;
    }).join('') || '<p class="note">No challenges on this terrain.</p>';
    $$('.ch-item').forEach((b) => (b.onclick = () => this.emit('challenge', b.dataset.id)));
  }

  // Text only: toasts carry player names, room codes and server notices, so nothing in them is read as HTML.
  toast(title, sub) {
    const t = $('#toast');
    t.textContent = String(title ?? '');
    if (sub) {
      const small = document.createElement('small');
      small.textContent = String(sub);
      t.append(small);
    }
    t.classList.add('show');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.remove('show'), 2400);
  }

  openMenu(ch, career) { this.refreshChallenges(ch); this.renderCareer(career, this.levelNames); $('#menu').classList.remove('hidden'); this.tab('m-main'); }
  closeMenu() { $('#menu').classList.add('hidden'); }

  initSettings(s) {
    const seg = (id, key, val, ev) => {
      $$(`#${id} button`).forEach((b) => {
        b.classList.toggle('on', b.dataset[key] === val);
        b.onclick = () => { $$(`#${id} button`).forEach((x) => x.classList.toggle('on', x === b)); this.emit(ev, b.dataset[key]); };
      });
    };
    seg('s-quality', 'q', s.quality, 'quality');
    seg('s-touch', 'v', s.touch, 'touch');
    seg('s-dof', 'v', s.dof, 'dof');
    seg('s-fps', 'v', s.fps, 'fps');
    seg('s-amb', 'v', s.ambience || 'on', 'ambience');
    seg('s-diff', 'v', s.difficulty || 'normal', 'difficulty');
    seg('s-tyres', 'v', s.tyres || 'standard', 'tyres');
    // drag brake, on the instrument cluster: the button shows the strength. With the full cluster it switches the
    // drag brake on / off and the slider sets the strength; the compact (phone) cluster has no room for a slider,
    // so there a tap steps 100 -> 75 -> 50 -> 25 -> off -> 100
    let dragOn = s.dragBrake !== 'off', dragPct = s.dragPct ?? 100;
    const compact = matchMedia('(max-width: 720px), (orientation: landscape) and (max-height: 500px)');
    const drag = () => {
      $('#t-drag').value = dragPct; $('#t-drag').disabled = !dragOn;
      $('#b-drag').textContent = dragOn ? `DRAG ${dragPct}%` : 'DRAG OFF';
      $('#b-drag').classList.toggle('on', dragOn);
    };
    const set = (on, pct) => { const was = dragOn; dragOn = on; dragPct = pct; drag(); if (was !== on) this.emit('dragBrake', on ? 'on' : 'off'); this.emit('dragPct', pct); };
    drag();
    $('#b-drag').onclick = () => {
      if (!compact.matches) return set(!dragOn, dragOn || dragPct ? dragPct : 100);
      if (!dragOn) return set(true, 100);
      const steps = [100, 75, 50, 25], i = steps.indexOf(dragPct);
      if (i < 0 || i === steps.length - 1) set(i < 0 ? true : false, i < 0 ? 100 : dragPct); else set(true, steps[i + 1]);
    };
    $('#t-drag').oninput = (e) => set(dragOn, +e.target.value);
    $('#t-drag').onchange = (e) => e.target.blur();   // hand the arrow keys back to driving
    $('#s-vol').value = s.volume;
    $('#s-vol').oninput = (e) => this.emit('volume', +e.target.value);
    this.showFps(s.fps === 'on');
  }
  showFps(on) { $('#fps').classList.toggle('hidden', !on); }
  fps(n) { if (!$('#fps').classList.contains('hidden')) $('#fps').textContent = n + ' FPS'; }
}
