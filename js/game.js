// Rules only: no drawing in here. State S is plain JSON so it can be saved, restored and tested.
import { CFG, DAYS, ITEMS, USERS, STRANGERS, REMOTE, COMBOS, MIX, MIX_JOIN, PASSWORDS, APPROVED, NOT_APPROVED, JUNK, KEEP, JOBS, STUCK, STUCK_WHY, DISKS, DRIVES, TEMPS, TRASHED, PRINTING, PRINTER, NOT_PRINTERS, TO_TXT, NOT_DEVICES, TROUBLE, VIRUS_LOOKS, RANSOMS, HARDWARE, ADS, THREATS, CHATTER, LAST_CALL, REPORTED, WEEKEND, AGAIN, SCREENS, NO_DEVICE, BOOT_ERRORS, HOLD, STICKERS, DRIVE, DRIVE_STORY, MIX_NEVER, BROWSER, PROCESSES, TEAMS, ROUTE, BOUNCE, MANAGERS, LOCKED, SPARE, MAIL_HI, MAIL_BYE, NOT_TICKET, ORDERS, ORDER_FROM, ADDRESSES, ORDER_OK, UNLOCK_OK, UNLOCK_NO, KUDOS, STORY } from './data.js';

export const fmt = m => { m = Math.floor(m); const h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const closing = S => DAYS[S.day].close ?? CFG.close;
const rnd = S => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (S, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
// Hands out every entry of a list once before repeating any. What is left is kept in S, so it survives a save.
const draw = (S, key, list) => { if (!S.bags[key]?.length) S.bags[key] = shuffle(S, list); return S.bags[key].pop(); };

// What the storage shelf holds each morning. Monitors and keyboards are single drawings, so they are kept by letter.
export const PCS = 8, SHELF = { headset: 9, mouse: 9, power: 9, monitor: 'abcdefghij', keyboard: 'abcdefgh' };
// What is still on the shelf while something is in your hands.
export const onShelf = (S, k) => k === 'computer' ? S.stock - (S.held === k) : k === 'power' ? S.inv.power - S.power : k in { monitor: 1, keyboard: 1 } ? S.held === k ? S.inv[k].replace(S.heldBox, '') : S.inv[k] : S.inv[k] - (S.held === k);
// Given away. Nothing but computers ever runs out: an empty box is a full one again.
function used(S, k) { const v = S.inv[k]; S.inv[k] = (typeof v === 'string' ? v.replace(S.heldBox, '') : v - 1) || SHELF[k]; }
export function newGame(seed = Date.now() | 0, day = 0, week = [], record = {}) {
  const S = { v: 16, offline: false, surge: false, gap: 0, flicker: 0, mail: [], mailSel: null, draft: null, outbox: [], spare: !!record.spare, staff: [], seed, day, week, phase: 'title', clock: CFG.open, view: 'desk', app: null, sel: null, session: null, dir: false, down: false,
    held: null, power: false, later: (record.later || []).filter(x => x.day > day), strikes: record.strikes || 0, done: 0, log: [], tickets: [], visitors: [], notes: [], nid: 1, sounds: [], said: 0, end: null, paused: false, dirty: true, bags: {}, okNext: false, quiet: 0, extra: record.extra || 0, lastCall: false, hurry: false, first: 0,
    pile: [], bench: [{ phase: 'empty' }, { phase: 'empty' }], heldPc: null, imaged: 0, heldBox: null, inv: { ...SHELF },
    stock: DAYS[day].pile ? 1 : record.stock ?? PCS,   // finished computers: week 1 uses up a full stack, later weeks get 1 each morning plus what you image
    blinked: false, told: false, chat: [], chatWith: null, toast: null };
  // Today's people: anyone due back about their cookies, then a random pick of the rest.
  const later = (record.later || []).filter(x => x.day === day), due = later.map(x => x.name);
  S.staff = [...USERS.filter(u => due.includes(u.name)), ...shuffle(S, USERS.filter(u => !due.includes(u.name)))].slice(0, CFG.staff);
  const d = DAYS[day], n = d.mix.length, count = k => d.mix.filter(x => x === k).length;
  S.bags.fraud = shuffle(S, Array.from({ length: count('password') }, (_, i) => i < (d.frauds || 0)));
  // On approval days, always ask for both a monitor and a computer: one approved, one not.
  if (d.approvals) S.bags.item = shuffle(S, ['monitor', 'computer', ...shuffle(S, ['headset', 'mouse', 'keyboard', 'power']).slice(0, count('hw') - 2)]);
  S.okNext = rnd(S) < .5;
  // The first ticket of the day comes in some time in the first half hour. Mondays also start with what piled up over the weekend.
  const first = S.first = CFG.open + Math.round(rnd(S) * CFG.firstBy);
  d.mix.forEach((kind, i) => addTicket(S, kind, d.rush && i >= d.rush[1] ? d.rush[0] + (i - d.rush[1]) * 2 : Math.round(first + (d.last - first) * i / ((d.rush?.[1] ?? n) - 1) + (i ? rnd(S) * 12 - 6 : 0))));
  if (day && day % 5 === 0) for (const i of shuffle(S, WEEKEND.map((_, i) => i)).slice(0, 1 + Math.floor(rnd(S) * 3)).sort()) { const t = addTicket(S, pick(S, ['remote', 'remote', 'combo']), CFG.open); Object.assign(t, { no: number(S), sent: WEEKEND[i], status: 'open' }); }
  for (const x of later.filter(x => x.name && !x.ticket)) goBack(S, x.name, CFG.open + 50 + Math.round(rnd(S) * (closing(S) - CFG.open - 130)));
  for (const i of shuffle(S, d.mix.map((k, i) => k === 'hw' ? -1 : i).filter(i => i > 1)).slice(0, d.urgent || 0)) S.tickets[i].urgent = true;
  // What people send while there is no internet. It all lands when the network is back.
  if (d.offline) for (let i = Math.floor(rnd(S) * 3) - 1 + d.offline[2]; i > 0; i--) addTicket(S, draw(S, 'offline', ['remote', 'remote', 'combo', 'password', ...(d.groups ? ['route'] : [])]), inOutage(S, d)).held = true;
  if (d.mail) planMail(S, d.mail, later);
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
  do user = draw(S, 'user', S.staff); while (++tries < 14 && S.tickets.some(t => t.user.name === user.name && ['open', 'pending', 'mail'].includes(t.status)));
  const t = { id: 1041 + S.day * 50 + S.tickets.length * 3, at, user: { ...user }, status: 'pending', read: false, fixed: false };
  if (kind === 'hw') {
    t.kind = 'hw'; t.item = draw(S, 'item', Object.keys(ITEMS)); [t.title, t.text] = HARDWARE[t.item]; t.cable = t.item === 'computer' || t.item === 'monitor' && rnd(S) < CFG.monitorCable;
    const last = Math.max(0, ...S.tickets.map(x => x.pickup || 0));
    t.pickup = Math.max(Math.round((at + d.pickup) / 15) * 15, last + 30); t.visit = 'waiting'; t.valid = true;
    if (d.approvals && (t.item === 'monitor' || t.item === 'computer')) { t.valid = S.okNext; S.okNext = !S.okNext; t.approval = t.valid ? APPROVED : pick(S, NOT_APPROVED); }
  } else if (kind === 'password') {
    t.kind = 'password'; [t.title, t.text] = draw(S, 'pass', PASSWORDS); t.valid = !draw(S, 'fraud', [true, false]);
    t.claim = { name: t.user.name, dept: t.user.dept, badge: t.user.badge }; if (d.managers) t.claim.manager = MANAGERS[t.user.dept];
    if (!t.valid) {
      const how = Math.floor(rnd(S) * (d.managers ? 4 : 3));
      if (how === 0) t.claim.name = rnd(S) < .65 ? t.user.fake : pick(S, STRANGERS);
      else if (how === 1) t.claim.dept = pick(S, S.staff.filter(u => u.dept !== t.user.dept)).dept;
      else if (how === 3) t.claim.manager = pick(S, Object.values(MANAGERS).filter(m => m !== t.claim.manager));
      else { const b = [...t.user.badge], j = Math.floor(rnd(S) * 3); if (b[j] !== b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]]; else b[j] = String((+b[j] + 1) % 10); t.claim.badge = b.join(''); }
    }
  } else if (kind === 'route') {   // belongs to another team
    t.kind = 'route'; t.team = draw(S, 'team', Object.keys(TEAMS)); [t.title, t.text] = draw(S, 'route-' + t.team, ROUTE[t.team]);
  } else if (kind === 'lock') {    // a coworker, who needs Bridget's approval
    const who = draw(S, 'lock', Object.keys(LOCKED)); t.kind = 'lock'; t.asked = t.approved = false; [t.title, t.text] = LOCKED[who];
    t.user = { name: who[0].toUpperCase() + who.slice(1), dept: who === 'sherman' ? 'Systems' : 'Help Desk', who };
  } else {
    t.kind = 'remote'; let fixes;
    if (kind === 'combo') fixes = mixTicket(S, t, ['popups', ...d.tools]);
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
    if (pc.need.updates) pc.updates = { n: 3 + Math.floor(rnd(S) * 60), at: 'start' };
    if (pc.need.stuck) { pc.killed = false; pc.procs = shuffle(S, [[BROWSER], pick(S, PROCESSES.filter(x => x[2])), ...shuffle(S, PROCESSES.filter(x => !x[2])).slice(0, 4)]); }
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
  const pair = draw(S, 'combo' + all.length, all.flatMap((a, i) => all.slice(i + 1).map(b => [a, b])).filter(p => !MIX_NEVER.some(n => n.every(f => p.includes(f))))), fixes = shuffle(S, pair);
  const done = COMBOS.find(c => c.fixes.every(f => pair.includes(f)));
  if (done && rnd(S) < .3) { t.title = done.title; t.text = done.text; return [...done.fixes]; }   // these mention a print queue, so the printer stays on stuck jobs
  if (pair.includes('printer')) t.print = draw(S, 'print', ['queue', 'wrong', 'offline']);
  const part = f => draw(S, 'mix-' + f + (f === 'printer' ? t.print : ''), f === 'printer' ? MIX.printer[t.print] : MIX[f].text), [a, b] = fixes.map(part), [x, y] = fixes.map(f => pick(S, MIX[f].name));
  t.title = `${x[0].toUpperCase()}${x.slice(1)} and ${y}`; t.text = `${a[0]} ${draw(S, 'join', MIX_JOIN)}${b[0]}`; t.slow = !!(a[1] || b[1]);
  return fixes;
}
// Kinds of ticket the player has met by now.
const taught = (S, kind) => DAYS.slice(0, S.day + 1).some(x => x.mix.includes(kind));
// The last ticket of the day can be anything. Hardware is picked up within minutes, and never a computer that still has to be imaged.
function lastCall(S) {
  const d = DAYS[S.day], kind = pick(S, [...d.tools, 'popups', 'hw', 'hw', ...['combo', 'password', 'route'].filter(k => taught(S, k)).flatMap(k => [k, k])]);
  if (kind === 'hw') (S.bags.item ??= []).push(pick(S, ['headset', 'mouse', 'keyboard', 'monitor', 'power', ...(d.pile ? [] : ['computer'])]));
  const t = addTicket(S, kind, S.clock); if (t.item) t.pickup = Math.ceil(S.clock) + 12;
  t.last = true; t.text = `${draw(S, 'last', LAST_CALL).replace('five', d.close ? 'noon' : 'five')} ${t.text}`;
}
// Email. Everything for the day is planned in the morning and arrives at its time. An email that is really a ticket holds one with status 'mail'.
const inOutage = (S, d) => Math.round(d.offline[0] + 2 + rnd(S) * (d.offline[1] - d.offline[0] - 4));
function planMail(S, plan, later) {
  const d = DAYS[S.day], put = m => { S.mail.push({ id: S.nid++, here: false, read: false, done: '', ...m }); return S.mail.at(-1); };
  for (const x of later) {
    if (x.ticket) {
      const t = { ...x.ticket, id: 1041 + S.day * 50 + S.tickets.length * 3, at: CFG.open, no: number(S), status: 'open', read: false, owner: false, late: false, warned: false, bounced: 0, kept: true, urgent: x.urgent };
      if (t.pc) t.pc.popups = t.pc.popups.map(p => ({ ...p, id: S.nid++ })); S.tickets.push(t);
    }
    if (x.order) { const m = put({ ...x.order, here: false, read: false, at: CFG.open, subj: 'Second request: ' + x.order.subj.replace('Second request: ', '') }); if (x.order.done) readyMail(S, m, CFG.open); }
  }
  for (let i = 0; i < plan.tickets; i++) {
    const at = S.day % 5 === 0 && i < 2 ? CFG.open : d.offline && i === plan.tickets - 1 ? inOutage(S, d) : Math.round(CFG.open + 20 + 400 * (i + rnd(S)) / plan.tickets), t = addTicket(S, draw(S, 'mailkind', ['remote', 'remote', 'combo', 'password', ...(d.groups ? ['route'] : [])]), at);
    t.status = 'mail'; t.mailed = true;
    put({ kind: 'ticket', ticket: t.id, at, from: t.user.name, role: t.user.dept, subj: t.title, body: `${draw(S, 'hi', MAIL_HI)} ${t.text} ${draw(S, 'bye', MAIL_BYE)}` });
  }
  for (let i = 0; i < plan.orders; i++) {
    const from = draw(S, 'orderer', Object.keys(ORDERS)), [subj, body] = draw(S, 'order-' + from, ORDERS[from]), list = draw(S, 'street', ADDRESSES), addr = pick(S, list);
    const kinds = shuffle(S, ['computer', 'monitor', 'keyboard']).slice(0, rnd(S) < .5 ? 2 : 3), want = { computer: 0, monitor: 0, keyboard: 0 }; kinds.forEach(k => { want[k] = 1 + Math.floor(rnd(S) * 4); });
    put({ kind: 'order', at: Math.round(CFG.open + 15 + 290 * (i + rnd(S)) / plan.orders), from, role: ORDER_FROM[from], subj, body: body.replace('LIST', listOf(want)).replace('PLACE', addr), want, addr, addrs: shuffle(S, list) });
  }
  for (const m of STORY[S.day] || []) put({ kind: 'story', ...m });
}
export const listOf = n => { const a = Object.entries(n).filter(x => x[1]).map(([k, c]) => `${c} ${k}${c > 1 ? 's' : ''}`); return a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] || 'nothing'; };
const readyMail = (S, m, at) => S.mail.push({ id: S.nid++, here: false, read: false, done: '', kind: 'ready', order: m.id, at, from: 'Bridget', role: 'Director of IT', subj: 'RE: Order for ' + m.from, body: draw(S, 'orderok', ORDER_OK), pick: '', drop: false });
export const mail = (S, id) => S.mail.find(m => m.id === +id);
export const inbox = S => S.mail.filter(m => m.here).sort((a, b) => b.at - a.at || b.id - a.id);
// Fresh mail counts as something to do. Ignored mail does not, or the queue would dry up.
const mailWork = S => S.mail.some(m => m.here && !m.read && S.clock - m.at < 25);
export const unforwarded = S => S.mail.filter(m => m.here && m.kind === 'ticket' && !m.done);
// Bridget answers after a while, but never so late that the day is lost if she was asked in time.
const answerAt = S => { const [a, b] = CFG.reply, at = S.clock + a + rnd(S) * (b - a); return Math.max(S.clock + a, Math.min(at, closing(S) - 25)); };
// What is left over goes to tomorrow: forwarded tickets as they are, forgotten emails as urgent tickets, unfinished orders as a second request.
function carryOver(S) {
  const day = S.day + 1;
  for (const t of S.tickets) if (t.mailed && !t.fixed && (t.status === 'open' || t.status === 'mail')) S.later.push({ day, name: t.user.name, ticket: t, urgent: t.status === 'mail' || !!t.kept });
  for (const m of S.mail) if (m.kind === 'order' && (!m.done || m.done === 'Ordered')) S.later.push({ day, order: m });
}
// Early on a ticket only has to be opened in time. From week 3 somebody has to take it.
export const untaken = (S, t) => DAYS[S.day].assign ? !t.owner : !t.read;
// If there is nothing to do for a moment, the next ticket shows up early, or a new one is made.
function keepBusy(S, dt) {
  if (S.clock < S.first || S.offline || S.surge) return;
  const d = DAYS[S.day], usable = t => untaken(S, t) && !!d.assign || (t.kind === 'hw' ? !t.valid : t.kind === 'lock' ? t.approved || t.refused || !t.asked : t.kind !== 'remote' || !S.down);
  if (!S.lastCall && S.clock >= closing(S) - 32) { S.lastCall = true; lastCall(S); }
  const busy = S.visitors.length || open(S).some(usable) || mailWork(S);
  S.quiet = busy ? 0 : S.quiet + dt;
  // While remote access is down, work that does not need it comes first.
  if (S.quiet < (S.down ? CFG.lull * 2 : d.lull ?? CFG.lull) || S.clock > closing(S) - 10) return;
  S.quiet = 0;
  const next = S.tickets.find(t => t.status === 'pending' && !t.held && usable(t));
  if (next) next.at = S.clock;
  else {   // only kinds of ticket the player has been taught
    const pass = taught(S, 'password') ? 'password' : 'remote', more = d.groups ? ['route'] : [];
    addTicket(S, S.down ? pass : S.clock + d.pickup < closing(S) - 45 ? pick(S, ['remote', 'remote', pass, 'combo', 'hw', ...more]) : pick(S, ['remote', 'remote', pass, ...more]), S.clock);
  }
}
function addPopup(S, pc) {
  pc.popups.push({ id: S.nid++, x: Math.round(rnd(S) * 56), y: Math.round(rnd(S) * 50), left: rnd(S) < .4, ad: pick(S, ADS), hue: Math.floor(rnd(S) * 4) });
}
export const ticket = (S, id) => S.tickets.find(t => t.id === id);
// In the order they arrived. Tickets are made before the day starts, so the number people see is given on arrival.
export const live = S => S.tickets.filter(t => t.status !== 'pending' && t.status !== 'mail').sort((a, b) => a.no - b.no);
const number = S => 1041 + S.day * 200 + live(S).length * 3;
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
function say(S, who, text, at = S.clock) {
  const open = S.app === 'chat' && S.chatWith === who; S.chat.push({ who, text, at: Math.floor(at), read: open });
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
  if (result === 'pass') carryOver(S);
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

const waiting = (S, t) => t.status === 'pending' && S.clock >= t.at, late = (S, m) => !m.here && S.clock >= m.at, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export function tick(S, dt) {
  if (S.phase !== 'day' || S.paused) return;
  const day = DAYS[S.day], said = CHATTER[S.day];
  const passed = dt * (day.rate ?? CFG.rate); S.clock += passed;
  const offline = !!day.offline && S.clock >= day.offline[0] && S.clock < day.offline[1];
  if (offline !== S.offline) {
    S.offline = offline; S.dirty = true; sound(S, offline ? 'strike' : 'good');
    if (offline) { S.toast = null; note(S, 'The internet is down. Nothing gets in, and nothing gets out. Storage still works.'); }
    else { S.surge = true; note(S, `The internet is back. ${plural(S.tickets.filter(t => waiting(S, t)).length, 'ticket')} and ${plural(S.mail.filter(m => late(S, m)).length, 'email')} were stuck in line.`); }
  }
  // Nobody can see the queue, so every clock that is running waits too.
  if (S.offline) { for (const t of S.tickets) if (t.status === 'open') { t.at += passed; if (t.fixedAt != null) t.fixedAt += passed; } for (const v of S.visitors) v.at += passed; }
  // Afterwards everything that piled up comes in, a fraction of a second apart.
  if (S.gap > 0) S.gap -= dt;
  const room = () => { if (S.offline || S.gap > 0) return false; if (S.surge) S.gap = CFG.flood; return true; };
  for (const n of S.notes) n.left -= dt;
  if (S.notes.some(n => n.left <= 0)) { S.notes = S.notes.filter(n => n.left > 0); S.dirty = true; }
  while (S.said < said.length && S.clock >= said[S.said].at && room()) { const c = said[S.said++]; say(S, c.who, c.text, c.at); }
  if (S.toast && (S.toast.left -= dt) <= 0) { S.toast = null; S.dirty = true; }
  if (S.flicker > 0 && (S.flicker -= dt) <= 0) S.dirty = true;
  const down = !!day.outage && S.clock >= day.outage[0] && S.clock < day.outage[1];
  if (down !== S.down) { S.down = down; S.dirty = true; sound(S, down ? 'strike' : 'good'); }
  for (const m of S.mail) if (late(S, m) && room()) {
    m.here = true; sound(S, 'mail'); S.dirty = true;
    if (m.from === 'Bridget') { if (m.kind === 'unlock') { const t = ticket(S, m.ticket); t[m.no ? 'refused' : 'approved'] = true; } S.toast = { mail: m.id, who: 'bridget', text: m.subj, left: 8 }; }
  }
  keepBusy(S, dt);
  if (!S.hurry && S.clock >= closing(S) - 45 && !met(S)) { S.hurry = true; sound(S, 'warn'); S.dirty = true; }
  for (const t of S.tickets) {
    if (waiting(S, t) && room()) {
      t.no = number(S); t.status = 'open'; t.at = S.clock; sound(S, 'ticket'); S.dirty = true;
      if (t.item === 'computer' && S.day < 5 && !S.spare) { S.spare = true; say(S, 'kenny', SPARE); }
    }
    if (t.status === 'open' && untaken(S, t) && !t.late && (!t.mailed || t.urgent) && S.clock < closing(S) - 5) {
      const left = slaLeft(S, t);
      if (left <= (t.urgent ? 8 : CFG.slaWarn) && !t.warned) { t.warned = true; sound(S, 'warn'); S.dirty = true; }
      if (left <= 0) { t.late = true; strike(S, `Nobody ${day.assign ? 'took' : 'opened'} ticket ${t.no} within ${t.urgent ? CFG.slaUrgent : CFG.sla} minutes.`); if (S.end) return; }
    }
    if (t.status === 'open' && t.visit === 'waiting' && S.clock >= t.pickup) {
      t.visit = 'here'; S.visitors.push({ id: t.id, at: S.clock, ahem: false, say: null, gone: 0 }); sound(S, 'steps'); S.dirty = true;
    }
    const pc = t.pc;
    // Pop-ups come back, one at a time, until the blocker is on.
    if (pc?.need.blocker && pc.regrow != null && t.status === 'open' && !S.down && !S.offline && (pc.regrow -= dt) <= 0) {
      pc.regrow = CFG.regrow[1]; if (pc.popups.length < 8) { addPopup(S, pc); S.dirty = true; if (S.app === 'remote' && S.session === t.id) sound(S, 'pop'); }
    }
    // Fixed but never closed: they want their computer back.
    if (t.status === 'open' && t.fixed && !t.reported && S.clock < closing(S) - 5) {
      const left = backLeft(S, t);
      if (left <= CFG.slaWarn && !t.nagged) { t.nagged = true; sound(S, 'warn'); S.dirty = true; }
      if (left <= 0) {
        t.reported = true; say(S, 'bridget', pick(S, REPORTED).replace('NAME', t.user.name).replace('DEPT', t.user.dept));
        strike(S, `${t.user.name} reported you for staying on their computer after ticket ${t.no} was fixed.`); if (S.end) return;
      }
    }
    if (pc && pc.phase === 'run' && !S.down && !S.offline) { pc.p += dt / (pc.tool === 'virus' ? 5 : pc.tool === 'cache' ? CFG.clearing[pc.span] : pc.tool === 'sound' ? CFG.restart : pc.tool === 'look' ? CFG.updating[0] : pc.tool === 'install' ? CFG.updating[1] : pc.tool === 'search' || pc.tool === 'print' || pc.tool === 'empty' ? CFG.printing : 4); if (pc.p >= 1) { pc.p = 1; toolDone(S, t); } }
  }
  if (S.surge && !S.tickets.some(t => waiting(S, t)) && !S.mail.some(m => late(S, m))) S.surge = false;
  if (day.blink && !S.blinked && S.clock >= day.blink) {
    S.blinked = true; S.flicker = 2; S.dirty = true; sound(S, 'strike'); const hit = S.bench.filter(b => b.phase === 'run'); hit.forEach(b => { b.p = 0; });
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
  } else if (pc.tool === 'sound') {   // a restart: brings back sound, finishes updates, and closes a stuck browser
    const did = pc.need.sound || pc.need.stuck && !pc.killed || pc.updates?.at === 'reboot'; pc.phase = 'idle'; pc.win = ''; pc.msg = '';
    delete pc.need.sound; if (pc.updates?.at === 'reboot') { pc.updates.at = 'done'; delete pc.need.updates; }
    if (pc.need.stuck && !pc.killed) { pc.killed = true; note(S, 'The restart closed the stuck browser.'); }
    did ? checkFixed(S, t) : nothing(pc, 'It restarted, and it feels exactly the same.');
  } else if (pc.tool === 'look') { pc.phase = 'idle'; pc.updates.at = 'found'; pc.win = 'updates'; sound(S, 'click');
  } else if (pc.tool === 'install') { pc.phase = 'idle'; pc.updates.at = 'reboot'; pc.win = 'updates'; sound(S, 'click');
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
// Now and then somebody says thank you.
function thanks(S, t) {
  if (!DAYS[S.day].mail || t.again || rnd(S) >= CFG.kudos) return;
  const [subj, body] = draw(S, 'kudos', KUDOS); S.mail.push({ id: S.nid++, here: false, read: false, done: '', kind: 'story', at: S.clock + 8 + rnd(S) * 30, from: t.user.name, role: t.user.dept, subj, body: body.replace('TITLE', t.title) });
}
const putBack = S => { if (S.heldPc) { S.pile.push(S.heldPc); S.heldPc = null; } };
// A station that is waiting for the player to press something.
export const benchWaiting = S => S.bench.some(b => b.phase === 'idle' && b.step > 0 || b.phase === 'done');

export const act = {
  begin(S) { S.phase = 'memo'; },
  start(S) { S.phase = 'day'; },
  view(S, v) { if (S.view !== v) { sound(S, v === 'storage' ? 'badge' : v === 'desk' ? 'sit' : S.view === 'desk' ? 'chair' : 'walk'); S.view = v; } },
  app(S, a) { if (a === 'chat' && !S.offline) { const u = S.chat.filter(m => !m.read).at(-1) ?? S.chat.at(-1); return act.chat(S, u?.who ?? S.chatWith); } S.app = a; },
  chat(S, who) { S.app = 'chat'; S.chatWith = who || null; for (const m of S.chat) if (m.who === who) m.read = true; if (S.toast?.who === who && !S.toast.mail) S.toast = null; },
  shut(S) { S.app = null; },
  open(S, id) { S.app = 'tickets'; S.sel = +id; S.dir = false; ticket(S, +id).read = true; },
  dir(S) { S.dir = !S.dir; },
  remote(S, id) { S.session = +id; S.app = 'remote'; },
  tool(S, name) {
    const pc = cur(S).pc; if (pc.phase === 'run' || cur(S).fixed) return;
    pc.tool = name; pc.p = 0;
    if (name === 'virus' || name === 'sound') pc.phase = 'run'; else if (name === 'browser') pc.phase = 'offer';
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
  // Icons for missing updates and a stuck browser.
  ico(S, arg) {
    const t = cur(S), pc = t.pc; if (!(pc.need.updates || pc.need.stuck) || pc.phase !== 'idle') return;
    const [act, n] = String(arg).split('-'), run = tool => { pc.tool = tool; pc.p = 0; pc.phase = 'run'; }; sound(S, 'click');
    if (act === 'shut') { pc.win = ''; pc.msg = ''; }
    else if (act === 'updates' && pc.need.updates) pc.win = 'updates';
    else if (act === 'look' && pc.updates?.at === 'start') run('look'); else if (act === 'install' && pc.updates?.at === 'found') run('install'); else if (act === 'reboot' && pc.updates?.at === 'reboot') run('sound');
    else if (!pc.need.stuck) return;
    else if (act === 'tasks') { pc.win = 'tasks'; pc.msg = ''; }
    else if (act === 'browser') {
      if (!pc.killed) return note(S, 'Nothing happens. The browser says it is already running.');
      delete pc.need.stuck; pc.win = ''; pc.msg = ''; checkFixed(S, t); if (!t.fixed) note(S, 'The browser opened, with all 212 tabs.', 'good');
    } else if (act === 'end' && pc.procs[+n]) {
      const p = pc.procs[+n]; if (p[0] === BROWSER) { pc.procs = pc.procs.filter(x => x !== p); pc.killed = true; pc.msg = 'The browser is closed. Now open it again for them.'; }
      else if (p[2]) { note(S, p[1]); run('sound'); } else { pc.msg = p[1]; sound(S, 'warn'); }
    }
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
    if (t.fixed) { resolve(S, t); comeBack(S, t); thanks(S, t); if (S.session === t.id) S.session = null; S.app = 'tickets'; S.sel = t.id; }
    else reopen(S, t, `Closed ticket ${t.no} without fixing it. ${t.user.name} reopened it.`);
  },
  reset(S, id) {
    const t = ticket(S, +id); if (t.status !== 'open' || !['password', 'lock'].includes(t.kind)) return;
    if (t.kind === 'lock') return t.approved ? resolve(S, t, 'Unlocked') : fail(S, t, `Unlocked ${t.user.name} ${t.refused ? 'after Bridget said no' : 'before Bridget approved it'}.`);
    S.dir = false; t.valid ? resolve(S, t, 'Password reset') : fail(S, t, `Gave a password to someone who was not ${t.user.name}.`);
  },
  deny(S, id) {
    const t = ticket(S, +id); if (t.status !== 'open' || !(['hw', 'password'].includes(t.kind) || t.approved || t.refused)) return; S.dir = false;
    if (t.kind === 'lock') return t.refused ? resolve(S, t, 'Denied') : reopen(S, t, `Denied ${t.user.name}, and Bridget had approved it.`);
    if (t.valid) return reopen(S, t, `Denied ticket ${t.no}, which was a proper request.`);
    const v = S.visitors.find(x => x.id === t.id); if (v) { v.say = 'Denied? Fine. I will go and be disappointed at my desk.'; v.gone = 2.5; }
    t.visit = 'denied'; resolve(S, t, 'Denied');
  },
  // Week 3: take a ticket, or send it to the team it belongs to. Sent to the wrong one, it comes back.
  take(S, id) { const t = ticket(S, +id); if (t.status !== 'open' || t.owner) return; t.owner = t.read = true; sound(S, 'click'); },
  route(S, arg) {
    const [id, team] = String(arg).split('-'), t = ticket(S, +id); if (!DAYS[S.day].groups || t.status !== 'open' || !TEAMS[team]) return; S.dir = false;
    if (t.kind === 'route' && t.team === team) return resolve(S, t, `Sent to ${TEAMS[team]}`);
    t.bounced = (t.bounced || 0) + 1; if (t.bounced > 1) return reopen(S, t, `Ticket ${t.no} was sent to the wrong team twice.`);
    sound(S, 'warn'); note(S, BOUNCE[team]);
  },
  // Email.
  mail(S, id) { const m = mail(S, id); if (!m?.here) return; S.app = 'email'; S.mailSel = m.id; S.draft = null; m.read = true; if (S.toast?.mail === m.id) S.toast = null; },
  // Grays an email out. It says nothing about whether that was right, and forwarding still works until closing.
  filed(S, id) { const m = mail(S, id); if (!m?.here || m.done || !['ticket', 'story'].includes(m.kind)) return; sound(S, 'click'); m.filed = !m.filed; },
  forward(S, id) {
    const m = mail(S, id); if (!m?.here || m.done || !['ticket', 'story'].includes(m.kind)) return; sound(S, 'click');
    if (m.kind === 'story') { m.done = 'Sent back'; return note(S, draw(S, 'notticket', NOT_TICKET)); }
    const t = ticket(S, m.ticket); m.done = 'Forwarded'; t.no = number(S); t.status = 'open'; t.at = S.clock; note(S, `Forwarded. It is ticket ${t.no} in the queue now.`, 'good');
  },
  order(S, id) { const m = mail(S, id); if (!m?.here || m.kind !== 'order' || m.done) return; S.draft = { kind: 'order', mail: m.id, n: { computer: 0, monitor: 0, keyboard: 0 } }; },
  qty(S, arg) { const [k, by] = String(arg).split('-'), n = S.draft?.n; if (n && k in n) n[k] = Math.max(0, Math.min(9, n[k] + (by === 'up' ? 1 : -1))); },
  ask(S, id) { const t = ticket(S, +id); if (t.status !== 'open' || t.kind !== 'lock' || t.asked) return; S.app = 'email'; S.mailSel = null; S.draft = { kind: 'lock', ticket: t.id }; },
  discard(S) { S.draft = null; },
  send(S) {
    const d = S.draft; if (!d) return;
    if (d.kind === 'order') {
      const m = mail(S, d.mail); if (!Object.values(d.n).some(Boolean)) return note(S, 'The order is empty. Bridget would only worry.');
      m.done = 'Ordered'; m.got = d.n; readyMail(S, m, answerAt(S));
    } else {
      const t = ticket(S, d.ticket); t.asked = true; const no = draw(S, 'unlock', ['yes', 'yes', 'no']) === 'no';
      S.mail.push({ no, id: S.nid++, here: false, read: false, done: '', kind: 'unlock', ticket: t.id, at: answerAt(S), from: 'Bridget', role: 'Director of IT', subj: `RE: ${t.user.name} is locked out`, body: draw(S, no ? 'unlockno' : 'unlockok', no ? UNLOCK_NO : UNLOCK_OK).replaceAll('NAME', t.user.name) });
    }
    S.draft = null; sound(S, 'sent'); note(S, 'Sent to Bridget. She answers when she answers.');
  },
  // Ship an order: pick one of four very similar addresses.
  addr(S, arg) { const [id, n] = String(arg).split('-'), m = mail(S, id), o = m && mail(S, m.order); if (!o || m.done) return; if (n === 'drop') m.drop = !m.drop; else if (o.addrs[+n]) { m.pick = o.addrs[+n]; m.drop = false; } },
  ship(S, id) {
    const m = mail(S, id), o = m && mail(S, m.order); if (!o || m.done) return; if (!m.pick) return note(S, 'Pick an address first.'); m.drop = false;
    const count = Object.keys(o.want).every(k => o.want[k] === o.got[k]), place = m.pick === o.addr; m.done = o.done = count && place ? 'Shipped' : 'Shipped wrong';
    if (count && place) { credit(S); return note(S, `Shipped ${listOf(o.got)}. ${o.from} is pleased.`, 'good'); }
    strike(S, place ? `Shipped ${listOf(o.got)}. ${o.from} asked for ${listOf(o.want)}.` : `Shipped ${o.from}'s order to ${m.pick}. It was for ${o.addr}.`);
  },
  shelf(S, arg) {
    const [item, box] = String(arg).split('-');
    if (item === 'power') { S.power = !S.power; return sound(S, 'click'); }   // small enough to carry along with something else
    if (item === 'computer' && S.stock === 0 && S.held !== 'computer') return note(S, 'No finished computers on the shelf. Image one first.');
    putBack(S); S.held = S.held === item ? null : item; sound(S, 'click');
    if (typeof S.inv[item] === 'string') S.heldBox = S.inv[item].includes(box) ? box : S.inv[item].at(-1);   // the box itself gives the front one
  },
  // Imaging: pile, station, F12, then one screen per step (SCREENS in data.js), finish.
  pile(S) { if (S.heldPc) { putBack(S); S.held = null; } else if (S.pile.length) { S.heldPc = S.pile.pop(); S.held = 'oldpc'; } sound(S, 'click'); },
  place(S, i) {
    if (!S.heldPc) return note(S, S.pile.length ? 'Take a computer out of the box first.' : 'The box is empty.');
    if (S.bench[i].phase !== 'empty') return;
    S.bench[i] = { phase: 'placed', pc: S.heldPc, step: 0, p: 0, err: '' }; S.heldPc = null; S.held = null; sound(S, 'click');
  },
  f12(S, i) { const b = S.bench[i]; if (b.phase === 'placed') { b.phase = 'idle'; sound(S, 'pop'); } },
  aside(S, i) {
    const b = S.bench[i]; if (b.phase !== 'placed') return; S.bench[i] = { phase: 'empty' };
    if (b.pc.hold) { note(S, `${b.pc.tag} set aside for Legal.`, 'good'); credit(S, true); }
    else { S.pile.unshift(b.pc); note(S, 'Legal does not want that one. It went back in the box.'); }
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
    const pc = t.item === 'computer', both = t.cable, cable = t.item === 'power' && S.power;
    if (!S.held && !cable) { v.say = S.power ? `That is only a cable. I need a ${thing(t)}${both ? ' to go with it' : ''}.` : `Just the ${thing(t)}${both ? ' and a power cable' : ''}, please. It should be on a shelf somewhere.`; return; }
    if (S.heldPc && !cable) { v.say = `That one still says floor 9 on it. I will wait for the ${thing(t)}.`; return; }
    if (!cable && S.held !== t.item) { const got = ITEMS[S.held].toLowerCase(); v.mad = true; v.say = `That is a ${got}. I need a ${thing(t)}.`; return strike(S, `Tried to give ${t.user.name} a ${got} instead of a ${thing(t)}.`); }
    if (both && !S.power) { v.say = pc ? 'Does it run on hope? I need a power cable too.' : 'It is a very nice black rectangle. I need a power cable too.'; return; }
    if (pc && S.stock > (DAYS[S.day].pile ? 0 : 1)) S.stock--;
    if (both || cable) { used(S, 'power'); S.power = false; }
    if (!pc && !cable) used(S, t.item);
    if (!cable) S.held = null; t.visit = 'served'; v.gone = 2.2;
    if (t.valid) { v.say = 'Oh, it works already? Great. Bye.'; resolve(S, t); }
    else { v.say = 'Wow, that easy? I will tell everyone.'; fail(S, t, `Gave ${t.user.name} a ${thing(t)} that Bridget never approved.`); }
  },
  pause(S) { S.paused = !S.paused; },
};
const DESK_ACTS = ['app', 'shut', 'open', 'dir', 'remote', 'chat', 'close', 'reset', 'deny', 'take', 'route', 'mail', 'filed', 'forward', 'order', 'qty', 'ask', 'discard', 'send', 'addr', 'ship'];
const REMOTE_ACTS = ['tool', 'bonus', 'update', 'cancel', 'job', 'prn', 'dsk', 'ico', 'file', 'quarantine', 'pop', 'bait', 'blocker', 'span', 'wipe', 'clear', 'reload'];
export function dispatch(S, name, arg) {
  if (S.paused && name !== 'pause') return;
  if (name === 'begin' ? S.phase !== 'title' : name === 'start' ? S.phase !== 'memo' : S.phase !== 'day') return;
  if (S.offline && (DESK_ACTS.includes(name) || REMOTE_ACTS.includes(name)) && !['app', 'shut'].includes(name)) return;
  if (REMOTE_ACTS.includes(name) && (S.down || !S.session)) return;
  if (handsFull(S) && (DESK_ACTS.includes(name) || REMOTE_ACTS.includes(name))) return;
  act[name](S, arg); S.dirty = true;
}
