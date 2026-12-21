import { openGroundMaps, layoutName } from './groundMaps';
import { engagements, type Engagement } from './engagements';
import { preferences } from './preferences';
import { bindPanels, layoutLayers } from './layers';
import { bindFetch } from './discovery';
import { loadSession, Session, Unit, Player, GameEvent, Shot, sampleAt, radarAt, lerpCol, idxAt, fmtClock, Sample, outcomeText, shellLabel } from './data';
import { Viewer, Settings, COLORS, fmtAlt, fmtSpeed, fmtDist } from './scene';
import { Debrief } from './debrief';
import { Library } from './library';
import { NotchOverlay } from './notchOverlay';
import { loadWeapons } from './envelope';

const $ = (id: string) => document.getElementById(id)!;
function el(tag: string, cls = '', text = ''): HTMLElement { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

const DEFAULTS: Settings = {
  me: 'spurzz', wingmen: '', pkScope: 'all', liveRecord: false, activeMark: true, units: 'metric', labels: 'all', lblName: true, lblType: true, lblAlt: true, lblSpeed: false, missileLabels: true,
  acTrail: 30, msTrail: -1, missiles: true, cms: true, bombs: true, ground: true, ai: true, dead: false, sticks: true,
  radar: 'focus', desig: 'focus', seeker: true, msKeep: 'focus', view: '3d', scanZone: true, airfields: true, areas: false, trailStyle: 'ribbon', lineWidth: 2, vector: false, dlz: true, notchAssist: true, shade: true, grid: true,
  shells: true, mgRounds: true, shellKeep: 10, gunLines: 'focus', objects: true, trees: true,
};
const settings: Settings = Object.assign({}, DEFAULTS);
const prefs = preferences(settings, DEFAULTS);
const save = prefs.save;

const viewer = new Viewer($('canvasHost'), $('labels'), settings);
const notch = new NotchOverlay(seek);
viewer.updateNotch = (session,time) => notch.update(session,viewer,time,settings.notchAssist && session.units[viewer.selected]?.kind === 'aircraft');
let ses: Session | null = null;
let t = 0, playing = false, speed = 1, lastFrame = performance.now();
const SPEEDS = [0.25, 0.5, 1, 2, 4, 8, 16, 32, 64];
const tmp: Sample = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, i: 0, f: 0 };
const tmp2: Sample = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, i: 0, f: 0 };

