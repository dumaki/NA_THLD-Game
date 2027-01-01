// Rules only: no drawing in here. State S is plain JSON so it can be saved, restored and tested.
import { CFG, DAYS, ITEMS, USERS, STRANGERS, REMOTE, COMBOS, MIX, MIX_JOIN, PASSWORDS, APPROVED, NOT_APPROVED, JUNK, KEEP, JOBS, STUCK, STUCK_WHY, DISKS, DRIVES, TEMPS, TRASHED, PRINTING, PRINTER, NOT_PRINTERS, TO_TXT, NOT_DEVICES, TROUBLE, VIRUS_LOOKS, RANSOMS, HARDWARE, ADS, THREATS, CHATTER, LAST_CALL, REPORTED, WEEKEND, AGAIN, SCREENS, NO_DEVICE, BOOT_ERRORS, HOLD, STICKERS, DRIVE, DRIVE_STORY } from './data.js';

export const fmt = m => { m = Math.floor(m); const h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const closing = S => DAYS[S.day].close ?? CFG.close;
const rnd = S => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (S, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
// Hands out every entry of a list once before repeating any. What is left is kept in S, so it survives a save.
const draw = (S, key, list) => { if (!S.bags[key]?.length) S.bags[key] = shuffle(S, list); return S.bags[key].pop(); };

export function newGame(seed = Date.now() | 0, day = 0, week = [], record = {}) {
  const S = { v: 10, staff: [], seed, day, week, phase: 'title', clock: CFG.open, view: 'desk', app: null, sel: null, session: null, dir: false, down: false,
    held: null, power: false, later: (record.later || []).filter(x => x.day > day), strikes: record.strikes || 0, done: 0, log: [], tickets: [], visitors: [], notes: [], nid: 1, sounds: [], said: 0, end: null, paused: false, dirty: true, bags: {}, okNext: false, quiet: 0, extra: record.extra || 0, lastCall: false, hurry: false, first: 0,
    pile: [], bench: [{ phase: 'empty' }, { phase: 'empty' }], heldPc: null, imaged: 0, stock: DAYS[day].pile ? 1 : null, blinked: false, told: false, chat: [], chatWith: null, toast: null };
  // Today's people: anyone due back about their cookies, then a random pick of the rest.
  const due = (record.later || []).filter(x => x.day === day).map(x => x.name);
  S.staff = [...USERS.filter(u => due.includes(u.name)), ...shuffle(S, USERS.filter(u => !due.includes(u.name)))].slice(0, CFG.staff);
  const d = DAYS[day], n = d.mix.length, count = k => d.mix.filter(x => x === k).length;
  S.bags.fraud = shuffle(S, Array.from({ length: count('password') }, (_, i) => i < (d.frauds || 0)));
  // On approval days, always ask for both a monitor and a computer: one approved, one not.
  if (d.approvals) S.bags.item = shuffle(S, ['monitor', 'computer', ...shuffle(S, ['headset', 'mouse', 'keyboard', 'power']).slice(0, count('hw') - 2)]);
  S.okNext = rnd(S) < .5;
  // The first ticket of the day comes in some time in the first half hour. Mondays also start with what piled up over the weekend.
  const first = S.first = CFG.open + Math.round(rnd(S) * CFG.firstBy);
  d.mix.forEach((kind, i) => addTicket(S, kind, d.rush && i >= d.rush[1] ? d.rush[0] + (i - d.rush[1]) * 2 : Math.round(first + (d.last - first) * i / ((d.rush?.[1] ?? n) - 1) + (i ? rnd(S) * 12 - 6 : 0))));
  if (day && day % 5 === 0) for (let i = 1 + Math.floor(rnd(S) * 3); i > 0; i--) Object.assign(addTicket(S, pick(S, ['remote', 'remote', 'combo']), CFG.open), { sent: pick(S, WEEKEND), status: 'open' });
  for (const x of (record.later || []).filter(x => x.day === day)) goBack(S, x.name, CFG.open + 50 + Math.round(rnd(S) * (closing(S) - CFG.open - 130)));
  for (const i of shuffle(S, d.mix.map((k, i) => k === 'hw' ? -1 : i).filter(i => i > 1)).slice(0, d.urgent || 0)) S.tickets[i].urgent = true;
  if (d.pile) {
    const holds = shuffle(S, Array.from({ length: d.pile }, (_, i) => i < (d.holds || 0)));
    S.pile = holds.map((hold, i) => ({ tag: `F9-${String(13 + day * 20 + i * 7).padStart(3, '0')}`, hold, sticker: hold ? pick(S, HOLD) : draw(S, 'sticker', STICKERS) }));
  }
  return S;
}
// Somebody whose cookies were not cleared properly comes back. Repeat visits do not count toward the quota.
function goBack(S, name, at) {
  const t = addTicket(S, 'cache', at); t.again = true; t.user = { ...USERS.find(u => u.name === name) }; [t.title, t.text] = pick(S, AGAIN);
}
function addTicket(S, kind, at) {
  const d = DAYS[S.day];
  let user, tries = 0;
  do user = draw(S, 'user', S.staff); while (++tries < 14 && S.tickets.some(t => t.user.name === user.name && (t.status === 'open' || t.status === 'pending')));
  const t = { id: 1041 + S.day * 50 + S.tickets.length * 3, at, user: { ...user }, status: 'pending', read: false, fixed: false };
  if (kind === 'hw') {
    t.kind = 'hw'; t.item = draw(S, 'item', Object.keys(ITEMS)); [t.title, t.text] = HARDWARE[t.item];
    const last = Math.max(0, ...S.tickets.map(x => x.pickup || 0));
    t.pickup = Math.max(Math.round((at + d.pickup) / 15) * 15, last + 30); t.visit = 'waiting'; t.valid = true;
    if (d.approvals && (t.item === 'monitor' || t.item === 'computer')) { t.valid = S.okNext; S.okNext = !S.okNext; t.approval = t.valid ? APPROVED : pick(S, NOT_APPROVED); }
  } else if (kind === 'password') {
    t.kind = 'password'; [t.title, t.text] = draw(S, 'pass', PASSWORDS); t.valid = !draw(S, 'fraud', [true, false]);
    t.claim = { name: t.user.name, dept: t.user.dept, badge: t.user.badge };
    if (!t.valid) {
      const how = Math.floor(rnd(S) * 3);
      if (how === 0) t.claim.name = rnd(S) < .65 ? t.user.fake : pick(S, STRANGERS);
      else if (how === 1) t.claim.dept = pick(S, S.staff.filter(u => u.dept !== t.user.dept)).dept;
      else { const b = [...t.user.badge], j = Math.floor(rnd(S) * 3); if (b[j] !== b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]]; else b[j] = String((+b[j] + 1) % 10); t.claim.badge = b.join(''); }
    }
  } else {
    t.kind = 'remote'; let fixes;
    if (kind === 'combo') fixes = mixTicket(S, t, ['popups', ...d.tools]);
    else if (kind === 'lastcall') { fixes = ['popups']; [t.title, t.text] = LAST_CALL; if (d.close) t.text = t.text.replace('five', 'noon'); }
    else { const f = kind === 'remote' ? draw(S, 'fix', ['virus', 'browser', 'popups', ...d.tools.filter(x => x !== 'virus' && x !== 'browser')]) : kind; fixes = [f]; const p = f === 'printer' ? draw(S, 'print', ['queue', 'wrong', 'offline']) : ''; if (p) t.print = p;
      [t.title, t.text, t.slow = false] = PRINTING[p] ? draw(S, 'text-' + p, PRINTING[p]) : draw(S, 'text-' + f, REMOTE[f]); }
    t.fixes = [...fixes];
    const pc = t.pc = { phase: 'idle', tool: null, p: 0, bonus: true, threats: [], popups: [], need: {}, jobs: [], files: [], span: 'hour', wipe: { history: true, cookies: true, passwords: true }, cleared: null, angry: false };
    for (const f of fixes) if (f !== 'popups') pc.need[f] = true;
    if (fixes.includes('popups')) { pc.need.blocker = true; for (let k = 0; k < 6; k++) addPopup(S, pc); }
    if (pc.need.virus) {     // one of three screens
      const k = /called "payment/.test(t.text) ? 'files' : 'any';
      pc.look = draw(S, 'look-' + k, VIRUS_LOOKS[k]); if (pc.look === 'call') pc.ransom = draw(S, 'ransom', RANSOMS);
    }
    if (pc.need.printer) pc.print = t.print || 'queue';
    if (pc.print === 'wrong') Object.assign(pc, { sub: 'doc', msg: '', drop: false, pick: TO_TXT[0], opts: shuffle(S, [TO_TXT, [PRINTER], draw(S, 'notprn', NOT_PRINTERS)]) });
    if (pc.print === 'offline') Object.assign(pc, { sub: 'list', msg: '', added: true, opts: shuffle(S, [[PRINTER], draw(S, 'notdev', NOT_DEVICES)]) });
    if (pc.print === 'queue') {   // five jobs, one to four of them stuck
      const bad = 1 + Math.floor(rnd(S) * 4), why = shuffle(S, STUCK_WHY);
      pc.jobs = shuffle(S, [...shuffle(S, STUCK).slice(0, bad).map((name, i) => ({ name, stuck: true, why: why[i] })), ...shuffle(S, JOBS).slice(0, 5 - bad).map(name => ({ name }))]);
    }
    if (pc.need.disk) {      // one of three causes, and only that one is wrong
      pc.disk = draw(S, 'disk', DISKS); pc.win = ''; pc.sel = [];
      const n = 1 + Math.floor(rnd(S) * 3), full = pc.disk === 'temp' ? Math.floor(rnd(S) * n) : -1;
      pc.drives = ['C:', ...shuffle(S, DRIVES.slice(1)).slice(0, n - 1).sort()].map((name, i) => ({ name, full: i === full, used: i === full ? 95 + Math.floor(rnd(S) * 5) : 12 + Math.floor(rnd(S) * 58) }));
      pc.temps = pc.disk === 'temp' ? shuffle(S, TEMPS).slice(0, 4 + Math.floor(rnd(S) * 4)) : [];
      pc.trash = pc.disk === 'trash' ? shuffle(S, TRASHED).slice(0, 4 + Math.floor(rnd(S) * 5)) : [];
    }
    if (pc.disk === 'large') {   // eight files, two to six of them junk
      const bad = 2 + Math.floor(rnd(S) * 5);
      pc.files = shuffle(S, [...shuffle(S, JUNK).slice(0, bad).map(name => ({ name, junk: true })), ...shuffle(S, KEEP).slice(0, 8 - bad).map(name => ({ name }))]);
    }
  }
  S.tickets.push(t); return t;
}
// Two problems in one ticket: any pair, in any order, each in any version.
function mixTicket(S, t, all) {
  const pair = draw(S, 'combo' + all.length, all.flatMap((a, i) => all.slice(i + 1).map(b => [a, b]))), fixes = shuffle(S, pair);
  const done = COMBOS.find(c => c.fixes.every(f => pair.includes(f)));
  if (done && rnd(S) < .3) { t.title = done.title; t.text = done.text; return [...done.fixes]; }   // these mention a print queue, so the printer stays on stuck jobs
  if (pair.includes('printer')) t.print = draw(S, 'print', ['queue', 'wrong', 'offline']);
  const part = f => draw(S, 'mix-' + f + (f === 'printer' ? t.print : ''), f === 'printer' ? MIX.printer[t.print] : MIX[f].text), [a, b] = fixes.map(part), [x, y] = fixes.map(f => pick(S, MIX[f].name));
  t.title = `${x[0].toUpperCase()}${x.slice(1)} and ${y}`; t.text = `${a[0]} ${draw(S, 'join', MIX_JOIN)}${b[0]}`; t.slow = !!(a[1] || b[1]);
  return fixes;
}
// If there is nothing to do for a moment, the next ticket shows up early, or a new one is made.
function keepBusy(S, dt) {
  if (S.clock < S.first) return;
  const d = DAYS[S.day], usable = t => t.kind === 'hw' ? !t.valid : !S.down;
  if (!S.lastCall && S.clock >= closing(S) - 32) { S.lastCall = true; addTicket(S, 'lastcall', S.clock); }
  const busy = S.visitors.length || open(S).some(usable);
  S.quiet = busy ? 0 : S.quiet + dt;
  // During an outage tickets still trickle in, and wait there for the network.
  if (S.quiet < (S.down ? CFG.lull * 3.5 : d.lull ?? CFG.lull) || S.clock > closing(S) - 10) return;
  S.quiet = 0;
  const next = S.tickets.find(t => t.status === 'pending' && (S.down || usable(t)));
  if (next) next.at = S.clock;
  else {   // only kinds of ticket the player has been taught
    const pass = DAYS.slice(0, S.day + 1).some(x => x.mix.includes('password')) ? 'password' : 'remote';
    addTicket(S, S.down ? pass : S.clock + d.pickup < closing(S) - 45 ? pick(S, ['remote', 'remote', pass, 'combo', 'hw']) : pick(S, ['remote', 'remote', pass]), S.clock);
  }
}
function addPopup(S, pc) {
  pc.popups.push({ id: S.nid++, x: Math.round(rnd(S) * 56), y: Math.round(rnd(S) * 50), left: rnd(S) < .4, ad: pick(S, ADS), hue: Math.floor(rnd(S) * 4) });
}
export const ticket = (S, id) => S.tickets.find(t => t.id === id);
export const live = S => S.tickets.filter(t => t.status !== 'pending');
export const open = S => S.tickets.filter(t => t.status === 'open');
// Minutes left to open a ticket before it breaks its SLA.
export const slaLeft = (S, t) => (t.sent ? Math.max(t.at, CFG.weekendSla) : t.at) + (t.urgent ? CFG.slaUrgent : CFG.sla) - S.clock;
export const backLeft = (S, t) => t.fixedAt + CFG.giveBack - S.clock;
export const visitor = S => S.visitors[0] || null;
// Big things take both hands, so the computer is off limits until they are handed over or put back.
export const handsFull = S => ['monitor', 'computer', 'keyboard', 'oldpc'].includes(S.held);
const sound = (S, n) => S.sounds.push(n);
export function note(S, text, kind = 'info', face = null) { S.notes.push({ id: S.nid++, text, kind, face, left: face ? 8 : kind === 'strike' ? 7 : 4.5 }); if (S.notes.length > 3) S.notes.shift(); S.dirty = true; }
// A coworker sends a chat message. It shows as a notification on the monitor and waits in Chat.
function say(S, who, text) {
  const open = S.app === 'chat' && S.chatWith === who; S.chat.push({ who, text, at: Math.floor(S.clock), read: open });
  if (!open) S.toast = { who, text, left: 8 }; sound(S, 'chat'); S.dirty = true;
}
function strike(S, why) {
  S.strikes++; S.log.push(why); sound(S, 'strike'); note(S, `Write-up ${S.strikes} of ${CFG.strikes}: ${why}`, 'strike');
  if (!forgive(S) && S.strikes >= CFG.strikes) finish(S, 'fired', 'Three write-ups.');
}
// Write-ups last the whole game. Every few tickets past the quota cancels one. Unused ones are saved, up to CFG.favorMax.
function forgive(S) {
  if (S.extra < CFG.favor || !S.strikes) return false;
  S.extra -= CFG.favor; S.strikes--; note(S, `Bridget lost one of your write-ups. You are at ${S.strikes} of ${CFG.strikes}.`, 'good'); return true;
}
function finish(S, result, why) {
  if (S.end) return;
  S.phase = 'end'; S.end = { result, why, clock: S.clock }; S.view = 'desk'; S.app = null; S.notes = []; S.held = null; S.heldPc = null; S.power = false; S.dirty = true; sound(S, result === 'pass' ? 'good' : 'strike');
  if (result === 'pass') S.week = [...S.week, { done: S.done, strikes: S.log.length }];
}
// Both numbers have to be reached: all tasks, and enough of them computers.
export const met = S => S.done >= DAYS[S.day].quota && S.imaged >= (DAYS[S.day].image || 0);
function resolve(S, t, how = 'Closed') { t.status = 'done'; t.how = t.again ? 'Closed, repeat' : how; if (!t.again) return credit(S);
  sound(S, 'good'); S.dirty = true; note(S, 'Fixed for real this time. Repeat visits do not count toward your quota.'); }
function credit(S, computer = false) {
  const d = DAYS[S.day], before = met(S), what = d.pile ? 'tasks' : 'tickets';
  S.done++; if (computer) S.imaged++; sound(S, 'good'); S.dirty = true;
  if (!before && met(S)) note(S, `Quota met. You still leave at ${fmt(closing(S))}. Every ${CFG.favor} extra ${what} cancels a write-up.`, 'good');
  else if (before) { S.extra = Math.min(CFG.favor * CFG.favorMax, S.extra + 1); forgive(S); }
}
function fail(S, t, why) { t.status = 'failed'; strike(S, why); }
const thing = t => ITEMS[t.item].toLowerCase();

export function tick(S, dt) {
  if (S.phase !== 'day' || S.paused) return;
  const day = DAYS[S.day], said = CHATTER[S.day];
  S.clock += dt * (day.rate ?? CFG.rate);
  for (const n of S.notes) n.left -= dt;
  if (S.notes.some(n => n.left <= 0)) { S.notes = S.notes.filter(n => n.left > 0); S.dirty = true; }
  while (S.said < said.length && S.clock >= said[S.said].at) { const c = said[S.said++]; say(S, c.who, c.text); }
  if (S.toast && (S.toast.left -= dt) <= 0) { S.toast = null; S.dirty = true; }
  const down = !!day.outage && S.clock >= day.outage[0] && S.clock < day.outage[1];
  if (down !== S.down) { S.down = down; S.dirty = true; sound(S, down ? 'strike' : 'good'); }
  keepBusy(S, dt);
  if (!S.hurry && S.clock >= closing(S) - 45 && !met(S)) { S.hurry = true; sound(S, 'warn'); S.dirty = true; }
  for (const t of S.tickets) {
    if (t.status === 'pending' && S.clock >= t.at) { t.status = 'open'; t.at = S.clock; sound(S, 'ticket'); S.dirty = true; }
    if (t.status === 'open' && !t.read && !t.late && S.clock < closing(S) - 5) {
      const left = slaLeft(S, t);
      if (left <= (t.urgent ? 8 : CFG.slaWarn) && !t.warned) { t.warned = true; sound(S, 'warn'); S.dirty = true; }
      if (left <= 0) { t.late = true; strike(S, `Nobody opened ticket ${t.id} within ${t.urgent ? CFG.slaUrgent : CFG.sla} minutes.`); if (S.end) return; }
    }
    if (t.status === 'open' && t.visit === 'waiting' && S.clock >= t.pickup) {
      t.visit = 'here'; S.visitors.push({ id: t.id, at: S.clock, ahem: false, say: null, gone: 0 }); sound(S, 'steps'); S.dirty = true;
    }
    const pc = t.pc;
    // Pop-ups come back, one at a time, until the blocker is on.
    if (pc?.need.blocker && pc.regrow != null && t.status === 'open' && !S.down && (pc.regrow -= dt) <= 0) {
      pc.regrow = CFG.regrow[1]; if (pc.popups.length < 8) { addPopup(S, pc); S.dirty = true; if (S.app === 'remote' && S.session === t.id) sound(S, 'pop'); }
    }
    // Fixed but never closed: they want their computer back.
    if (t.status === 'open' && t.fixed && !t.reported && S.clock < closing(S) - 5) {
      const left = backLeft(S, t);
      if (left <= CFG.slaWarn && !t.nagged) { t.nagged = true; sound(S, 'warn'); S.dirty = true; }
      if (left <= 0) {
        t.reported = true; say(S, 'bridget', pick(S, REPORTED).replace('NAME', t.user.name).replace('DEPT', t.user.dept));
        strike(S, `${t.user.name} reported you for staying on their computer after ticket ${t.id} was fixed.`); if (S.end) return;
      }
    }
    if (pc && pc.phase === 'run' && !S.down) { pc.p += dt / (pc.tool === 'virus' ? 5 : pc.tool === 'cache' ? CFG.clearing[pc.span] : pc.tool === 'search' || pc.tool === 'print' || pc.tool === 'empty' ? CFG.printing : 4); if (pc.p >= 1) { pc.p = 1; toolDone(S, t); } }
  }
  if (day.blink && !S.blinked && S.clock >= day.blink) {
    S.blinked = true; S.dirty = true; sound(S, 'strike'); const hit = S.bench.filter(b => b.phase === 'run'); hit.forEach(b => { b.p = 0; });
    note(S, hit.length ? 'The power blinked. Imaging in progress started over.' : 'The power blinked. Nothing was imaging. Well planned.');
  }
  for (const b of S.bench) {
    if (b.t > 0 && (b.t -= dt) <= 0) { b.err = ''; if (b.phase === 'flash') b.phase = 'placed'; S.dirty = true; }
    if (b.phase !== 'run') continue;
    b.p += dt / CFG.steps[b.step];
    if (b.p >= 1) {
      S.dirty = true; sound(S, 'ready');
      if (b.step === 0) { b.found = DRIVE_STORY[S.day] && !S.told ? DRIVE_STORY[S.day] : draw(S, 'drive', DRIVE); S.told = true; }
      b.step++; b.p = 0; b.phase = b.step === SCREENS.length ? 'done' : 'idle';
    }
  }
  for (const v of [...S.visitors]) {
    const t = ticket(S, v.id);
    if (v.gone > 0) { v.gone -= dt; if (v.gone <= 0) { S.visitors = S.visitors.filter(x => x !== v); S.dirty = true; } continue; }
    if (!v.ahem && S.clock - v.at > CFG.ahem) { v.ahem = true; sound(S, 'ahem'); if (S.view !== 'office') note(S, '*ahem*  (someone is standing at your desk)'); S.dirty = true; }
    if (S.clock - v.at > (day.patience ?? CFG.patience)) { S.visitors = S.visitors.filter(x => x !== v); t.visit = 'left'; fail(S, t, t.valid ? `${t.user.name} waited, then left without their ${thing(t)}.` : `${t.user.name} had no approval, and nobody told them no.`); }
    if (S.end) return;
  }
  if (S.clock >= closing(S)) met(S) ? finish(S, 'pass', 'Made it to the end of the shift.') : finish(S, 'fired', S.done < day.quota ? `Finished ${S.done} of ${day.quota} required ${day.pile ? 'tasks' : 'tickets'}.` : `Dealt with ${S.imaged} of ${day.image} required computers.`);
}
const nothing = (pc, msg) => { pc.phase = 'nothing'; pc.msg = msg; };
function toolDone(S, t) {
  const pc = t.pc; S.dirty = true;
  if (pc.tool === 'virus') {
    if (pc.need.virus) { pc.phase = 'threats'; pc.threats = shuffle(S, THREATS).slice(0, 1 + Math.floor(rnd(S) * 4)); sound(S, 'ticket'); }
    else nothing(pc, 'Scan complete. No threats found.');
  } else if (pc.tool === 'browser') {
    if (!pc.need.browser) return nothing(pc, 'The browser was already up to date.');
    delete pc.need.browser; pc.phase = 'idle';
    if (pc.bonus) { pc.need.blocker = true; pc.regrow = null; for (let i = 0; i < 4; i++) addPopup(S, pc); note(S, 'The update brought friends, and they turned off the pop-up blocker.'); }
    checkFixed(S, t);
  } else if (pc.tool === 'cache') {
    pc.phase = 'cleared'; if (pc.wipe.cookies) pc.cleared = pc.span;
    if (pc.wipe.passwords && !pc.angry) { pc.angry = true; strike(S, `Deleted every password ${t.user.name} had saved. They remember none of them.`); }
  } else if (pc.tool === 'empty') {
    pc.trash = []; pc.phase = 'idle';
    if (pc.disk !== 'large' && !pc.temps.length) { delete pc.need.disk; checkFixed(S, t); } else { pc.win = 'trash'; note(S, 'The trash is empty, and the disk is still full.'); }
  } else if (pc.tool === 'search') { pc.phase = 'idle'; pc.sub = 'found'; sound(S, 'click');
  } else if (pc.tool === 'print') { delete pc.need.printer; pc.phase = 'idle'; checkFixed(S, t);
  } else if (pc.tool === 'printer') {
    if (pc.jobs.some(j => j.stuck)) return nothing(pc, 'The printer restarted and jammed again. Something in the queue is still stuck.');
    delete pc.need.printer; pc.phase = 'idle'; checkFixed(S, t);
  }
}
function checkFixed(S, t) {
  if (!t.fixed && !t.pc.popups.length && !Object.keys(t.pc.need).length) { t.fixed = true; t.fixedAt = S.clock; t.pc.phase = 'fixed'; sound(S, 'good'); }
  S.dirty = true;
}
const cur = S => ticket(S, S.session);
const reopen = (S, t, why) => { t.reopened = true; S.app = 'tickets'; S.sel = t.id; strike(S, why); };

// Clearing only part of the cookies may bring them back: last hour the same day, 24 hours later in the week.
function comeBack(S, t) {
  const span = t.pc.cleared; if (!span || span === 'all' || rnd(S) >= CFG.comeBack) return;
  const at = S.clock + 30 + rnd(S) * 50, left = 4 - S.day % 5;
  if (span === 'hour' && at < closing(S) - 35) goBack(S, t.user.name, at);
  else if (left) S.later.push({ name: t.user.name, day: S.day + 1 + (span === 'hour' ? 0 : Math.floor(rnd(S) * left)) });
}
const putBack = S => { if (S.heldPc) { S.pile.push(S.heldPc); S.heldPc = null; } };
// A station that is waiting for the player to press something.
export const benchWaiting = S => S.bench.some(b => b.phase === 'idle' && b.step > 0 || b.phase === 'done');

export const act = {
  begin(S) { S.phase = 'memo'; },
  start(S) { S.phase = 'day'; },
  view(S, v) { if (S.view !== v) { sound(S, v === 'storage' ? 'badge' : v === 'desk' ? 'sit' : S.view === 'desk' ? 'chair' : 'walk'); S.view = v; } },
  app(S, a) { if (a === 'chat') { const u = S.chat.filter(m => !m.read).at(-1) ?? S.chat.at(-1); return act.chat(S, u?.who ?? S.chatWith); } S.app = a; },
  chat(S, who) { S.app = 'chat'; S.chatWith = who || null; for (const m of S.chat) if (m.who === who) m.read = true; if (S.toast?.who === who) S.toast = null; },
  shut(S) { S.app = null; },
  open(S, id) { S.app = 'tickets'; S.sel = +id; S.dir = false; ticket(S, +id).read = true; },
  dir(S) { S.dir = !S.dir; },
  remote(S, id) { S.session = +id; S.app = 'remote'; },
  tool(S, name) {
    const pc = cur(S).pc; if (pc.phase === 'run') return;
    pc.tool = name; pc.p = 0;
    if (name === 'virus') pc.phase = 'run'; else if (name === 'browser') pc.phase = 'offer';
    else if (name === 'cache') pc.need.cache ? pc.phase = 'browse' : nothing(pc, 'The browser data is fine.');
    else if (name === 'printer') pc.need.printer && pc.print !== 'wrong' && pc.print !== 'offline' ? pc.phase = 'queue' : (pc.front = 'printer', nothing(pc, 'The print queue is empty.'));
    else if (pc.need.disk) { pc.phase = 'idle'; pc.win = 'check'; } else nothing(pc, 'This disk has plenty of room.');
  },
  bonus(S) { const pc = cur(S).pc; pc.bonus = !pc.bonus; },
  update(S) { cur(S).pc.phase = 'run'; },
  // Clear browsing data: how far back, which boxes, then reload the page.
  span(S, k) { const pc = cur(S).pc; if (pc.phase === 'browse' && CFG.clearing[k]) pc.span = k; },
  wipe(S, k) { const pc = cur(S).pc; if (pc.phase === 'browse') pc.wipe[k] = !pc.wipe[k]; },
  clear(S) { const pc = cur(S).pc; if (pc.phase !== 'browse') return; if (!Object.values(pc.wipe).some(Boolean)) return note(S, 'Nothing is checked, so nothing was cleared.'); pc.p = 0; pc.phase = 'run'; },
  reload(S) {
    const t = cur(S), pc = t.pc; if (pc.phase !== 'cleared') return; sound(S, 'click');
    if (!pc.cleared) return nothing(pc, 'The page reloaded, and it is still broken.');
    delete pc.need.cache; pc.phase = 'idle'; checkFixed(S, t);
  },
  cancel(S) { cur(S).pc.phase = 'idle'; },
  job(S, i) {
    const pc = cur(S).pc, j = pc.jobs[+i]; if (!j) return; sound(S, 'click');
    if (j.stuck) pc.jobs = pc.jobs.filter(x => x !== j); else note(S, 'That one was fine. Its owner has already printed it again.');
  },
  // The Print window (wrong printer) and the printer settings (offline printer). A wrong pick only costs time.
  prn(S, arg) {
    const t = cur(S), pc = t.pc; if (!pc.need.printer || pc.phase !== 'idle') return;
    const [act, n] = String(arg).split('-'), o = pc.opts?.[+n], run = tool => { pc.tool = tool; pc.p = 0; pc.phase = 'run'; }; sound(S, 'click');
    if (pc.print === 'wrong') {
      if (act === 'open') pc.sub = 'print'; else if (act === 'back') { pc.sub = 'doc'; pc.msg = ''; pc.drop = false; }
      else if (act === 'drop') pc.drop = !pc.drop; else if (act === 'pick' && o) { pc.pick = o[0]; pc.drop = false; pc.msg = ''; }
      else if (act === 'go') { pc.drop = false; if (pc.pick === PRINTER) run('print'); else { pc.msg = pc.opts.find(x => x[0] === pc.pick)[1]; sound(S, 'warn'); } }
    } else if (pc.print === 'offline') {
      pc.msg = '';
      if (act === 'trouble') pc.msg = draw(S, 'trouble', TROUBLE);
      else if (act === 'remove') { if (pc.added) pc.added = false; else pc.msg = 'There is nothing left to remove.'; }
      else if (act === 'add') run('search'); else if (act === 'back') pc.sub = 'list';
      else if (act === 'found' && o) {
        if (o[1]) { pc.msg = o[1]; sound(S, 'warn'); }
        else if (pc.added) { pc.msg = 'Device already added. Please remove and try again.'; sound(S, 'warn'); }
        else { pc.added = true; delete pc.need.printer; checkFixed(S, t); }
      }
    }
  },
  // Icons on a full computer: check drive, the drives and their temp folder, and the trash.
  dsk(S, arg) {
    const pc = cur(S).pc; if (!pc.need.disk || pc.phase !== 'idle') return;
    const [act, n] = String(arg).split('-'); sound(S, 'click');
    if (act === 'check' || act === 'folder' || act === 'trash' || act === 'shut') { pc.win = act === 'shut' ? '' : act; pc.sel = []; }
    else if (act === 'drive' && pc.drives[+n]) { if (!pc.drives[+n].full) return note(S, `Drive ${pc.drives[+n].name} has plenty of room.`); pc.win = 'temp'; pc.sel = []; }
    else if (pc.win === 'temp' && act === 'sel' && pc.temps[+n]) { const f = pc.temps[+n]; pc.sel = pc.sel.includes(f) ? pc.sel.filter(x => x !== f) : [...pc.sel, f]; }
    else if (pc.win === 'temp' && act === 'all') pc.sel = pc.sel.length === pc.temps.length ? [] : [...pc.temps];
    else if (pc.win === 'temp' && act === 'delete') {
      if (!pc.sel.length) return note(S, 'Nothing is selected.');
      pc.trash.push(...pc.sel); pc.temps = pc.temps.filter(f => !pc.sel.includes(f)); pc.sel = [];
    }
    else if (pc.win === 'trash' && act === 'empty' && pc.trash.length) { pc.tool = 'empty'; pc.p = 0; pc.phase = 'run'; }
  },
  file(S, i) {
    const t = cur(S), pc = t.pc, f = pc.files[+i]; if (!f) return; sound(S, 'click');
    if (!f.junk) return strike(S, `Deleted ${f.name} from ${t.user.name}'s computer. Sherman restored it, loudly.`);
    pc.files = pc.files.filter(x => x !== f);
    if (!pc.files.some(x => x.junk)) { delete pc.need.disk; pc.phase = 'idle'; checkFixed(S, t); }
  },
  quarantine(S, f) {
    const t = cur(S), pc = t.pc; pc.threats = pc.threats.filter(x => x !== f); sound(S, 'click');
    if (!pc.threats.length) { delete pc.need.virus; pc.phase = 'idle'; checkFixed(S, t); }
  },
  pop(S, id) { const t = cur(S); t.pc.popups = t.pc.popups.filter(p => p.id !== +id); sound(S, 'click'); if (!t.pc.popups.length) { t.pc.regrow = CFG.regrow[0]; checkFixed(S, t); } },
  blocker(S) {
    const t = cur(S); if (!t.pc.need.blocker) return;
    if (t.pc.popups.length) return note(S, 'The blocker will not turn on until every pop-up is closed.');
    delete t.pc.need.blocker; sound(S, 'click'); checkFixed(S, t);
  },
  bait(S) { const pc = cur(S).pc; if (pc.popups.length < 10) addPopup(S, pc); sound(S, 'pop'); },
  close(S, id) {
    const t = ticket(S, +id); if (t.status !== 'open' || t.kind !== 'remote') return;
    if (t.fixed) { resolve(S, t); comeBack(S, t); if (S.session === t.id) S.session = null; S.app = 'tickets'; S.sel = t.id; }
    else reopen(S, t, `Closed ticket ${t.id} without fixing it. ${t.user.name} reopened it.`);
  },
  reset(S, id) {
    const t = ticket(S, +id); if (t.status !== 'open' || t.kind !== 'password' || S.down) return;
    S.dir = false; t.valid ? resolve(S, t, 'Password reset') : fail(S, t, `Gave a password to someone who was not ${t.user.name}.`);
  },
  deny(S, id) {
    const t = ticket(S, +id); if (t.status !== 'open' || t.kind === 'remote') return; S.dir = false;
    if (t.valid) return reopen(S, t, `Denied ticket ${t.id}, which was a proper request.`);
    const v = S.visitors.find(x => x.id === t.id); if (v) { v.say = 'Denied? Fine. I will go and be disappointed at my desk.'; v.gone = 2.5; }
    t.visit = 'denied'; resolve(S, t, 'Denied');
  },
  shelf(S, item) {
    if (item === 'power') { S.power = !S.power; return sound(S, 'click'); }   // small enough to carry along with something else
    if (item === 'computer' && S.stock === 0 && S.held !== 'computer') return note(S, 'No finished computers on the shelf. Image one first.');
    putBack(S); S.held = S.held === item ? null : item; sound(S, 'click');
  },
  // Imaging: pile, station, F12, then one screen per step (SCREENS in data.js), finish.
  pile(S) { if (S.heldPc) { putBack(S); S.held = null; } else if (S.pile.length) { S.heldPc = S.pile.pop(); S.held = 'oldpc'; } sound(S, 'click'); },
  place(S, i) {
    if (!S.heldPc) return note(S, S.pile.length ? 'Take a computer from the pile first.' : 'The pile is empty.');
    if (S.bench[i].phase !== 'empty') return;
    S.bench[i] = { phase: 'placed', pc: S.heldPc, step: 0, p: 0, err: '' }; S.heldPc = null; S.held = null; sound(S, 'click');
  },
  f12(S, i) { const b = S.bench[i]; if (b.phase === 'placed') { b.phase = 'idle'; sound(S, 'pop'); } },
  aside(S, i) {
    const b = S.bench[i]; if (b.phase !== 'placed') return; S.bench[i] = { phase: 'empty' };
    if (b.pc.hold) { note(S, `${b.pc.tag} set aside for Legal.`, 'good'); credit(S, true); }
    else { S.pile.unshift(b.pc); note(S, 'Legal does not want that one. It went back on the pile.'); }
  },
  step(S, arg) {
    const [i, id] = String(arg).split('-'), b = S.bench[i]; if (b.phase !== 'idle' || !SCREENS[b.step].some(o => o[0] === id)) return;
    if (id === 'usb') { b.phase = 'flash'; b.err = NO_DEVICE; b.t = 2; sound(S, 'warn'); return; }
    if (BOOT_ERRORS[id]) { b.err = draw(S, id, BOOT_ERRORS[id]); b.t = 6; sound(S, 'warn'); return; }
    if (id === 'os' && b.pc.hold) { S.bench[i] = { phase: 'empty' }; return strike(S, `Wiped ${b.pc.tag}, which was on legal hold.`); }
    b.err = ''; b.t = 0; b.phase = 'run'; b.p = 0; sound(S, 'click');
  },
  finishPc(S, i) { const b = S.bench[i]; if (b.phase !== 'done') return; S.bench[i] = { phase: 'empty' }; S.stock++; credit(S, true); },
  give(S) {
    const v = visitor(S); if (!v || v.gone > 0) return; const t = ticket(S, v.id);
    const pc = t.item === 'computer', cable = t.item === 'power' && S.power;
    if (!S.held && !cable) { v.say = S.power ? `That is only a cable. I need a ${thing(t)}${pc ? ' to go with it' : ''}.` : `Just the ${thing(t)}${pc ? ' and a power cable' : ''}, please. It should be on a shelf somewhere.`; return; }
    if (S.heldPc && !cable) { v.say = `That one still says floor 9 on it. I will wait for the ${thing(t)}.`; return; }
    if (!cable && S.held !== t.item) { const got = ITEMS[S.held].toLowerCase(); v.say = `That is a ${got}. I need a ${thing(t)}.`; return strike(S, `Tried to give ${t.user.name} a ${got} instead of a ${thing(t)}.`); }
    if (pc && !S.power) { v.say = 'Does it run on hope? I need a power cable too.'; return; }
    if (pc && S.stock) S.stock--;
    if (pc || cable) S.power = false;
    if (!cable) S.held = null; t.visit = 'served'; v.gone = 2.2;
    if (t.valid) { v.say = 'Oh, it works already? Great. Bye.'; resolve(S, t); }
    else { v.say = 'Wow, that easy? I will tell everyone.'; fail(S, t, `Gave ${t.user.name} a ${thing(t)} that Bridget never approved.`); }
  },
  pause(S) { S.paused = !S.paused; },
};
const DESK_ACTS = ['app', 'shut', 'open', 'dir', 'remote', 'chat', 'close', 'reset', 'deny'];
const REMOTE_ACTS = ['tool', 'bonus', 'update', 'cancel', 'job', 'prn', 'dsk', 'file', 'quarantine', 'pop', 'bait', 'blocker', 'span', 'wipe', 'clear', 'reload'];
export function dispatch(S, name, arg) {
  if (S.paused && name !== 'pause') return;
  if (name === 'begin' ? S.phase !== 'title' : name === 'start' ? S.phase !== 'memo' : S.phase !== 'day') return;
  if (REMOTE_ACTS.includes(name) && (S.down || !S.session)) return;
  if (handsFull(S) && (DESK_ACTS.includes(name) || REMOTE_ACTS.includes(name))) return;
  act[name](S, arg); S.dirty = true;
}