// ---------- helpers ----------
function playerOf(u: Unit): Player | null { return ses && u.owner >= 0 ? ses.playerBySlot.get(u.owner) || null : null; }
function unitTitle(u: Unit): string {
  const p = u.kind === 'aircraft' || u.kind === 'ground' ? playerOf(u) : null;
  return p ? p.name : (u.ai ? u.name + ' (AI)' : u.name);
}
// the aircraft a player is flying at time tt (or the nearest one in time)
function unitOfPlayer(p: Player, tt: number): Unit | null {
  if (!ses || !p.units.length) return null;
  let best: Unit | null = null, bd = Infinity;
  for (const id of p.units) {
    const u = ses.units[id]; if (!u) continue;
    const d = tt < u.tStart ? u.tStart - tt : tt > u.tEnd ? tt - u.tEnd : 0;
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}
function weaponName(e: GameEvent): string {
  if (e.missile !== undefined && ses!.units[e.missile]) return ses!.units[e.missile].name;
  const w = String(e.weapon || ''); if (!w) return '';
  if (/^\d+(\.\d+)?mm_/i.test(w) || /ball/i.test(w)) return shellLabel(w);
  return w.replace(/^[a-z]{2,3}_/, '').replace(/_/g, ' ').toUpperCase();
}

// ---------- session list ----------
// A ground unit count also includes AI vehicles in Air RB missions.
const modeOptions = { other: [] as HTMLOptionElement[], ground: [] as HTMLOptionElement[], air: [] as HTMLOptionElement[] };
type BattleMode = keyof typeof modeOptions;
const lastReplay: Partial<Record<BattleMode,string>> = {};
const replayModes = new Map<string,BattleMode>();
let currentMode: BattleMode | undefined;
let lastRB: 'ground' | 'air' = 'ground';

function selectReplay(id: string) {
  const sel = $('session') as HTMLSelectElement;
  const button = $('battleMode') as HTMLButtonElement;
  const mode = replayModes.get(id) || 'other';
  if (mode !== currentMode) {
    currentMode = mode;
    const other = mode === 'other' ? (modeOptions[lastRB].length ? lastRB : 'air') :
      mode === 'ground' ? 'air' : 'ground';
    if (mode !== 'other') lastRB = mode;
    const extra = $('otherReplays');
    extra.hidden = mode === 'other' || !modeOptions.other.length;
    extra.onclick = () => open(lastReplay.other || modeOptions.other[0].value);
    sel.replaceChildren(...modeOptions[mode]);
    button.hidden = false;
    button.disabled = modeOptions[other].length === 0;
    button.textContent = mode === 'other' ? 'Other' : mode === 'ground' ? 'Ground RB' : 'Air RB';
    button.classList.toggle('ground', mode === 'ground');
    const target = other === 'ground' ? 'Ground RB' : 'Air RB';
    button.title = button.disabled ? 'No saved ' + target + ' matches' :
      'Switch to ' + target + ' (' + modeOptions[other].length + ' matches)';
    button.setAttribute('aria-label', button.textContent + '. ' + button.title);
    button.onclick = () => open(lastReplay[other] || modeOptions[other][0].value);
  }
  sel.value = id;
  lastReplay[mode] = id;
}

async function boot() {
  await prefs.load();
  if (settings.liveRecord) setLive(true);
  prefs.bind(() => { viewer.paintTerrain(); viewer.restyle(); });
  $('playerSearch').oninput = filterPlayers;
  bindPanels(); bindDisplay(); bindTop(); bindBar(); bindTabs(); bindFetch(prettyLevel); loadWeapons();
  let list: any;
  try { list = await (await fetch('/api/sessions')).json(); } catch (e) { loading('Could not reach the viewer program.\nIs wtviewer still running?'); return; }
  const sel = $('session') as HTMLSelectElement;
  if (!list.sessions.length) {
    loading('No converted matches found in\n' + list.sessionsFolder + '\n\nUse “+ Add match” to browse recent battles or paste a replay link,\nor drag a downloaded replay zip onto tools\\convert.bat.');
    return;
  }
  for (const s of list.sessions) {
    const o = document.createElement('option'); o.value = s.id;
    const when = s.startTimeUtc ? new Date(s.startTimeUtc).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    o.textContent = (s.mission?.includes('/tanks/') ? layoutName(s.mission) : prettyLevel(s.level)) + ' — ' + when + (s.terrain ? '' : ' (no terrain)');
    const mode: BattleMode = s.mode === 'ground' || s.mode === 'air' ? s.mode : 'other';
    replayModes.set(s.id, mode);
    modeOptions[mode].push(o);
  }
  const want = new URLSearchParams(location.search).get('s');
  sel.onchange = () => open(sel.value);
  await open(list.sessions.find((s: any) => s.id === want)?.id || list.sessions.find((s:any)=>s.mode==='ground'||s.mode==='air')?.id || list.sessions[0].id);
  requestAnimationFrame(frame);
}
function prettyLevel(l: string): string { return (l || '').replace(/^(air|avg)_/, '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }
function loading(msg: string | null) { $('loading').style.display = msg === null ? 'none' : 'flex'; if (msg !== null) $('loadingText').textContent = msg; }

let latestOpen = 0;
async function open(id: string) {
  debrief.invalidate();
  selectReplay(id);
  const request = ++latestOpen;
  playing = false; setPlayIcon();
  loading('Loading…');
  try {
    const loaded = await loadSession(id, msg => { if (request === latestOpen) loading(msg); });
    if (request !== latestOpen) return;
    ses = loaded;
  } catch (e: any) {
    if (request !== latestOpen) return;
    loading('Could not open this match.\n' + (e && e.message || e)); return; }
  ($('playerSearch') as HTMLInputElement).value = '';
  $('btnGroundMaps').hidden = !ses.ground || replayModes.get(id)!=='ground';
  prefs.enter(ses.ground);
  layoutLayers(ses.ground); showTab('display');
  viewer.setSession(ses); syncFollowBtn();
  const warning = $('decodeWarning');
  const failed = (ses.manifest.selfChecks || []).filter((c:any) => c.status === 'fail');
  warning.hidden = failed.length === 0;
  warning.textContent = failed.length + ' decoder check' + (failed.length === 1 ? '' : 's') + ' failed · Match data may be inaccurate  ×';
  warning.title = failed.map((c:any) => c.name + ' — ' + c.value).join('\n') + '\nClick to dismiss';
  warning.onclick = () => { warning.hidden = true; };
  loadOwnship(id);
  debrief.invalidate();
  if (!$('debrief').hidden) debrief.open();
  viewer.onSelect = (uid, shift) => select(uid, shift);
  viewer.onFollowChange = () => syncFollowBtn();
  viewer.onHover = (uid, x, y) => {
    const tip = $('tip');
    if (uid < 0 || !ses) { tip.hidden = true; return; }
    const u = ses.units[uid]; sampleAt(u, Math.min(Math.max(t, u.tStart), u.tEnd), tmp2);
    const sp = u.speed ? lerpCol(u.speed, tmp2, u.n) : speedOf(u, t);
    tip.textContent = (u.kind === 'aircraft' ? unitTitle(u) + ' · ' + u.name : u.name + (u.parent >= 0 && ses.units[u.parent] ? ' from ' + unitTitle(ses.units[u.parent]) : '')) +
      '\n' + fmtAlt(tmp2.y, settings.units) + ' · ' + fmtSpeed(sp, settings.units);
    tip.style.transform = `translate(${Math.round(x + 14)}px, ${Math.round(y + 14)}px)`; tip.hidden = false;
  };
  const me = viewer.meSlot >= 0 ? ses.playerBySlot.get(viewer.meSlot)! : null;
  if (me) me.highlight = true;
  viewer.restyle();
  t = ses.t0;
  $('matchInfo').textContent = prettyLevel(ses.levelName) + ' · ' + fmtClock(ses.t1 - ses.t0) + ' · ' + ses.players.length + ' players' + (ses.terrain ? '' : ' · no terrain file for this map');
  $('dur').textContent = fmtClock(ses.t1 - ses.t0);
  buildPlayers(); buildEvents(); drawStrip(); renderSelected(true);
  setMode(settings.view === '2d' ? '2d' : '3d');
  loading(null);
}

// ---------- players panel ----------
function buildPlayers() {
  const host = $('players'); host.innerHTML = '';
  if (!ses) return;
  const teams = [...new Set(ses.players.map(p => p.team))].sort((a, b) => (a === viewer.myTeam ? -1 : b === viewer.myTeam ? 1 : a - b));
  for (const team of teams) {
    const list = ses.players.filter(p => p.team === team).sort((a, b) => (b.results.score || 0) - (a.results.score || 0));
    const head = el('div', 'team');
    const sw = el('i'); const anyU = list[0] && ses.units[list[0].units[0]];
    const teamColor = anyU ? (anyU.team === (viewer.myTeam || 1) ? COLORS.friend : COLORS.enemy) : COLORS.neutral;
    sw.style.background = hex(teamColor); head.appendChild(sw);
    head.appendChild(el('span', '', (viewer.myTeam ? (team === viewer.myTeam ? 'My team' : 'Enemy team') : 'Team ' + team) + ' · ' + list.length));
    const tb = el('button', '', list.every(p => p.hidden) ? 'Show' : 'Hide') as HTMLButtonElement;
    tb.onclick = () => { const hide = !list.every(p => p.hidden); for (const p of list) p.hidden = hide; viewer.restyle(); buildPlayers(); };
    head.appendChild(tb); host.appendChild(head);
    for (const p of list) {
      const row = el('div', 'pl' + (p.slot === viewer.meSlot ? ' me' : '') + (p.hidden ? ' hidden' : ''));
      row.dataset.slot = String(p.slot);
      const eye = el('button', 'ic' + (p.hidden ? '' : ' on'), p.hidden ? '○' : '●') as HTMLButtonElement; eye.title = p.hidden ? 'Show this player' : 'Hide this player';
      eye.onclick = e => { e.stopPropagation(); p.hidden = !p.hidden; viewer.restyle(); buildPlayers(); };
      const star = el('button', 'ic star' + (p.highlight ? ' on' : ''), p.highlight ? '★' : '☆') as HTMLButtonElement; star.title = 'Highlight this player';
      star.onclick = e => { e.stopPropagation(); p.highlight = !p.highlight; viewer.restyle(); buildPlayers(); };
      const mid = el('div');
      mid.appendChild(el('div', 'nm', p.name));
      const u0 = ses.units[p.units[0]];
      mid.appendChild(el('div', 'ac', u0 ? [...new Set(p.units.map(id => ses!.units[id].name))].join(', ') : (ses.ground ? 'did not play' : 'did not fly')));
      const r = p.results;
      const kd = el('div', 'kd', ses.ground ? ((r.groundKills || 0) + (r.kills || 0)) + ' / ' + (r.deaths || 0) : (r.kills || 0) + ' / ' + (r.deaths || 0));
      kd.title = ses.ground ? 'Kills (ground + air) / deaths' : 'Air kills / deaths';
      row.append(eye, star, mid, kd);
      row.tabIndex = 0;
      row.title = 'Select · Double-click to follow';
      row.onkeydown = e => { if (e.key === 'Enter' && e.target === row) row.click(); };
      row.onclick = () => { const u = unitOfPlayer(p, t); if (u) select(u.id, false); };
      row.ondblclick = () => { const u = unitOfPlayer(p, t); if (u) { select(u.id, false); viewer.setFollow(u.id); syncFollowBtn(); } };
      host.appendChild(row);
    }
  }
  markPlayers(); filterPlayers();
}
function filterPlayers() {
  const query = ($('playerSearch') as HTMLInputElement).value.trim().toLowerCase();
  for (const row of $('players').querySelectorAll<HTMLElement>('.pl')) {
    row.hidden = !row.textContent!.toLowerCase().includes(query);
  }
  for (const head of $('players').querySelectorAll<HTMLElement>('.team')) {
    let row = head.nextElementSibling;
    while (row?.classList.contains('pl') && (row as HTMLElement).hidden) row = row.nextElementSibling;
    head.hidden = !row?.classList.contains('pl');
  }
}
function markPlayers() {
  if (!ses) return;
  const selU = viewer.selected >= 0 ? ses.units[viewer.selected] : null;
  for (const row of Array.from($('players').querySelectorAll('.pl')) as HTMLElement[]) {
    const p = ses.playerBySlot.get(Number(row.dataset.slot))!;
    const last = p.units.length ? ses.units[p.units[p.units.length - 1]] : null;
    row.classList.toggle('down', !!last && last.destroyed && t > last.tEnd);
    row.classList.toggle('sel', !!selU && selU.owner === p.slot);
  }
}
function involvedWithMe(): Set<number> {
  const out = new Set<number>(); if (!ses || viewer.meSlot < 0) return out;
  const me = viewer.meSlot; out.add(me);
  const mine = new Set(ses.playerBySlot.get(me)!.units);
  const add = (uid: number | undefined) => { if (uid === undefined) return; const u = ses!.units[uid]; if (u && u.owner >= 0) out.add(u.owner); };
  for (const e of ses.events) {
    if (e.type === 'kill') {
      const vOwner = e.victim !== undefined && ses.units[e.victim] ? ses.units[e.victim].owner : -1;
      if (e.killerPlayer === me) add(e.victim);
      if (vOwner === me) { if (e.killerPlayer !== undefined) out.add(e.killerPlayer); add(e.killer); }
    } else if (e.type === 'message' && e.units && e.units.some((id: number) => mine.has(id))) for (const id of e.units) add(id);
  }
  for (const u of ses.units) {
    if (!u.radar) continue;
    const isMine = mine.has(u.id);
    for (const r of u.radar) for (const id of r.targets) { if (isMine) add(id); else if (mine.has(id)) out.add(u.owner); }
  }
  out.delete(-1);
  return out;
}

// ---------- selection ----------
function select(uid: number, shift: boolean) {
  if (!ses) return;
  if (shift && viewer.selected >= 0 && uid !== viewer.selected) viewer.measure = uid;
  else { viewer.selected = uid; if (viewer.measure === uid) viewer.measure = -1; }
  viewer.restyle(); markPlayers(); showTab('selected'); drawStrip();
}
function clearSelection() { viewer.selected = -1; viewer.measure = -1; viewer.setFollow(-1); viewer.restyle(); markPlayers(); renderSelected(true); syncFollowBtn(); drawStrip(); }
function syncFollowBtn() { renderSelected(true); $('btnFollow').classList.toggle('on', viewer.follow >= 0); $('btnFollow').textContent = viewer.follow >= 0 ? 'Following' : 'Follow'; }

let selBuiltFor = -2;
function renderSelected(rebuild: boolean) {
  const body = $('selBody');
  if (!ses || viewer.selected < 0) { if (selBuiltFor !== -1) { body.className = 'muted'; body.textContent = 'Click an aircraft, vehicle or missile.'; selBuiltFor = -1; } return; }
  const u = ses.units[viewer.selected];
  if (rebuild || selBuiltFor !== u.id) {
    selBuiltFor = u.id; body.className = ''; body.innerHTML = '';
    const p = playerOf(u);
    body.appendChild(el('div', 'selName', u.kind === 'aircraft' || u.kind === 'ground' ? unitTitle(u) : u.name));
    let sub = '';
    if (u.kind === 'aircraft' || (u.kind === 'ground' && p)) sub = u.name + (p && p.clan ? ' · ' + p.clan : '');
    else if (u.kind === 'missile') { const par = u.parent >= 0 ? ses.units[u.parent] : null; sub = (u.missile && u.missile.guidance ? guidanceText(u.missile.guidance) + ' · ' : '') + (par ? 'launched by ' + unitTitle(par) : ''); }
    body.appendChild(el('div', 'selSub', sub));
    if (p && p.units.length > 1 && (u.kind === 'ground' || u.kind === 'aircraft')) {
      const spawn = document.createElement('select');
      spawn.id = 'spawn'; spawn.setAttribute('aria-label','Switch vehicle or spawn');
      for (const id of p.units) {
        const unit = ses.units[id];
        spawn.add(new Option(fmtClock(unit.tStart - ses.t0) + ' · ' + unit.name, String(id)));
      }
      spawn.value = String(u.id);
      spawn.onchange = () => {
        const next = ses!.units[Number(spawn.value)], follow = viewer.follow === u.id;
        seek(next.tStart); select(next.id, false);
        if (follow) { viewer.setFollow(next.id); syncFollowBtn(); }
      };
      body.appendChild(spawn);
    }
    const btns = el('div', 'btnRow');
    const bf = el('button', viewer.follow === u.id ? 'on' : '', viewer.follow === u.id ? 'Following' : 'Follow') as HTMLButtonElement; bf.onclick = () => { viewer.setFollow(viewer.follow === u.id ? -1 : u.id); syncFollowBtn(); };
    btns.appendChild(bf);
    if (u.kind === 'aircraft' || u.kind === 'ground') {
      const key = u.kind === 'ground' ? 'shells' : 'notchAssist';
      const action = el('button','', (settings[key] ? 'Hide ' : 'Show ') + (key === 'shells' ? 'shell arcs' : 'notch assist'));
      action.onclick = () => {
        document.querySelector<HTMLInputElement>('[data-set=' + key + ']')!.click();
        renderSelected(true);
      };
      btns.appendChild(action);
    }
    if (u.kind === 'missile' && u.parent >= 0) { const b = el('button', '', 'Select launcher') as HTMLButtonElement; b.onclick = () => select(u.parent, false); btns.appendChild(b); }
    const bs = el('button', '', 'Go to start') as HTMLButtonElement; bs.onclick = () => seek(u.tStart); btns.appendChild(bs);
    const bc = el('button', '', 'Clear') as HTMLButtonElement; bc.onclick = clearSelection; btns.appendChild(bc);
    body.appendChild(btns);
    const kv = el('div', 'kv'); kv.id = 'selKV'; body.appendChild(kv);
    if (u.kind === 'missile') {
      const l = ses.launchByMissile.get(u.id);
      body.appendChild(el('div', 'cap', 'Missile energy'));
      const act = u.seekerMode ? Array.from(u.seekerMode).indexOf(2) : -1;
      debrief.energyChart(body, { missile: u.id, target: l && l.target !== undefined ? l.target : -1, activeT: act >= 0 ? u.t[act] : null });
    }
    const charts: [string, string][] = [['alt', 'Altitude'], ['spd', 'Speed']];
    if (own.has(u.id)) charts.push(['oG', 'G (from your game)'], ['oAoA', 'Angle of attack (from your game)'], ['oIAS', 'Indicated airspeed (from your game)']);
    if (u.kind === 'ground') charts.splice(0, 1);   // speed only
    if (u.kind === 'aircraft' || u.kind === 'missile' || u.kind === 'ground') {
      for (const [key, cap] of charts) {
        const c = el('div', 'chart'); const capEl = el('div', 'cap'); capEl.append(el('span', '', cap), el('span', '', '')); capEl.id = 'cap-' + key;
        const cv = document.createElement('canvas'); cv.id = 'chart-' + key;
        cv.onclick = ev => { const r = cv.getBoundingClientRect(); seek(u.tStart + (u.tEnd - u.tStart) * (ev.clientX - r.left) / r.width); };
        c.append(capEl, cv); body.appendChild(c);
      }
    }
  }
  // live values
  const kv = $('selKV'); kv.innerHTML = '';
  const add = (k: string, v: string, wide = false) => { const d = el('div', wide ? 'wide' : ''); d.append(el('span', '', k), el('b', '', v)); kv.appendChild(d); };
  const alive = t >= u.tStart && t <= u.tEnd;
  if (!alive) add('Status', t < u.tStart ? 'Not yet in the match (starts ' + fmtClock(u.tStart - ses.t0) + ')' : (u.destroyed ? 'Destroyed at ' : 'Ended at ') + fmtClock(u.tEnd - ses.t0), true);
  const tt = Math.min(Math.max(t, u.tStart), u.tEnd);
  sampleAt(u, tt, tmp);
  const spd = u.speed ? lerpCol(u.speed, tmp, u.n) : speedOf(u, tt);
  const mach = u.mach ? lerpCol(u.mach, tmp, u.n) : NaN, agl = u.agl ? lerpCol(u.agl, tmp, u.n) : NaN;
  if (u.kind === 'ground') { groundPanel(u, tt, spd, add); drawChart('spd', u, (i) => speedIdx(u, i), v => fmtSpeed(v, settings.units)); return; }
  add('Altitude', fmtAlt(tmp.y, settings.units) + (isFinite(agl) ? ' (' + fmtAlt(Math.max(0, agl), settings.units) + ' above ground)' : ''), isFinite(agl));
  add('Speed', fmtSpeed(spd, settings.units)); if (isFinite(mach)) add('Mach', mach.toFixed(2));
  if (u.kind === 'aircraft') {
    add('Heading', String(Math.round((tmp.heading + 360) % 360)).padStart(3, '0') + '°'); add('G (estimated)', lerpCol(u.g, tmp, u.n).toFixed(1));
    add('Pitch', tmp.pitch.toFixed(0) + '°'); add('Roll', tmp.roll.toFixed(0) + '°');
    const r = radarAt(u, tt);
    if (r) {
      add('Radar', (r.sensor || 'Radar') + ' — ' + (r.on ? (r.label || r.state) : 'off'), true);
      if (r.targets.length) add('Locked on', r.targets.map(id => ses!.units[id] ? unitTitle(ses!.units[id]) : '?').join(', '), true);
    }
    const lockedBy: string[] = [];
    for (const o of ses.units) { if (o.kind !== 'aircraft' || !o.radar || o.id === u.id) continue; const rr = radarAt(o, tt); if (rr && rr.targets.includes(u.id) && tt >= o.tStart && tt <= o.tEnd) lockedBy.push(unitTitle(o)); }
    if (lockedBy.length) add('Locked by', lockedBy.join(', '), true);
    const ol = own.get(u.id);
    if (ol && tt >= ol.T[0] && tt <= ol.T[ol.T.length - 1]) {
      const i = ownIdx(ol, tt);
      add('From your game', 'IAS ' + fmtSpeed(ol.IAS[i] / 3.6, settings.units) + ' · AoA ' + ol.AoA[i].toFixed(1) + '° · G ' + ol.Ny[i].toFixed(1), true);
      add('Throttle', Math.round(ol.Throttle[i]) + '%'); add('Fuel', Math.round(ol.Fuel[i]) + ' kg' + (ol.FuelMax[i] > 0 ? ' (' + Math.round(100 * ol.Fuel[i] / ol.FuelMax[i]) + '%)' : ''));
      add('Matched', 'clock offset ' + (ol.offsetMs / 1000).toFixed(2) + ' s · fit ' + ol.correlation.toFixed(2) + ' · height error ' + ol.rmseAltM.toFixed(0) + ' m', true);
    }
    const ps = u.owner >= 0 ? ses.stats.get(u.owner) : null;
    if (ps) {
      add('Flight time (match)', fmtClock(ps.flightTimeS * 1000)); add('Distance flown', fmtDist(ps.distanceKm * 1000, settings.units));
      add('Highest G', ps.maxG.toFixed(1)); add('Top speed', 'Mach ' + ps.maxMach.toFixed(2));
      add('Missiles fired / kills', ps.missilesFired + ' / ' + ps.missileKills); add('Missiles fired at them', String(ps.missilesFiredAtPlayer));
    }
  } else if (u.kind === 'missile') {
    const i = idxAt(u, tt); const sm = u.seekerMode ? u.seekerMode[i] : 0;
    add('Seeker', sm === 2 ? 'Tracking' : sm === 1 ? 'Searching' : '—'); add('Flight time', ((tt - u.tStart) / 1000).toFixed(1) + ' s');
    const spec = u.missile && u.missile.spec;
    if (spec && spec.maxG) { add('Missile limit', spec.maxG + ' G'); add('Top speed (game data)', 'Mach ' + spec.machMax); }
    const l = ses.launchByMissile.get(u.id);
    if (l) {
      if (l.target !== undefined && ses.units[l.target]) add('Fired at', unitTitle(ses.units[l.target]) + ' (' + ses.units[l.target].name + ')', true);
      if (l.rangeM !== undefined) { add('Launch range', fmtDist(l.rangeM, settings.units)); add('Target aspect', l.aspectDeg === undefined ? '—' : l.aspectDeg + '° ' + (l.aspectDeg < 60 ? '(head-on)' : l.aspectDeg > 120 ? '(tail)' : '(beam)')); }
      if (l.closureMs !== undefined) { add('Closure at launch', fmtSpeed(l.closureMs, settings.units)); add('Off the nose', l.offBoresightDeg + '°'); }
      add(l.outcome === 'kill' ? 'Result' : 'Result (estimate, ' + l.confidence + ' confidence)', outcomeText(l), true);
    } else {
      const hit = ses.kills.find(e => e.missile === u.id);
      add('Result', hit ? 'Kill' : 'No kill recorded', true);
    }
  }
  drawChart('alt', u, (i) => u.y[i], v => fmtAlt(v, settings.units));
  drawChart('spd', u, (i) => speedIdx(u, i), v => fmtSpeed(v, settings.units));
  const ol2 = own.get(u.id);
  if (ol2) {
    drawOwnChart('oG', ol2, ol2.Ny, u, v => v.toFixed(1) + ' G');
    drawOwnChart('oAoA', ol2, ol2.AoA, u, v => v.toFixed(0) + '°');
    drawOwnChart('oIAS', ol2, ol2.IAS, u, v => fmtSpeed(v / 3.6, settings.units));
  }
}
// ---------- ground vehicle ----------
const CLASS_TEXT: { [k: string]: string } = { cannon: 'Cannon', mg: 'Machine gun', atgm: 'Missile launcher', smoke: 'Smoke', unknown: 'Other' };
function groundPanel(u: Unit, tt: number, spd: number, add: (k: string, v: string, wide?: boolean) => void) {
  add('Speed', fmtSpeed(spd, settings.units));
  add('Hull heading', String(Math.round((tmp.heading + 360) % 360)).padStart(3, '0') + '°');
  if (u.pitch && isFinite(tmp.pitch)) add('Hull tilt', 'pitch ' + tmp.pitch.toFixed(0) + '° · roll ' + tmp.roll.toFixed(0) + '°');
  if (u.gunBearing) {
    const i = idxAt(u, tt), gb = u.gunBearing[i];
    if (isFinite(gb)) {
      const rel = ((gb - tmp.heading + 540) % 360) - 180;
      add('Gun', String(Math.round((gb + 360) % 360)).padStart(3, '0') + '° · ' + (Math.abs(rel) < 3 ? 'straight ahead' : Math.round(Math.abs(rel)) + '° ' + (rel > 0 ? 'right' : 'left')) +
        (u.gunElev && isFinite(u.gunElev[i]) ? ' · elevation ' + u.gunElev[i].toFixed(1) + '°' : ''), true);
    }
  }
  const shots = ses!.shots ? ses!.shots.byUnit.get(u.id) || [] : [];
  if (!shots.length) return;
  // per weapon: rounds fired so far, last shell, reload
  const byW = new Map<number, Shot[]>();
  for (const s of shots) { if (s.t > tt) break; let l = byW.get(s.weapon); if (!l) { l = []; byW.set(s.weapon, l); } l.push(s); }
  const ws = [...byW.keys()].sort((a, b) => a - b);
  for (const w of ws) {
    const l = byW.get(w)!, last = l[l.length - 1];
    const ready = last.t + last.reloadS * 1000;
    const name = CLASS_TEXT[last.cls] + (last.caliberMm ? ' ' + (last.caliberMm < 20 ? last.caliberMm.toFixed(1) : Math.round(last.caliberMm)) + ' mm' : '');
    let v = l.length + (last.cls === 'mg' ? ' bursts' : ' shots');
    if (last.cls !== 'mg' && last.cls !== 'smoke') {
      v += ' · last ' + (last.shell ? shellLabel(last.shell) + (last.shellSource === 'guess' ? ' (guessed)' : '') : '?');
      if (last.reloadS >= 1) v += tt < ready ? ' · reloading, ready in ' + ((ready - tt) / 1000).toFixed(1) + ' s' : ' · ready';
      else if (last.reloadS > 0 && last.cls === 'cannon') v += ' · ' + Math.round(60 / last.reloadS) + ' rounds/min';
      if (last.ammoLeft >= 0) v += ' · ' + last.ammoLeft + ' of that round left';
    }
    add(name, v, true);
  }
  const kills = shots.filter(s => s.kill && s.t <= tt).length;
  if (kills) add('Kills by its shots (so far)', String(kills));
  const last = shots.filter(s => s.t <= tt && s.cls === 'cannon').pop();
  if (last) {
    const tgt = last.hit >= 0 ? ses!.units[last.hit] : null;
    const res = last.kill ? 'killed ' + (tgt ? unitTitle(tgt) : '?') : last.end === 'vehicle' && tgt ? 'arc reaches ' + unitTitle(tgt) : last.end === 'ground' ? 'arc lands on the ground' : last.end === 'range' ? 'flew out of range' : '—';
    add('Last cannon shot', fmtClock(last.t - ses!.t0) + ' · ' + res + (last.elevAdj ? ' (arc fitted to the target, ' + last.elevAdj.toFixed(2) + '°)' : ''), true);
  }
}

// ---------- own-ship telemetry from the game (live.go) ----------
interface OwnLife { unit: number; aircraft: string; offsetMs: number; correlation: number; rmseAltM: number; overlapS: number;
  T: number[]; IAS: number[]; TAS: number[]; Mach: number[]; Alt: number[]; Vy: number[]; AoA: number[]; AoS: number[]; Ny: number[]; Wx: number[]; Throttle: number[]; Fuel: number[]; FuelMax: number[]; }
let own = new Map<number, OwnLife>();
async function loadOwnship(id: string) {
  own = new Map();
  try {
    const r = await fetch('/api/ownship/' + id + '?me=' + encodeURIComponent(settings.me || ''));
    const j = await r.json();
    if (!ses || ses.id !== id) return;
    for (const l of j.lives || []) own.set(l.unit, l);
    if (own.size) renderSelected(true);
  } catch (e) { /* none */ }
}
function ownIdx(l: OwnLife, tt: number): number {
  let lo = 0, hi = l.T.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (l.T[m] <= tt) lo = m; else hi = m - 1; }
  return lo;
}
function drawOwnChart(key: string, l: OwnLife, vals: number[], u: Unit, fmt: (v: number) => string, color = '#ffb347') {
  const cv = document.getElementById('chart-' + key) as HTMLCanvasElement | null; if (!cv) return;
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext('2d')!; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  let lo = Infinity, hi = -Infinity; for (const v of vals) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!isFinite(lo)) return; if (hi - lo < 1) hi = lo + 1;
  const X = (tt: number) => (tt - u.tStart) / Math.max(1, u.tEnd - u.tStart) * w, Y = (v: number) => h - 5 - (v - lo) / (hi - lo) * (h - 10);
  const step = Math.max(1, Math.floor(vals.length / w));
  x.strokeStyle = color; x.lineWidth = 1.5; x.lineJoin = 'round'; x.beginPath();
  for (let i = 0; i < vals.length; i += step) { const px = X(l.T[i]), py = Y(vals[i]); if (i === 0) x.moveTo(px, py); else x.lineTo(px, py); }
  x.stroke();
  const tt = Math.min(Math.max(t, u.tStart), u.tEnd), i = ownIdx(l, tt);
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X(tt), 0); x.lineTo(X(tt), h); x.stroke();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X(tt), Y(vals[i]), 3, 0, 7); x.fill();
  const cap = document.getElementById('cap-' + key); if (cap) (cap.lastChild as HTMLElement).textContent = fmt(lo) + ' – ' + fmt(hi);
}
async function setLive(on: boolean) {
  try { await fetch('/api/live?on=' + (on ? 1 : 0), { method: 'POST' }); } catch (e) { /* ignore */ }
  pollLive();
}
async function pollLive() {
  const b = $('liveBadge'), info = $('liveInfo');
  try {
    const s = await (await fetch('/api/live')).json();
    b.hidden = !s.on; b.classList.toggle('rec', !!s.recording);
    b.textContent = s.recording ? '● REC ' + s.aircraft : s.error ? 'Game not found' : 'Waiting for the game';
    info.textContent = !s.on ? 'Off. When on, keep this viewer open while you play; each flight is saved in sessions\\live.'
      : s.recording ? 'Recording ' + s.aircraft + ' (' + s.samples + ' samples).' + (s.savedThisSession ? ' ' + s.savedThisSession + ' flight(s) saved.' : '')
      : (s.error ? s.error + '. ' : 'Waiting for you to spawn. ') + (s.savedThisSession ? s.savedThisSession + ' flight(s) saved.' : '');
  } catch (e) { /* ignore */ }
}
setInterval(() => { if (settings.liveRecord) pollLive(); }, 3000);

function guidanceText(g: string): string { return ({ ARH: 'Active radar', SARH: 'Semi-active radar', IR: 'Infrared' } as any)[g] || g; }
function speedIdx(u: Unit, i: number): number {
  if (u.speed) return u.speed[i];
  const a = Math.max(0, i - 2), b = Math.min(u.n - 1, i + 2); const dt = (u.t[b] - u.t[a]) / 1000;
  return dt > 0 ? Math.hypot(u.x[b] - u.x[a], u.y[b] - u.y[a], u.z[b] - u.z[a]) / dt : 0;
}
function speedOf(u: Unit, tt: number): number { return speedIdx(u, idxAt(u, tt)); }

function drawChart(key: string, u: Unit, val: (i: number) => number, fmt: (v: number) => string) {
  const cv = document.getElementById('chart-' + key) as HTMLCanvasElement | null; if (!cv) return;
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext('2d')!; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  let lo = Infinity, hi = -Infinity; const step = Math.max(1, Math.floor(u.n / w));
  for (let i = 0; i < u.n; i += step) { const v = val(i); if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!isFinite(lo)) return; if (hi - lo < 1) hi = lo + 1;
  const X = (tt: number) => (tt - u.tStart) / Math.max(1, u.tEnd - u.tStart) * w, Y = (v: number) => h - 5 - (v - lo) / (hi - lo) * (h - 10);
  x.strokeStyle = '#4da3ff'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath();
  for (let i = 0; i < u.n; i += step) { const px = X(u.t[i]), py = Y(val(i)); if (i === 0) x.moveTo(px, py); else x.lineTo(px, py); }
  x.stroke();
  const tt = Math.min(Math.max(t, u.tStart), u.tEnd), i = idxAt(u, tt);
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(X(tt), 0); x.lineTo(X(tt), h); x.stroke();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X(tt), Y(val(i)), 3, 0, 7); x.fill();
  const cap = document.getElementById('cap-' + key); if (cap) (cap.lastChild as HTMLElement).textContent = fmt(lo) + ' – ' + fmt(hi);
}

// ---------- measure ----------
function renderMeasure() {
  const box = $('measure');
  if (!ses || viewer.selected < 0 || viewer.measure < 0) { box.hidden = true; return; }
  const a = ses.units[viewer.selected], b = ses.units[viewer.measure];
  if (t < a.tStart || t > a.tEnd || t < b.tStart || t > b.tEnd) { box.hidden = true; return; }
  const range = (tt: number) => { sampleAt(a, tt, tmp); sampleAt(b, tt, tmp2); return Math.hypot(tmp.x - tmp2.x, tmp.y - tmp2.y, tmp.z - tmp2.z); };
  const r0 = range(Math.max(a.tStart, b.tStart, t - 250)), r1 = range(t);
  const brg = (Math.atan2(tmp2.x - tmp.x, tmp2.z - tmp.z) * 180 / Math.PI + 360) % 360;
  const closure = (r0 - r1) / Math.max(0.05, Math.min(250, t - Math.max(a.tStart, b.tStart)) / 1000);
  const dAlt = tmp2.y - tmp.y;
  box.hidden = false; box.innerHTML = '';
  box.append(el('b', '', unitTitle(a)), document.createTextNode(' → '), el('b', '', unitTitle(b)),
    document.createTextNode('   range ' + fmtDist(r1, settings.units) + ' · bearing ' + String(Math.round(brg)).padStart(3, '0') + '° · ' + (dAlt >= 0 ? '+' : '−') + fmtAlt(Math.abs(dAlt), settings.units) + ' · closing ' + fmtSpeed(closure, settings.units)));
  const dz = viewer.dlzInfo;
  if (dz && dz.rmax > 0) {
    const where = dz.rne > 0 && dz.range <= dz.rne ? 'inside no-escape range' : dz.range <= dz.rmax ? 'inside max range only' : 'out of range';
    box.appendChild(el('div', 'dlz', dz.missile + ' · horizontal max ' + fmtDist(dz.rmax, settings.units) + ' · no-escape ' + fmtDist(dz.rne, settings.units) + ' — ' + where + ' (estimate)'));
  }
  const x = el('button', '', '×') as HTMLButtonElement; x.onclick = () => { viewer.measure = -1; viewer.restyle(); }; box.appendChild(x);
}

// ---------- events ----------
let catalog:Engagement[] = [], visible:Engagement[] = [];
let currentEvent = -1;
const filter = $('evKind') as HTMLSelectElement;
const personal = $('evMine') as HTMLInputElement;
function buildEvents() {
  if (!ses) return;
  catalog = engagements(ses, viewer.meSlot, settings.units, unitTitle, weaponName);
  filter.querySelector<HTMLOptionElement>('[value=ground]')!.hidden = !ses.ground;
  if (!ses.ground && filter.value === 'ground') filter.value = 'all';
  if (viewer.meSlot < 0) personal.checked = false;
  personal.disabled = viewer.meSlot < 0;
  filterEvents();
}
function filterEvents() {
  if (!ses) return;
  currentEvent = -1;
  $('eventTip').hidden = true;
  visible = catalog.filter(e => (!personal.checked || e.personal) && (filter.value === 'all' || e.kind === filter.value));
  $('eventFilter').textContent = (personal.checked ? 'Mine · ' : '') +
    (filter.value === 'all' ? 'Events' : filter.selectedOptions[0].text) + ' · ' + visible.length;
  const empty = filter.value === 'active' && !catalog.some(e => e.kind === 'active')
    ? 'No radar seeker activations recorded in this replay.' : 'No matching events.';
  $('eventCount').textContent = (viewer.meSlot < 0 ? 'Set your player name in Settings for personal events. ' : '') +
    (visible.length ? 'Click to replay the lead-up. Filters also apply to the timeline.' : empty);
  for (const id of ['prevEvent','nextEvent']) ($(id) as HTMLButtonElement).disabled = !visible.length;
  const host = $('events');
  host.replaceChildren();
  visible.forEach((e,i) => {
    const row = el('button','ev');
    const time = el('span','tm',fmtClock(e.t - ses!.t0));
    const info = el('span');
    const label = el('strong','',e.label);
    label.style.color = e.color;
    info.append(label, el('span','',e.title), el('span','wp',e.detail));
    row.append(time,info);
    row.onclick = () => jump(i);
    host.append(row);
  });
  $('tab-events').scrollTop = 0;
  drawStrip();
}
function jump(i:number) {
  const event = visible[i];
  if (!event || !ses) return;
  showPage('');
  $('eventTip').hidden = true;
  seek(event.t-event.lead);
  const browsing = !$('tab-events').hidden && !$('right').hidden;
  select(event.unit,false);
  if (viewer.follow >= 0) { viewer.setFollow(event.unit); syncFollowBtn(); }
  if (browsing) showTab('events');
  currentEvent = i;
  const host = $('events');
  host.querySelector('.current')?.classList.remove('current');
  const row = host.children[i];
  row.classList.add('current');
  if (browsing) row.scrollIntoView({block:'nearest'});
}
function stepEvent(delta:number) {
  if (!visible.length) return;
  let i:number;
  if (currentEvent >= 0 && t <= visible[currentEvent].t+500) i = currentEvent + delta;
  else if (delta > 0) i = visible.findIndex(e=>e.t>t);
  else {
    i = visible.length-1;
    while (i>=0 && visible[i].t>=t) i--;
  }
  if (i < 0) i = delta > 0 ? 0 : visible.length-1;
  jump(i % visible.length);
}
function position(tt:number,w:number) {
  return 6 + (tt - ses!.t0) / Math.max(1,ses!.t1-ses!.t0) * (w-12);
}
function lane(e:Engagement) {
  return e.kind === 'kills' ? 7 : e.kind === 'active' ? 43 : 33;
}
function markerAt(event:PointerEvent) {
  const r = $('strip').getBoundingClientRect();
  const x = event.clientX-r.left, y = event.clientY-r.top;
  let best = -1, dist = 6;
  visible.forEach((e,i) => {
    if (Math.abs(y-lane(e)) > 5) return;
    const d = Math.abs(position(e.t,r.width)-x);
    if (d < dist || (best>=0 && d===dist && e.personal)) { best=i; dist=d; }
  });
  return best;
}
function preview(event:PointerEvent) {
  const tip = $('eventTip'), i = markerAt(event);
  tip.hidden = i<0;
  if (i<0) return;
  const e = visible[i];
  tip.textContent = fmtClock(e.t-ses!.t0)+' · '+e.label+'\n'+e.title+'\n'+e.detail;
  tip.style.borderColor = e.color;
  const w = $('strip').clientWidth;
  tip.style.left = Math.max(0,Math.min(w-tip.offsetWidth,position(e.t,w)-tip.offsetWidth/2))+'px';
}

// ---------- timeline ----------
function drawStrip() {
  const cv = $('strip') as HTMLCanvasElement; if (!ses) return;
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const x = cv.getContext('2d')!; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  const X = (tt:number) => position(tt,w);
  const mid = 20;
  x.fillStyle = '#2f3948'; x.fillRect(6, mid - 2, w - 12, 4);
  if (viewer.selected >= 0) { const u = ses.units[viewer.selected]; x.fillStyle = '#5a6b8a'; x.fillRect(X(u.tStart), mid - 2, Math.max(2, X(u.tEnd) - X(u.tStart)), 4); }
  x.fillStyle = '#27deec'; x.fillRect(6, mid - 2, X(t) - 6, 4);
  // Draw personal markers last, keeping the centre lane free for scrubbing.
  for (const personal of [false,true]) {
    x.globalAlpha = personal ? 1 : .6;
    for (const e of visible) {
      if (e.personal !== personal) continue;
      x.fillStyle = e.color;
      const px = Math.round(X(e.t)), y = lane(e);
      if (e.kind === 'kills') x.fillRect(px-1,y-4,personal ? 4 : 2,10);
      else if (e.kind === 'ground') x.fillRect(px-2,y-2,5,5);
      else { x.beginPath(); x.arc(px,y,personal ? 4 : 2.5,0,7); x.fill(); }
    }
  }
  x.globalAlpha = 1;
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X(t), mid, 6, 0, 7); x.fill();
}
function seek(tt: number) {
  if (!ses) return;
  currentEvent = -1;
  $('events').querySelector('.current')?.classList.remove('current');
  t = Math.min(ses.t1, Math.max(ses.t0, tt)); uiTick(true);
}
// test hook (used by automated checks; harmless): seek to a replay time, select a unit
(window as any).wtrvTest = { seek: (ms: number) => seek(ms), select: (id: number) => select(id, false), viewer: () => viewer, ses: () => ses };
function setPlayIcon() { $('play').textContent = playing ? '❚❚' : '▶'; }
function bindBar() {
  const sp = $('speed') as HTMLSelectElement;
  for (const s of SPEEDS) { const o = document.createElement('option'); o.value = String(s); o.textContent = s + '×'; sp.appendChild(o); }
  sp.value = '1'; sp.onchange = () => { speed = Number(sp.value); };
  $('play').onclick = togglePlay;
  const cv = $('strip'); let drag = false;
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); seek(ses!.t0 + (ses!.t1 - ses!.t0) * Math.min(1, Math.max(0, (e.clientX - r.left - 6) / (r.width - 12)))); };
  let candidate = -1, origin = 0;
  cv.addEventListener('pointerdown', e => {
    if (!ses || !e.isPrimary || e.button !== 0) return;
    candidate = markerAt(e); origin = e.clientX;
    drag = true; cv.setPointerCapture(e.pointerId);
    if (candidate < 0) at(e);
  });
  cv.addEventListener('pointermove', e => {
    if (!ses || !e.isPrimary) return;
    if (!drag) { preview(e); return; }
    if (candidate >= 0 && Math.abs(e.clientX-origin)<4) return;
    candidate = -1; $('eventTip').hidden = true; at(e);
  });
  cv.addEventListener('pointerup', e => {
    if (!drag || !e.isPrimary) return;
    drag = false;
    if (candidate >= 0) jump(candidate);
  });
  cv.addEventListener('lostpointercapture', () => { drag = false; });
  cv.addEventListener('pointerleave', () => { $('eventTip').hidden = true; });
  $('prevEvent').onclick = () => stepEvent(-1);
  $('nextEvent').onclick = () => stepEvent(1);
  $('eventFilter').onclick = () => { showPage(''); if ($('right').hidden) $('openRight').click(); showTab('events'); };
  window.addEventListener('resize', drawStrip);
  window.addEventListener('keydown', e => {
    if (($('settingsDialog') as HTMLDialogElement).open || ($('groundMaps') as HTMLDialogElement).open) return;
    if (!$('fetchBox').hidden) { if (e.key === 'Escape') $('fetchClose').click(); return; }
    const tag = (e.target as HTMLElement).tagName; if (tag === 'INPUT' || tag === 'SELECT') return;
    if (e.code === 'Space' && tag === 'SUMMARY') return;
    if (e.code === 'Space') { togglePlay(); e.preventDefault(); }
    else if (e.code === 'ArrowLeft') seek(t - (e.shiftKey ? 30000 : 5000));
    else if (e.code === 'ArrowRight') seek(t + (e.shiftKey ? 30000 : 5000));
    else if (e.key === ',' || e.key === '.') { const i = SPEEDS.indexOf(speed) + (e.key === '.' ? 1 : -1); if (i >= 0 && i < SPEEDS.length) { speed = SPEEDS[i]; sp.value = String(speed); } }
    else if (e.key === 'f' || e.key === 'F') $('btnFollow').click();
    else if (e.key === 'm' || e.key === 'M') $('btnMe').click();
    else if (e.key === 't' || e.key === 'T') viewer.topView();
    else if (e.key === '2') setMode('2d'); else if (e.key === '3') setMode('3d');
    else if (e.key === 'h' || e.key === 'H') { viewer.homeCamera(); syncFollowBtn(); }
    else if (e.key === 'Escape') { if (!$('debrief').hidden || !$('library').hidden) showPage(''); else clearSelection(); }
  });
}
function togglePlay() { if (!ses) return; if (!playing && t >= ses.t1) t = ses.t0; playing = !playing; setPlayIcon(); }

// ---------- top bar, display settings, tabs ----------
function bindTop() {
  $('btnHome').onclick = () => { viewer.homeCamera(); syncFollowBtn(); };
  $('btnTop').onclick = () => viewer.topView();
  $('btn3d').onclick = () => setMode('3d'); $('btn2d').onclick = () => setMode('2d');
  $('btnDebrief').onclick = () => showPage($('debrief').hidden ? 'debrief' : '');
  $('btnGroundMaps').onclick = () => {
    if (!ses?.ground || replayModes.get(ses.id)!=='ground') return;
    playing = false; setPlayIcon();
    openGroundMaps(ses, prettyLevel(ses.levelName));
  };
  $('btnLibrary').onclick = () => showPage($('library').hidden ? 'library' : '');
  $('btnMe').onclick = () => {
    if (!ses) return;
    if (viewer.meSlot < 0) { $('settingsBtn').click(); $('me').focus(); return; }
    const p = ses.playerBySlot.get(viewer.meSlot)!; const u = unitOfPlayer(p, t);
    if (u) { select(u.id, false); viewer.setFollow(u.id); syncFollowBtn(); }
  };
  $('btnFollow').onclick = () => { if (viewer.follow >= 0) viewer.setFollow(-1); else if (viewer.selected >= 0) viewer.setFollow(viewer.selected); syncFollowBtn(); };
  const un = $('units') as HTMLSelectElement; un.value = settings.units; un.onchange = () => { settings.units = un.value as any; save(); renderSelected(true); buildEvents(); };
  const me = $('me') as HTMLInputElement; me.value = settings.me;
  me.onchange = () => {
    settings.me = me.value.trim(); save(); if (!ses) return;
    for (const p of ses.players) p.highlight = false;
    viewer.resolveMe(); const mp = ses.playerBySlot.get(viewer.meSlot); if (mp) mp.highlight = true;
    viewer.restyle(); buildPlayers(); buildEvents(); drawStrip();
    library.reset(); debrief.invalidate();
  };
  const wm = $('wingmen') as HTMLInputElement; wm.value = settings.wingmen || '';
  wm.onchange = () => { settings.wingmen = wm.value.trim(); save(); library.reset(); debrief.invalidate(); };
  $('btnAll').onclick = () => { if (!ses) return; for (const p of ses.players) p.hidden = false; viewer.restyle(); buildPlayers(); };
  $('btnInvolved').onclick = () => { if (!ses) return; const keep = involvedWithMe(); if (!keep.size) return; for (const p of ses.players) p.hidden = !keep.has(p.slot); viewer.restyle(); buildPlayers(); };
  personal.onchange = filterEvents; filter.onchange = filterEvents;
}
const HINT3 = 'Drag: rotate around the screen centre · Right-drag: move · Wheel: zoom to the cursor · Click: select · Double-click: follow (or centre on the ground) · Shift-click: measure';
const HINT2 = 'Drag: move · Wheel: zoom · Click: select · Double-click: follow · Shift-click: measure';
function setMode(m: '3d' | '2d') {
  viewer.setMode(m); if (settings.view !== m) { settings.view = m; save(); }
  $('btn3d').classList.toggle('on', m === '3d'); $('btn2d').classList.toggle('on', m === '2d');
  ($('btnTop') as HTMLButtonElement).disabled = m === '2d';
  $('hint').textContent = m === '2d' ? HINT2 : HINT3; $('scale').hidden = m !== '2d';
}
function renderScale() {
  if (viewer.mode !== '2d') return;
  const mpp = viewer.metresPerPx(); const aviation = settings.units === 'aviation'; const unit = aviation ? 1852 : 1000;
  const nice = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100]; let len = nice[0];
  for (const n of nice) if (n * unit / mpp <= 160) len = n;
  $('scaleBar').style.width = Math.round(len * unit / mpp) + 'px'; $('scaleTxt').textContent = len + (aviation ? ' nm' : ' km');
}
function bindDisplay() {
  for (const c of Array.from(document.querySelectorAll('[data-set]')) as (HTMLInputElement | HTMLSelectElement)[]) {
    const key = c.dataset.set as keyof Settings;
    if (c instanceof HTMLInputElement) c.checked = !!settings[key]; else c.value = String(settings[key]);
    c.onchange = () => {
      (settings as any)[key] = c instanceof HTMLInputElement ? c.checked : (c.dataset.num ? Number(c.value) : c.value);
      if (key !== 'liveRecord') prefs.customize();
      save(); if (key === 'shade' || key === 'grid') viewer.paintTerrain();
      if (key === 'liveRecord') setLive(!!settings.liveRecord);
    };
  }
}
function showTab(name: string) {
  for (const b of Array.from(document.querySelectorAll('.tabs button')) as HTMLElement[]) b.classList.toggle('on', b.dataset.tab === name);
  for (const n of ['display', 'selected', 'events']) $('tab-' + n).hidden = n !== name;
  if (name === 'selected') renderSelected(true);
}
function bindTabs() { for (const b of Array.from(document.querySelectorAll('.tabs button')) as HTMLElement[]) b.onclick = () => showTab(b.dataset.tab!); }

// ---------- debrief and library pages ----------
function showPage(name: '' | 'debrief' | 'library') {
  if (name !== 'debrief') debrief.close();
  $('library').hidden = name !== 'library';
  $('btnDebrief').classList.toggle('on', name === 'debrief'); $('btnLibrary').classList.toggle('on', name === 'library');
  if (name === 'debrief') debrief.open(); else if (name === 'library') library.open();
}
const debrief = new Debrief($('debrief'), {
  ses: () => ses, settings, meSlot: () => viewer.meSlot, unitTitle,
  seek: (tt: number) => { showPage(''); seek(tt); },
  watch: (tt: number, sel: number, follow: boolean) => {
    showPage('');
    if (tt < 0 || !ses) return;
    seek(tt);
    if (sel >= 0) { select(sel, false); if (follow) { viewer.setFollow(sel); syncFollowBtn(); } }
  },
});
const library = new Library($('library'), {
  settings, saveSettings: () => save(),
  close: () => showPage(''),
  openMatch: async (id: string) => { showPage(''); const s = $('session') as HTMLSelectElement; if (s.value !== id) await open(id); },
});

// ---------- main loop ----------
let lastUi = 0;
function uiTick(force: boolean) {
  const now = performance.now(); if (!force && now - lastUi < 120) return; lastUi = now;
  if (!ses) return;
  $('clock').textContent = fmtClock(t - ses.t0);
  drawStrip(); renderSelected(false); renderMeasure(); markPlayers(); renderScale();
  $('needle').style.transform = 'rotate(' + (-viewer.viewHeading()) + 'deg)';
}
function frame(now: number) {
  const dt = Math.min(100, now - lastFrame); lastFrame = now;
  if (ses) {
    if (playing) { t += dt * speed; if (t >= ses.t1) { t = ses.t1; playing = false; setPlayIcon(); } }
    viewer.update(t); uiTick(false);
  }
  requestAnimationFrame(frame);
}
(window as any).wtrv = { viewer, seek, select, showPage, debrief, library, get t() { return t; }, get ses() { return ses; }, play: togglePlay };
boot();
