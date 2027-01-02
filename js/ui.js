import { CFG, DAYS, ITEMS, USERS, MEMOS, FOUND, REVIEWS, FILES, SCREENS, CHATTER, HACKS, PRINTER, MANAGERS, TEAMS } from './data.js';
import { newGame, tick, dispatch, fmt, ticket, live, open, visitor, handsFull, slaLeft, backLeft, met, benchWaiting, untaken, onShelf, SHELF, mail, inbox, unforwarded, listOf } from './game.js';

const $ = id => document.getElementById(id);
// Where each view sits, as [across, down] screens away, from the view you are in: the office is up from the desk, storage is to the left, like the computer room door.
const PLACE = { office: { office: [0, 0], desk: [0, 1], storage: [-1, 0] }, desk: { office: [0, -1], desk: [0, 0], storage: [-1, 0] }, storage: { office: [1, 0], desk: [1, 0], storage: [0, 0] } };
let was = 'desk';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const btn = (act, arg, html, cls = '', dis = false) => `<button class="${cls}" data-act="${act}" data-arg="${esc(arg ?? '')}"${dis ? ' disabled' : ''}>${html}</button>`;
const win = (title, body, cls = '') => `<section class="win ${cls}"><header><b>${title}</b>${btn('shut', '', '&times;', 'x').replace('<button', '<button aria-label="Close window"')}</header><div class="body">${body}</div></section>`;
let S, last = 0, muted = false, audio;

/* ---------- saving: remembers the next day to play, in this browser only ---------- */
const KEY = 'helpless-desk';
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d?.v === 1 && DAYS[d.day] && Array.isArray(d.week) ? d : null; } catch { return null; } };
const store = (day, week, record = {}) => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, day, week, strikes: record.strikes || 0, extra: record.extra || 0, later: record.later || [], spare: !!record.spare, stock: record.stock })); } catch {} };
const fresh = () => { const d = load(); return newGame(undefined, d?.day ?? 0, d?.week ?? [], d ?? {}); };

/* ---------- monitor ---------- */
const APPS = [['tickets', 'Tickets'], ['remote', 'Remote access'], ['email', 'Email'], ['chat', 'Chat']];
const ICON_KEYS = { t: 'tickets', r: 'remote', e: 'email', c: 'chat' };
function monitor() {
  if (S.phase === 'title') return `<div class="boot"><h1>The Help(less) Desk</h1><p>start "Day ${S.day + 1}.exe"<i></i></p>${btn('begin', '', S.day ? `Continue day ${S.day + 1}` : 'Clock in', 'big')}<div class="skip"><span>Testing shortcut, jump to day</span>${DAYS.map((_, i) => btn('jump', i, i + 1)).join('')}</div></div>`;
  if (S.phase === 'memo') return letter(MEMOS[S.day], btn('start', '', 'Start the day', 'big'));
  if (S.phase === 'end') return ending();
  const on = !S.offline, chats = on && S.chat.filter(m => !m.read).length, idle = S.tickets.filter(t => on && t.status === 'open' && t.fixed && S.session + S.app !== t.id + 'remote');
  const unread = on && open(S).filter(t => untaken(S, t)).length, letters = on && inbox(S).filter(m => !m.read).length;
  return `<nav class="icons">${APPS.map(([id, n]) => btn('app', id, `<img src="art/icon-${id}.png" alt=""><span><u>${n[0]}</u>${n.slice(1)}</span>${id === 'tickets' && unread ? `<em class="${open(S).some(t => untaken(S, t) && !t.late && t.warned) ? 'hot' : ''}">${unread}</em>` : id === 'chat' && chats ? `<em>${chats}</em>` : id === 'email' && letters ? `<em>${letters}</em>` : id === 'remote' && idle.length ? `<em class="${idle.some(t => t.nagged) ? 'hot' : ''}">!</em>` : ''}`, S.app === id ? 'on' : '')).join('')}</nav>
  ${S.app ? S.offline ? noInternet() : ({ tickets, remote, email, chat })[S.app]() : ''}${toast()}${handsFull(S) ? '<div class="hands"><p>Your hands are full. Hand this over, or put it back in storage, to use your computer.</p></div>' : ''}
  <footer><span>${DAYS[S.day].pile ? 'Tasks' : 'Tickets'} <b>${S.done} / ${DAYS[S.day].quota}</b></span>${DAYS[S.day].pile ? `<span>Computers <b>${S.imaged} / ${DAYS[S.day].image}</b></span>` : ''}<span>Write-ups <b class="${S.strikes ? 'bad' : ''}">${S.strikes} / ${CFG.strikes}</b></span>${met(S) || S.extra ? `<span>Favor <b>${S.extra % CFG.favor} / ${CFG.favor}</b>${S.extra >= CFG.favor ? ` (${Math.floor(S.extra / CFG.favor)} saved)` : ''}</span>` : ''}<time id="clock" class="${S.hurry && !met(S) ? 'hurry' : ''}">${fmt(S.clock)}</time></footer>`;
}
const letter = (m, foot) => `<section class="win letter"><header><b>${m.subject}</b></header><div class="body"><img src="art/face-${m.face}.png" alt=""><div><p class="from">From ${m.from}</p>${m.body.map(p => `<p>${p}</p>`).join('')}${m.fresh ? `<p class="fresh">${m.fresh}</p>` : ''}${foot}</div></div></section>`;
const locked = (t, a, b) => win(t, `<div class="empty"><h2>${a}</h2><p>${b}</p></div>`);

const OFFLINE = { tickets: 'The queue is still filling up somewhere. You just cannot see it.', remote: 'You cannot reach their computer. They cannot reach you either. Enjoy that part.', email: 'Your emails are out there, and they are getting angrier.', chat: 'Nobody can message you right now, not even Brett.' };
const noInternet = () => win({ tickets: 'Ticket queue', remote: 'Remote access', email: 'Email', chat: 'Chat' }[S.app], `<div class="empty nonet"><i aria-hidden="true"></i><h2>No internet</h2><p>${OFFLINE[S.app]}</p></div>`);
const TEAM = { brett: 'Brett', toshi: 'Toshi', kenny: 'Kenny', darius: 'Darius', bridget: 'Bridget', sherman: 'Sherman' };
const toast = () => S.toast ? btn(S.toast.mail ? 'mail' : 'chat', S.toast.mail || S.toast.who, `<img src="art/face-${S.toast.who}.png" alt=""><span><b>${TEAM[S.toast.who]}${S.toast.mail ? ' sent an email' : ''}</b><i>${esc(S.toast.text)}</i></span>`, 'toast') : '';
// Read only: earlier days come from the script, today's messages from S.chat.
function chat() {
  const all = [...CHATTER.slice(0, S.day).flatMap((d, i) => d.map(m => ({ ...m, day: i + 1, read: true }))), ...S.chat.map(m => ({ ...m, day: S.day + 1 }))];
  const last = Object.keys(TEAM).map(w => [w, all.findLastIndex(m => m.who === w)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]);
  const rows = last.map(([w, i]) => btn('chat', w, `<b>${TEAM[w]}</b><span>${esc(all[i].text)}</span>`, `row ${all.some(m => m.who === w && !m.read) ? 'new' : ''} ${S.chatWith === w ? 'on' : ''}`)).join('');
  const msgs = all.filter(m => m.who === S.chatWith).map(m => `<div class="msg"><small>Day ${m.day}, ${fmt(m.at)}</small><p>${esc(m.text)}</p></div>`).join('');
  return win('Chat', `<div class="queue people">${rows}</div><article class="talk"><div class="msgs">${msgs || '<h2>No messages yet</h2><p>Someone will want something soon.</p>'}</div><p class="noreply">You can read, but not reply. Your chat license is waiting for approval.</p></article>`, 'split');
}
// The mailbox. What an email needs is up to the player to notice, so nothing here says which ones are really tickets.
function email() {
  if (!DAYS[S.day].mail) return locked('Email', 'Your mailbox is being created. Estimated time: 2 weeks.', 'You will be notified by email.');
  const list = inbox(S), m = S.mailSel && mail(S, S.mailSel);
  const tag = x => x.done || (x.filed ? 'Read' : x.kind === 'unlock' && ticket(S, x.ticket).status !== 'open' ? 'Closed' : '');
  const rows = list.map(x => btn('mail', x.id, `<b>${x.from}</b><span>${esc(x.subj)}${tag(x) ? ` · ${tag(x)}` : ''}</span>`, `row ${x.read ? '' : 'new'} ${tag(x) ? 'done' : ''} ${S.mailSel === x.id && !S.draft ? 'on' : ''}`)).join('');
  const body = S.draft ? compose() : m ? message(m) : `<div class="empty"><h2>${list.length ? 'Pick an email' : 'No emails yet'}</h2><p>${list.length ? 'If it should have been a ticket, forward it to the queue. If not, mark it as read.' : 'Savor this.'}</p></div>`;
  return win('Email', `<div class="queue">${rows}</div><article class="mail">${body}</article>`, 'split');
}
const head = (to, who, subj) => `<p class="from">${to}: <b>${who}</b></p><h2>${esc(subj)}</h2>`;
function message(m) {
  let foot = '';
  if (m.kind === 'ticket' || m.kind === 'story') foot = m.done ? `<p class="stamp ${m.done === 'Forwarded' ? 'ok' : 'no'}">${m.done}</p>` : `<p class="acts">${btn('forward', m.id, 'Forward to ticket queue', 'go')}${btn('filed', m.id, m.filed ? 'Mark as unread' : 'Mark as read')}</p>`;
  if (m.kind === 'order') foot = m.done ? `<p class="stamp ${m.done === 'Shipped wrong' ? 'no' : 'ok'}">${m.done}</p>` : `<p class="acts">${btn('order', m.id, 'Email Bridget to order', 'go')}</p>`;
  if (m.kind === 'ready') {
    const o = mail(S, m.order);
    foot = `<p>In the boxes: <b>${listOf(o.got)}</b></p>` + (m.done ? `<p class="stamp ${m.done === 'Shipped' ? 'ok' : 'no'}">${m.done}</p>` : `<div class="drop ship">${btn('addr', m.id + '-drop', `<span>${m.pick || 'Choose the address'}</span><span aria-hidden="true">&#9662;</span>`).replace('<button', `<button aria-expanded="${m.drop}"`)}${m.drop ? `<div>${o.addrs.map((a, i) => btn('addr', `${m.id}-${i}`, a)).join('')}</div>` : ''}</div><p class="acts">${btn('ship', m.id, 'Ship it', 'go')}</p>`);
  }
  if (m.kind === 'unlock') { const t = ticket(S, m.ticket); foot = t.status === 'open' ? `<p class="acts">${btn('reset', t.id, 'Reset password')}${btn('deny', t.id, 'Deny request')}</p>` : `<p class="stamp ${t.status === 'done' ? 'ok' : 'no'}">${t.status === 'done' ? t.how : t.refused ? 'She said no' : 'Too early'}</p>`; }
  return `<p class="from"><b>${m.from}</b>, ${m.role}<span>${fmt(m.at)}</span></p><h2>${esc(m.subj)}</h2><p>${esc(m.body)}</p>${foot}`;
}
function compose() {
  const d = S.draft, send = `<p class="acts">${btn('send', '', 'Send', 'go')}${btn('discard', '', 'Discard')}</p>`;
  if (d.kind === 'lock') { const n = ticket(S, d.ticket).user.name; return head('To', 'Bridget', `${n} is locked out`) + `<p>Hi Bridget,</p><p>${n} is locked out and asked for a password reset. May I unlock the account?</p><p>Thank you, the Help Desk</p>` + send; }
  const o = mail(S, d.mail);
  return head('To', 'Bridget', 'Order for ' + o.from) + `<div class="qty">${Object.entries(d.n).map(([k, n]) => `<p><span>${k[0].toUpperCase() + k.slice(1)}s</span>${btn('qty', k + '-down', '&minus;', '', !n).replace('<button', `<button aria-label="One ${k} less"`)}<b>${n}</b>${btn('qty', k + '-up', '+').replace('<button', `<button aria-label="One ${k} more"`)}</p>`).join('')}</div><p class="quote"><b>${o.from} wrote:</b> ${esc(o.body)}</p>` + send;
}
const back = t => t.reported ? 'They told Bridget' : `Close within ${Math.max(0, Math.ceil(backLeft(S, t)))} min`;
const sla = t => t.fixed ? back(t) : t.mailed && !t.urgent ? (t.kept ? 'From yesterday, due today' : 'From email, no hurry') : t.late ? 'SLA missed' : t.sent && S.clock < CFG.weekendSla ? 'SLA starts at 9:00' : `${DAYS[S.day].assign ? 'Take' : 'Open'} within ${Math.max(0, Math.ceil(slaLeft(S, t)))} min`;
function tickets() {
  const list = live(S), t = S.sel && ticket(S, S.sel);
  const tag = t => t.status === 'done' ? t.how : t.status === 'failed' ? 'Missed' : t.item ? `Pickup ${fmt(t.pickup)}` : t.reopened && !t.fixed ? 'Reopened' : DAYS[S.day].assign ? (t.owner ? 'Yours' : 'Not assigned') : 'Open';
  const rows = [...list].reverse().map(t => btn('open', t.id, `<b>${t.urgent ? '<u>URGENT</u> ' : ''}${t.title}</b><span>${t.no} · ${tag(t)}</span>${t.status === 'open' && (untaken(S, t) || t.fixed) ? `<span class="sla${(t.fixed ? t.nagged : t.warned) ? ' hot' : ''}" data-sla="${t.id}">${sla(t)}</span>` : ''}`, `row ${t.status} ${t.status === 'open' && untaken(S, t) ? 'new' : ''} ${S.sel === t.id ? 'on' : ''}`)).join('');
  let d = `<div class="empty"><h2>${list.length ? 'Pick a ticket' : 'No tickets yet'}</h2><p>${list.length ? 'Read it, then decide what it needs.' : 'Enjoy it.'}</p></div>`;
  if (t && S.dir) d = directory(t);
  else if (t) d = `<h2>${t.title}</h2>${t.claim ? '' : `<p class="from">${t.user.name}, ${t.user.dept}${t.sent ? `. Sent ${t.sent}` : ''}</p>`}<p>${esc(t.text)}</p>` + (
    t.status === 'done' ? `<p class="stamp ok">${t.how}</p>` : t.status === 'failed' ? '<p class="stamp no">Missed</p>' :
    untaken(S, t) && DAYS[S.day].assign ? (t.claim ? claim(t) : t.item ? `<dl><dt>Pickup</dt><dd>${fmt(t.pickup)} today</dd></dl>` : '') + `<p class="acts">${btn('take', t.id, 'Assign to me', 'go')}</p>` :
    t.kind === 'route' ? '<p class="from">There is nothing to fix on their computer. Another team has to do this.</p>' :
    t.kind === 'lock' ? `<p class="from">${t.approved || t.refused ? 'Bridget answered. Her email says yes or no.' : t.asked ? 'Bridget has your email. Waiting for her answer.' : 'Coworkers need Bridget to approve an unlock.'}</p><p class="acts">${t.asked ? '' : btn('ask', t.id, 'Send email', 'go')}${btn('reset', t.id, 'Reset password')}${t.approved || t.refused ? btn('deny', t.id, 'Deny request') : ''}</p>` :
    t.item ? `<dl><dt>Needs</dt><dd>${ITEMS[t.item]}${t.cable ? ' and power cable' : ''}</dd><dt>Pickup</dt><dd>${fmt(t.pickup)} today</dd>${t.approval ? `<dt>Approved by</dt><dd>${t.approval}</dd>` : ''}</dl><p class="from">${t.visit === 'here' ? 'They are at your desk now.' : t.approval ? 'If this is approved, have it ready when they arrive.' : 'Get it from storage and hand it over when they arrive.'}</p>${t.approval ? `<p class="acts">${btn('deny', t.id, 'Deny request')}</p>` : ''}` :
    t.claim ? claim(t) + `<p class="acts">${btn('dir', '', 'Open directory')}${btn('reset', t.id, 'Reset password', 'go')}${btn('deny', t.id, 'Deny request')}</p>` :
    `<p class="acts">${btn('remote', t.id, 'Remote in', 'go')}${btn('close', t.id, 'Close ticket')}</p>`);
  if (t && !S.dir && t.status === 'open' && !t.fixed && DAYS[S.day].groups) d += `<p class="acts teams"><span>Not ours? Send to:</span>${Object.entries(TEAMS).map(([k, n]) => btn('route', `${t.id}-${k}`, n)).join('')}</p>`;
  return win('Ticket queue', `<div class="queue">${rows || ''}</div><article>${d}</article>`, 'split');
}

const claim = t => `<dl><dt>Name</dt><dd>${t.claim.name}</dd><dt>Dept</dt><dd>${t.claim.dept}</dd><dt>Badge</dt><dd>${t.claim.badge}</dd>${t.claim.manager ? `<dt>Manager</dt><dd>${t.claim.manager}</dd>` : ''}</dl>`;
const directory = t => `<p class="cmp">Request: <b>${t.claim.name}</b>, ${t.claim.dept}, badge <b>${t.claim.badge}</b>${t.claim.manager ? `, manager ${t.claim.manager}` : ''}</p>
  <table class="${t.claim.manager ? 'four' : ''}"><thead><tr><th>In the office today<th>Department<th>Badge${t.claim.manager ? '<th>Manager' : ''}</thead>${[...S.staff].sort((a, b) => a.name.localeCompare(b.name)).map(u => `<tr><td>${u.name}<td>${u.dept}<td>${u.badge}${t.claim.manager ? `<td>${MANAGERS[u.dept]}` : ''}`).join('')}</table>
  <p class="acts">${btn('reset', t.id, 'Reset password', 'go')}${btn('deny', t.id, 'Deny request')}${btn('dir', '', 'Back')}</p>`;
const TOOLS = { virus: 'Run virus scan', browser: 'Update browser', cache: 'Clear cookies', printer: 'Print queue', sound: 'Restart PC' };
const RUN = { virus: 'Scanning', browser: 'Updating browser', cache: 'Clearing browser data', printer: 'Restarting printer', search: 'Searching for printers', print: 'Printing', empty: 'Emptying the trash', sound: 'Restarting', look: 'Searching for updates', install: 'Installing updates' };

// The Print window (wrong printer) and the printer settings (offline printer).
function printWindow(pc) {
  if (pc.print === 'wrong') return pc.sub === 'doc'
    ? `<div class="dlg doc"><h3>report.doc</h3><p>Quarterly report, final version, for real this time.</p><i></i><i></i><i></i>${btn('prn', 'open', 'Print', 'go')}</div>`
    : `<div class="dlg"><h3>Print</h3><p>Choose a printer:</p><div class="drop">${btn('prn', 'drop', `<span>${pc.pick}</span><span aria-hidden="true">&#9662;</span>`).replace('<button', `<button aria-expanded="${pc.drop}"`)}${pc.drop ? `<div>${pc.opts.map((o, i) => btn('prn', 'pick-' + i, o[0])).join('')}</div>` : ''}</div>${pc.msg ? `<p class="oops">${pc.msg}</p>` : ''}<p class="acts">${btn('prn', 'go', 'Print', 'go')}${btn('prn', 'back', 'Cancel')}</p></div>`;
  return `<div class="dlg set"><h3>${pc.sub === 'found' ? 'Devices found' : 'Printer settings'}</h3><div><div class="dev">${pc.sub === 'found' ? pc.opts.map((o, i) => btn('prn', 'found-' + i, o[0])).join('') : pc.added ? `<p><b>${PRINTER}</b><span>Offline</span></p>` : '<p>No printers added.</p>'}</div><div class="side">${pc.sub === 'found' ? btn('prn', 'back', 'Back') : btn('prn', 'trouble', 'Troubleshoot') + btn('prn', 'add', 'Add') + btn('prn', 'remove', 'Remove')}</div></div><p class="oops">${pc.msg || '&nbsp;'}</p></div>`;
}
// Windows opened from the icons on a full computer.
function diskWindow(pc) {
  const w = (title, body, acts = '') => `<div class="dlg list dw"><header><h3>${title}</h3>${btn('dsk', 'shut', '&times;').replace('<button', '<button aria-label="Close window"')}</header>${body}${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
  if (pc.win === 'check') return pc.files.length ? w('Largest files', pc.files.map((f, i) => `<p><span>${f.name}</span>${btn('file', i, 'Delete')}</p>`).join('')) : w('Check drive', '<p>No large files found. Whatever is using the space, it is small, or it is hiding.</p>');
  if (pc.win === 'folder') return w('Drives', pc.drives.map((d, i) => btn('dsk', 'drive-' + i, `<b>${d.name}</b><span class="use${d.full ? ' full' : ''}"><i style="width:${d.used}%"></i></span><span>${d.used}% full</span>`, 'drv')).join(''));
  if (pc.win === 'temp') return w(`${pc.drives.find(d => d.full).name} Temp`, pc.temps.length ? `<div class="sel">${pc.temps.map((f, i) => btn('dsk', 'sel-' + i, f, pc.sel.includes(f) ? 'on' : '').replace('<button', `<button aria-pressed="${pc.sel.includes(f)}"`)).join('')}</div>` : '<p>This folder is empty. The files are in the trash, still taking up space.</p>', pc.temps.length ? btn('dsk', 'all', 'Select all') + btn('dsk', 'delete', 'Delete', 'go') : btn('dsk', 'trash', 'Open trash', 'go'));
  return w('Trash', pc.trash.length ? `<div class="sel off">${pc.trash.map(f => `<span>${f}</span>`).join('')}</div>` : '<p>The trash is empty. Somebody here is organized.</p>', pc.trash.length ? btn('dsk', 'empty', 'Empty trash', 'go') : '');
}
// Windows for missing updates and a stuck browser.
function fixWindow(pc) {
  const w = (title, body) => `<div class="dlg list dw"><header><h3>${title}</h3>${btn('ico', 'shut', '&times;').replace('<button', '<button aria-label="Close window"')}</header>${body}</div>`, u = pc.updates;
  if (pc.win === 'tasks') return w('Task checker', pc.procs.map((p, i) => `<p><span>${p[0]}</span>${btn('ico', 'end-' + i, 'End')}</p>`).join('') + `<p class="oops">${pc.msg || '&nbsp;'}</p>`);
  return w('Updates', u.at === 'start' ? `<p>Last checked: never.</p><div class="acts">${btn('ico', 'look', 'Search for updates', 'go')}</div>` : u.at === 'found' ? `<p>${u.n} updates found. The oldest one says hello.</p><div class="acts">${btn('ico', 'install', 'Install updates', 'go')}</div>` : `<p>Installed ${u.n} updates. They start working after a reboot.</p><div class="acts">${btn('ico', 'reboot', 'Reboot', 'go')}</div>`);
}
function remote() {
  if (S.down) return win('Remote access', '<div class="empty"><h2>Updating remote access</h2><p>Back at 11:45. Do not touch anything. You are welcome. Sherman</p><p>Passwords and hardware still work.</p></div>');
  const t = S.session && ticket(S, S.session);
  if (!t || t.status !== 'open') return win('Remote access', '<div class="empty"><h2>Not connected</h2><p>Open a ticket and choose Remote in.</p></div>');
  const pc = t.pc, run = pc.phase === 'run';
  const icons = [...(pc.need.disk ? [['dsk', 'check', 'drive', 'Check drive'], ['dsk', 'folder', 'folder', 'Folder'], ['dsk', 'trash', 'trash', 'Trash']] : []), ...(pc.need.updates ? [['ico', 'updates', 'update', 'Updates']] : []), ...(pc.need.stuck ? [['ico', 'tasks', 'tasks', 'Task checker'], ['ico', 'browser', 'browser', 'Browser']] : [])], many = icons.length;
  let mid = '';
  if (run) mid = `<div class="dlg"><h3>${RUN[pc.tool]}</h3><p id="file">&nbsp;</p><div class="bar"><i id="bar" style="width:${pc.p * 100}%"></i></div></div>`;
  else if (pc.phase === 'offer') mid = `<div class="dlg"><h3>Browser update</h3><p>A new version may be available.</p><label><input type="checkbox" id="bonus" data-act="bonus"${pc.bonus ? ' checked' : ''}> Also install the Weather Pal toolbar and its partners</label><p class="acts">${btn('update', '', 'Update', 'go')}${btn('cancel', '', 'Cancel')}</p></div>`;
  else if (pc.phase === 'browse') mid = `<div class="dlg data"><h3>Clear browser data</h3><p class="span">${Object.entries({ hour: 'Last hour', day: 'Last 24 hours', all: 'All time' }).map(([k, n]) => btn('span', k, n, pc.span === k ? 'on' : '').replace('<button', `<button aria-pressed="${pc.span === k}"`)).join('')}</p>${Object.entries({ history: 'History', cookies: 'Cookies and cache', passwords: 'Saved passwords' }).map(([k, n]) => `<label><input type="checkbox" data-act="wipe" data-arg="${k}"${pc.wipe[k] ? ' checked' : ''}> ${n}</label>`).join('')}<p class="acts">${btn('clear', '', 'Clear data', 'go')}${btn('cancel', '', 'Cancel')}</p></div>`;
  else if (pc.phase === 'cleared') mid = `<div class="dlg"><h3>Data cleared</h3><p>The old page is still open. It does not know yet.</p>${btn('reload', '', 'Reload page', 'go')}</div>`;
  else if (pc.phase === 'threats') mid = `<div class="dlg"><h3>${pc.threats.length} threat${pc.threats.length > 1 ? 's' : ''} found</h3>${pc.threats.map(f => `<p class="threat"><code>${f}</code>${btn('quarantine', f, 'Quarantine')}</p>`).join('')}</div>`;
  else if (pc.phase === 'nothing') mid = `<div class="dlg"><h3>${pc.msg}</h3><p>Whatever is wrong, it is not that.</p>${btn('cancel', '', 'OK')}</div>`;
  else if (pc.phase === 'queue') mid = `<div class="dlg list"><h3>Print queue</h3>${pc.jobs.map((j, i) => `<p><span>${j.name}<small>${j.stuck ? j.why ?? 'Jammed' : 'Waiting'}</small></span>${btn('job', i, 'Cancel')}</p>`).join('')}<div class="acts">${btn('update', '', 'Restart printer', 'go')}${btn('cancel', '', 'Back')}</div></div>`;
  else if (t.fixed) mid = `<div class="dlg good"><h3>All fixed</h3><p>${t.user.name} is typing "thank".</p><p class="back" data-sla="${t.id}">${back(t)}</p>${btn('close', t.id, 'Close ticket (space)', 'go')}</div>`;
  else if (pc.win === 'updates' && pc.need.updates || pc.win === 'tasks' && pc.need.stuck) mid = fixWindow(pc);
  else if (pc.need.disk && pc.win) mid = diskWindow(pc);
  else if (pc.need.printer && pc.front === 'printer' && pc.print !== 'queue') mid = printWindow(pc);
  else if (pc.need.virus && (pc.look || 'files') === 'files') mid = `<div class="files${many ? ' beside' : ''}">` + ['payment_required', 'payment_required (2)', 'novel.locked', 'READ_ME_OR_ELSE'].map(f => `<span>${f}</span>`).join('') + '</div>';
  else if (pc.need.browser) mid = '<div class="dlg old"><h3>This browser is not supported</h3><p>You are 11 versions behind. The page is trying its best.</p></div>';
  else if (pc.need.cache) mid = '<div class="dlg old"><h3>Welcome back, undefined</h3><p>This page was saved on a different day, for a different person. It is happy with how it looks.</p></div>';
  else if (pc.need.printer && (pc.print || 'queue') !== 'queue') mid = printWindow(pc);
  else if (pc.need.printer) mid = `<div class="dlg"><h3>Printer: busy</h3><p>${pc.jobs.length} jobs in the queue. The printer is humming.</p></div>`;
  else if (pc.need.disk) mid = '<div class="dlg"><h3>Disk full</h3><p>0 bytes free. Your report was not saved. Neither was the other one.</p></div>';
  else if (pc.need.sound) mid = '<div class="dlg"><h3>No sound</h3><p>The volume is at 100. The speakers are on. It is choosing not to.</p></div>';
  else if (pc.need.updates) mid = '<div class="dlg"><h3>Updates are missing</h3><p>Remind me: later, much later, or never. Somebody has pressed "later" 611 times.</p></div>';
  else if (pc.need.stuck) mid = `<div class="dlg"><h3>${pc.killed ? 'The browser is closed' : 'The browser will not open'}</h3><p>${pc.killed ? 'It is ready to be opened again.' : 'They have clicked it 30 times. It is running somewhere, and it is not answering.'}</p></div>`;
  // Some problems put icons on the desktop.
  if (many) mid = `<div class="desk3${many > 3 ? ' small' : ''}">${icons.map(([a, k, img, n]) => btn(a, k, `<img src="art/pc-${img}.png" alt=""><span>${n}</span>`, pc.win === k ? 'on' : '', run)).join('')}</div>` + mid;
  // The command prompt and the flashing box stay up behind everything else until the virus is gone.
  if (pc.need.virus && pc.look === 'hacker') mid = `<div class="cmd${many ? ' beside' : ''}" aria-label="Command prompt, typing by itself"><header>Command Prompt</header><pre id="hack" aria-hidden="true"></pre></div>` + mid;
  if (pc.need.virus && pc.look === 'call') mid = `<div class="call" id="call"><b>${pc.ransom[0]}</b><span>${pc.ransom[1]}</span><strong>${pc.ransom[2]}</strong></div>` + mid;
  const pops = pc.popups.map(p => `<div class="pop h${p.hue}${p.left ? ' l' : ''}" style="left:${p.x}%;top:${p.y}%"><header>${btn('pop', p.id, '&times;', 'x').replace('<button', '<button aria-label="Close pop-up"')}</header><b>${p.ad}</b>${btn('bait', '', 'Claim now')}</div>`).join('');
  return win(`Connected to ${t.user.name}`, `<div class="tools"><p><b>${t.title}</b></p>${DAYS[S.day].tools.filter(k => TOOLS[k]).map(k => btn('tool', k, TOOLS[k], '', run)).join('')}${DAYS[S.day].tools.includes('sound') ? '' : '<p class="from">Pop-ups: close all, turn on blocker.</p>'}${btn('open', t.id, '<u>B</u>ack to ticket')}</div><div class="pc">${mid}<div class="blocker">Pop-up blocker: <b>${pc.need.blocker ? 'off' : 'on'}</b>${pc.need.blocker ? btn('blocker', '', 'Turn on') : ''}</div>${pops}</div>`, 'split rem' + (t.slow && !t.fixed ? ' slow' : ''));
}
function ending() {
  const e = S.end, ok = e.result === 'pass', q = DAYS[S.day].quota, last = S.day === DAYS.length - 1, friday = S.day % 5 === 4, monday = S.day - S.day % 5, r = REVIEWS[S.day];
  const m = ok ? { from: 'Bridget Fiddle, Director of IT', face: 'bridget', subject: r.subject, body: [r.body, S.strikes ? `We need to talk about those write-ups. Not now, I've got a meeting. I'll ambush you.` : S.log.length ? `Your write-ups went missing. Weird, right? You're welcome.` : 'No write-ups! I had nothing to put in that box, so I drew a cat.'] }
    : { from: 'Brooke, Human Resources', face: 'brooke', subject: 'Your exit interview', body: [e.why, `Hi. Please, sit down. We're letting you go. You can keep the pen, the mug, and the plant that died on your desk. The job reopens Monday, and I hope you apply. Nobody will remember this, and I mean that kindly.`] };
  const sum = k => S.week.reduce((n, d) => n + d[k], 0);
  return letter(m, `<dl><dt>${DAYS[S.day].pile ? 'Tasks done' : 'Tickets closed'}</dt><dd>${S.done} of ${q}${DAYS[S.day].pile ? `, with ${S.imaged} computers` : ''}</dd><dt>Write-ups</dt><dd>${S.strikes} of ${CFG.strikes} on your record</dd>${ok && friday && S.week.length === 5 ? `<dt>Whole week</dt><dd>${sum('done')} ${DAYS[S.day].pile ? 'tasks' : 'tickets'}, ${sum('strikes')} write-ups</dd>` : `<dt>Clocked out</dt><dd>${fmt(e.clock)}</dd>`}</dl>${S.log.length ? `<ul>${S.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${ok && unforwarded(S).length ? `<p class="from">Emails you never forwarded: <b>${unforwarded(S).length}</b>. They come back tomorrow as urgent tickets.</p>` : ''}${ok && last ? `<p class="from">Week ${DAYS.length / 5 + 1} is still being built.</p>` : ''}${ok && !last ? btn('next', S.day + 1, friday ? `Start week ${(S.day + 1) / 5 + 1}` : `Go to day ${S.day + 2}`, 'big') : btn('next', monday, ok ? 'Play the week again' : 'Restart the week', 'big')}`);
}

/* ---------- the room ---------- */
function render() {
  S.dirty = false;
  const f = document.activeElement?.dataset ?? {}, key = f.act && [f.act, f.arg];
  const sc = document.querySelector('#screen .queue')?.scrollTop;
  $('stage').classList.toggle('blink', S.flicker > 0);
  $('screen').innerHTML = monitor();
  const sc2 = document.querySelector('#screen .queue'); if (sc2 && sc && S.phase === 'day') sc2.scrollTop = sc;
  const ms = document.querySelector('.msgs'); if (ms) ms.scrollTop = ms.scrollHeight;
  const v = visitor(S), t = v && ticket(S, v.id);
  $('visitor').hidden = !v;
  if (v) {
    const man = t.user.art % 2; $('visitor').className = (v.gone > 0 ? 'bye' : '') + (man ? '' : ' woman');
    const mood = t.visit === 'served' ? 'happy' : v.mad || v.ahem || v.gone > 0 ? 'annoyed' : 'neutral', mouth = `art/mouth-${man ? '' : 'woman-'}${mood}.png`;
    if ($('vmouth').getAttribute('src') !== mouth) $('vmouth').src = mouth;
    const src = `art/${staffPic(t.user)}.png`; if ($('vimg').getAttribute('src') !== src) $('vimg').src = src;
    $('vimg').alt = t.user.name; $('bubble').textContent = v.say || `Hi, ${t.user.name.split(' ')[0]} from ${t.user.dept}. I'm here for my ${ITEMS[t.item].toLowerCase()}${t.cable ? ' and power cable' : ''}.`;
  }
  $('hands').classList.toggle('busy', !!S.held || S.power);
  const big = S.heldPc ? 'computer' : S.held, pair = S.power && big;
  $('held').hidden = !big && !S.power; $('hname').textContent = S.heldPc ? `Old computer ${S.heldPc.tag}` : '';
  for (const h of document.querySelectorAll('.held')) { const k = h.id.slice(2); h.hidden = !(k === big || k === 'power' && S.power); h.classList.toggle('computer', k === 'computer' && !!pair); h.classList.toggle('pcpower', k === 'power' && pair === 'computer'); h.classList.toggle('monpower', k === 'power' && !!pair && pair !== 'computer'); }
  storage();
  $('notes').innerHTML = S.notes.map(n => `<p class="${n.kind}">${n.face ? `<img src="art/face-${n.face}.png" alt="">` : ''}<span>${esc(n.text)}</span></p>`).join('');
  $('pause').hidden = !S.paused;
  $('edges').hidden = S.phase !== 'day';
  $('today').textContent = `Today: ${DAYS[S.day].quota} ${DAYS[S.day].pile ? 'tasks' : 'tickets'}`; $('rules').textContent = DAYS[S.day].rules;
  $('found').hidden = !FOUND[S.day] || S.phase === 'title'; $('found').textContent = FOUND[S.day] ?? '';
  const nag = open(S).some(t => t.fixed ? t.nagged && !t.reported : untaken(S, t) && t.warned && !t.late);
  $('goU').hidden = S.view === 'office'; $('goU').classList.toggle('high', S.view === 'storage'); $('goL').hidden = S.view === 'storage'; $('goR').hidden = S.view === 'desk';
  $('goR').firstElementChild.textContent = S.view === 'office' ? '\u25BC' : '\u25B6'; $('goR').lastElementChild.textContent = nag ? 'Desk: hurry' : 'Desk'; $('goL').lastElementChild.textContent = benchWaiting(S) ? 'Storage: ready' : 'Storage';
  for (const [id, [x, y]] of Object.entries(PLACE[S.view])) {
    const el = $('v-' + id);   // only the view you leave and the one you reach slide
    if (was !== S.view) { el.style.transition = id === was || id === S.view ? '' : 'none'; el.style.zIndex = id === was || id === S.view ? '' : -1; }
    el.style.transform = `translate(${x * 100}%,${y * 100}%)`; el.inert = id !== S.view;
  }
  was = S.view;
  if (key && !document.activeElement?.dataset?.act) [...document.querySelectorAll('[data-act]')].find(b => b.dataset.act === key[0] && (b.dataset.arg ?? '') === (key[1] ?? ''))?.focus({ preventScroll: true });
}
const SINK = { headset: [0, 13, 27], mouse: [0, 7, 14], power: [0, 9, 18] };   // how far a box's contents sink at 9, 6 and 3 left
function storage() {
  const on = !!DAYS[S.day].pile, live = S.phase === 'day';
  // A taken piece turns invisible; while you hold it, its place still takes it back.
  const piece = (el, there, k) => { el.classList.toggle('gone', !there); el.disabled = !live || !there && S.held !== k; };
  for (const k of ['monitor', 'keyboard']) { const left = onShelf(S, k); for (const c of SHELF[k]) { const el = $(k[0] + '-' + c); piece(el, left.includes(c), k); el.classList.toggle('top', c === left.at(-1)); } }
  for (const k in SINK) { const n = onShelf(S, k), i = $('in-' + k); i.hidden = !n; $('b-' + k).disabled = !live; if (n) i.style.transform = `translateY(${SINK[k][2 - Math.floor((n - 1) / 3)]}px)`; }
  const pcs = onShelf(S, 'computer'); [...'abcdefgh'].forEach((c, i) => { const el = $('p-' + c); piece(el, i < pcs, i === pcs ? 'computer' : 0); el.classList.toggle('top', i === pcs - 1); });
  $('b-keyboard').disabled = !live; $('imaging').hidden = $('oldbox').hidden = !on;
  S.bench.forEach((b, i) => { $('d-' + i).hidden = b.phase === 'empty'; $('t-' + i).hidden = b.phase !== 'done'; });
  if (!on) return;
  const old = Math.min(S.pile.length, 8); [...'abcdefgh'].forEach((c, i) => { $('o-' + c).hidden = i >= old; $('o-' + c).classList.toggle('top', i === old - 1); });
  $('pile').disabled = !live; $('left').textContent = S.pile.length ? `${S.pile.length} left` : 'All gone';
  S.bench.forEach((b, i) => {
    const sticker = b.pc ? `<p class="tag">${b.pc.tag} <mark>${b.pc.sticker}</mark></p>` : '', task = () => SCREENS[b.step].find(o => o[2])[2];
    const mini = b.phase === 'empty' ? `<button class="mini ${S.heldPc ? 'go' : ''}" data-act="place" data-arg="${i}">${S.heldPc ? 'Put it here' : `Station ${i + 1}<br>No computer`}</button>` :
      `<div class="mini ${b.phase === 'flash' ? 'red' : ''}">${b.phase === 'run' ? `<span>${task()}</span><div class="bar"><i id="bar${i}" style="width:${b.p * 100}%"></i></div>` : b.phase === 'flash' ? 'No device' : b.phase === 'done' ? 'Shut down' : b.pc.tag}</div>`;
    $('bench' + i).innerHTML = mini + (b.phase === 'empty' || b.phase === 'run' ? '' : `<div class="bench ${b.phase === 'flash' ? 'red' : ''}"><h3>Station ${i + 1}</h3>` + (
      b.phase === 'placed' ? `${sticker}<p class="two">${btn('f12', i, 'F12 for Options', 'go')}${DAYS[S.day].holds ? btn('aside', i, 'Set aside') : ''}</p>` :
      b.phase === 'flash' ? `<p class="nodev">${b.err}</p>` :
      b.phase === 'done' ? `<p>Shut down and ready to hand over. Slightly sad.</p>${btn('finishPc', i, 'Put on shelf', 'go')}` :
      `${sticker}${b.err ? `<p class="err">${b.err}</p>` : b.found && b.step === 1 ? `<p class="found">Found: ${b.found}</p>` : ''}<p class="three">${SCREENS[b.step].map(o => btn('step', `${i}-${o[0]}`, o[1])).join('')}</p>`) + '</div>');
  });
}
function turn(view) { S.paused || dispatch(S, 'view', view); }

/* ---------- sound: tiny synth beeps until there are real effects ---------- */
const TONES = { ticket: [[880, .08], [1175, .12]], good: [[523, .09], [659, .09], [784, .16]], strike: [[196, .18], [147, .3]], chat: [[1320, .05], [0, .03], [1760, .07]], mail: [[988, .06], [1319, .1]], sent: [[660, .05], [880, .05], [1175, .08]], warn: [[740, .07], [0, .06], [740, .07]], ready: [[988, .08], [784, .12]], click: [[620, .03]], pop: [[300, .05], [420, .05]], turn: [[180, .05]], steps: [[110, .06], [0, .18], [100, .06], [0, .18], [110, .06]], ahem: [[170, .12], [0, .05], [140, .2]] };
const CLIPS = { badge: { url: 'audio/badge.mp3' }, chair: { url: 'audio/chair.mp3' }, sit: { url: 'audio/sit.mp3' }, walk: { url: 'audio/walk.mp3' } };
function play(n) {
  if (CLIPS[n]) n = clip(n); if (muted || !audio || !n) return; let at = audio.currentTime;
  for (const [f, d] of TONES[n]) { if (f) { const o = audio.createOscillator(), g = audio.createGain(); o.type = f < 250 ? 'triangle' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(f < 250 ? .2 : .045, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + d); } at += d; }
}

// Theme song: loops on the start screen, carries through the first memo, and fades when the day starts. CFG.music is the volume, 0 to 1.
// Browsers refuse to play it before the first click or key press, so each of those tries again.
const song = { el: Object.assign(new Audio('audio/theme.mp3'), { loop: true }), want: true, ask: true, v: 0 };
function theme(dt = 0) {
  if (!S) return; song.want = S.phase === 'title' || song.want && S.phase === 'memo';
  if (song.want && !muted && !document.hidden) {
    song.el.volume = song.v = CFG.music;
    if (song.el.paused && song.ask) { song.ask = false; song.el.play().catch(() => {}); }
  } else if (!song.el.paused) {
    song.v = muted ? 0 : Math.max(0, song.v - dt * CFG.music / 1.5); song.el.volume = song.v;
    if (!song.v) { song.el.pause(); song.el.currentTime = 0; song.ask = true; }
  }
}
for (const t of ['click', 'keydown']) addEventListener(t, () => { song.ask = true; theme(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { song.el.pause(); song.ask = true; } if (S) firedSong(); });

// Sherman's theme when you are fired: a 3.875 second loop. It repeats from the middle of the file, so there is no gap at the seam.
const sad = { url: 'audio/fired.mp3', buf: null, src: null, gain: null, el: null };
const loadSound = x => fetch(x.url).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new OfflineAudioContext(2, 1, 48000).decodeAudioData(b)).then(b => { x.buf = b; }).catch(() => { x.el = new Audio(x.url); });
loadSound(sad).then(() => { if (sad.el) sad.el.loop = true; }); Object.values(CLIPS).forEach(loadSound);
// Ben's recordings, by name; the volume is the CFG value of the same name. Returns a stand-in if the file has not loaded.
function clip(n) {
  const c = CLIPS[n]; if (muted || !audio) return; c.played = (c.played || 0) + 1;
  if (c.el) { c.el.volume = CFG[n]; c.el.currentTime = 0; c.el.play().catch(() => {}); }
  else if (c.buf) { const g = audio.createGain(), o = Object.assign(audio.createBufferSource(), { buffer: c.buf }); g.gain.value = CFG[n]; o.connect(g).connect(audio.destination); o.start(); }
  else return 'turn';
}
function firedSong() {
  const on = S.phase === 'end' && S.end.result === 'fired' && !muted && !document.hidden;
  if (sad.el) { sad.el.volume = CFG.firedMusic; if (on && sad.el.paused) sad.el.play().catch(() => {}); else if (!on && !sad.el.paused) { sad.el.pause(); sad.el.currentTime = 0; } return; }
  if (on && !sad.src && sad.buf && audio) {
    audio.resume(); sad.gain = audio.createGain(); sad.gain.gain.value = CFG.firedMusic;
    sad.src = Object.assign(audio.createBufferSource(), { buffer: sad.buf, loop: true, loopStart: 4, loopEnd: 7.875 });
    sad.src.connect(sad.gain).connect(audio.destination); sad.src.start();
  } else if (!on && sad.src) { const t = audio.currentTime; sad.gain.gain.setValueAtTime(CFG.firedMusic, t); sad.gain.gain.linearRampToValueAtTime(0, t + .5); sad.src.stop(t + .5); sad.src = null; }
}

// Save as soon as a day ends, so closing the tab on the review screen loses nothing.
function watchEnd() {
  if (S.phase !== 'end' || S.end.saved) return; S.end.saved = true;
  const ok = S.end.result === 'pass' && S.day < DAYS.length - 1; store(ok ? S.day + 1 : S.day - S.day % 5, ok && S.day % 5 < 4 ? S.week : [], ok ? S : {});
}

/* ---------- input ---------- */
/* ---------- slow computers: a page cannot slow the real mouse, so hide it and draw one that trails behind ---------- */
const lag = { on: false, x: 0, y: 0, mx: -1, my: -1, moved: 0, at: 0, el: null, hov: null };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; lag.moved += Math.hypot(e.clientX - lag.mx, e.clientY - lag.my); lag.mx = e.clientX; lag.my = e.clientY; lag.at = performance.now(); });
// What the slow cursor is pointing at.
function under() {
  const root = document.documentElement; root.classList.remove('lag'); const el = document.elementFromPoint(lag.x, lag.y); root.classList.add('lag');
  return el?.closest('[data-act]') ?? el?.closest('label')?.querySelector('[data-act]');
}
function slowMouse(dt) {
  const box = S.phase === 'day' && !S.paused && S.view === 'desk' && !handsFull(S) && document.querySelector('.rem.slow .body')?.getBoundingClientRect();
  const on = !!box && lag.mx >= box.left && lag.mx < box.right && lag.my >= box.top && lag.my < box.bottom;
  if (on !== lag.on) {
    lag.on = on; document.documentElement.classList.toggle('lag', on); lag.hov?.classList.remove('hov'); lag.hov = null;
    lag.el ??= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cursor', innerHTML: '<svg width="24" height="30" viewBox="0 0 24 30"><path d="M2 2v22l5.5-5 4 9 4-2-4-8.500h8z" fill="#fff" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>' }));
    lag.el.hidden = !on; if (on) { lag.x = lag.mx; lag.y = lag.my; }
  }
  if (on) {   // 30% slower than the hand, then it drifts the rest of the way once the hand stops
    const dx = lag.mx - lag.x, dy = lag.my - lag.y, d = Math.hypot(dx, dy), step = Math.min(d, lag.moved * CFG.slowMouse + (performance.now() - lag.at > 90 ? 260 * dt : 0));
    if (d) { lag.x += dx / d * step; lag.y += dy / d * step; }
    lag.el.style.transform = `translate(${lag.x - 2}px,${lag.y - 2}px)`;
    const h = under(); if (h !== lag.hov) { lag.hov?.classList.remove('hov'); h?.classList.add('hov'); lag.hov = h; }
  }
  lag.moved = 0;
}
document.addEventListener('click', e => {
  const slow = lag.on && e.detail > 0 && e.pointerType !== 'touch'; if (slow) e.preventDefault();   // keyboard and touch are not slowed
  const b = slow ? under() : e.target.closest('[data-act]'); if (!b || b.disabled) return;
  try { audio ??= new AudioContext(); } catch {}
  const { act: a, arg } = b.dataset;
  if (a === 'next') { const d = +arg, week = d % 5 ? S.week : []; const record = S.end.result === 'pass' && d > S.day ? { strikes: S.strikes, extra: S.extra, later: S.later.filter(x => x.day >= d), spare: S.spare, stock: S.stock } : {}; S = newGame(undefined, d, week, record); S.phase = 'memo'; store(d, week, record); }
  else if (a === 'jump') { S = newGame(undefined, +arg); S.phase = 'memo'; }
  else if (a === 'turn') turn(arg);
  else if (a === 'mute') { muted = !muted; b.textContent = muted ? 'Sound off' : 'Sound on'; }
  else if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
  else dispatch(S, a, arg);
  if (S.dirty) { watchEnd(); render(); }
});
document.addEventListener('keydown', e => {
  // In the temp folder, Ctrl+A and Delete work like they would on a real computer.
  const temp = S.phase === 'day' && S.view === 'desk' && !S.paused && document.querySelector('.dw [data-arg=all]');
  if (temp && (e.key === 'Delete' || (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a')) { e.preventDefault(); const pc = ticket(S, S.session).pc; if (e.key === 'Delete') dispatch(S, 'dsk', 'delete'); else if (pc.sel.length < pc.temps.length) dispatch(S, 'dsk', 'all'); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  // The browser would let space press whichever button was clicked last, which could close or deny by accident. Enter still does.
  if (e.key === ' ' && S.phase === 'day' && e.target.type !== 'checkbox') e.preventDefault();
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  // Shortcuts for one button on the remote screen. Space never closes a ticket from the ticket window.
  const only = k === 'b' ? '.rem .tools [data-act=open]' : k === ' ' ? '.rem .dlg.good [data-act=close]' : '';
  if (only) { const b = S.phase === 'day' && S.view === 'desk' && !S.paused && document.querySelector(only); if (b) { dispatch(S, b.dataset.act, b.dataset.arg); } return; }
  if (k === 'a' || k === 'arrowleft') turn('storage'); else if (k === 'w' || k === 'arrowup') turn('office');
  else if (k === 's' || k === 'arrowdown' || k === 'd' || k === 'arrowright') turn('desk');
  else if (ICON_KEYS[k]) { if (S.view !== 'desk') return; dispatch(S, 'app', ICON_KEYS[k]); }   // only while sitting at the desk
  else if (k === 'p' || k === 'escape') dispatch(S, 'pause'); else return;
  if (S.phase === 'day') e.preventDefault();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && S?.phase === 'day' && !S.paused) dispatch(S, 'pause'); });
function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); $('stage').style.transform = `translate(${(innerWidth - 1920 * k) / 2}px,${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }
addEventListener('resize', fit);

// Line n of the hacker's screen: always the same for the same n, so redraws never make it jump.
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let hackT = 0;
function hackLine(n) {
  const r = k => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  if (n % 3 === 0) return HACKS[(n / 3 * 7) % HACKS.length];
  return n % 3 === 1 ? Array.from({ length: 4 + Math.floor(r(0) * 15) }, (_, k) => Math.floor(r(k + 1) * 256).toString(16).padStart(2, '0')).join(' ') : `0x${Math.floor(r(1) * 1e9).toString(16)}  ${'#'.repeat(1 + Math.floor(r(2) * 28))} ${Math.floor(r(3) * 100)}%`;
}
function infected(dt) {
  if (!S.paused) hackT += dt;
  const pre = $('hack'), call = $('call'); if (call) call.classList.toggle('on', !calm.matches && hackT % 1 < .5);
  if (pre) { const top = Math.floor(hackT * (calm.matches ? 1 : 12)); if (pre.dataset.top !== String(top)) { pre.dataset.top = top; pre.textContent = Array.from({ length: 22 }, (_, k) => hackLine(top + k)).join('\n') + '_'; } }
}

function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000 || 0); tick(S, dt); last = now;
  if (S.dirty) { watchEnd(); render(); }
  const c = $('clock'); if (c) { const x = fmt(S.clock); if (c.textContent !== x) c.textContent = x; }
  for (const e of document.querySelectorAll('[data-sla]')) { const x = sla(ticket(S, +e.dataset.sla)); if (e.textContent !== x) e.textContent = x; }
  const pc = S.session && ticket(S, S.session).pc, bar = $('bar');
  if (bar && pc) { bar.style.width = pc.p * 100 + '%'; $('file').textContent = pc.tool === 'virus' ? FILES[Math.floor(pc.p * 24) % FILES.length] : `${Math.round(pc.p * 100)}% of something`; }
  S.bench.forEach((b, i) => { const x = $('bar' + i); if (x && b.phase === 'run') x.style.width = b.p * 100 + '%'; });
  slowMouse(dt); infected(dt); theme(dt); firedSong();
  for (const n of S.sounds.splice(0)) play(n);
  requestAnimationFrame(frame);
}
// Load art that first appears mid-game, so nothing pops in late.
// The men on the staff list (art 1 and 3) have their own picture, art/man-<first name>.png, and a separate mouth for their mood. Women still use the stand-ins.
const staffPic = u => (u.art % 2 ? 'man-' : 'woman-') + u.name.split(' ')[0].toLowerCase();
function preload() { for (const n of [...['brett', 'toshi', 'kenny', 'darius', 'bridget', 'brooke', 'sherman'].map(f => 'face-' + f), ...['', 'woman-'].flatMap(w => ['neutral', 'annoyed', 'happy'].map(m => `mouth-${w}${m}`)), ...USERS.map(staffPic), 'pc-drive', 'pc-folder', 'pc-trash', 'pc-update', 'pc-tasks', 'pc-browser']) (preload.kept ??= []).push(Object.assign(new Image(), { src: `art/${n}.png` })); }
function boot(d) { S = d?.S?.v === 16 ? d.S : fresh(); if (d?.S && S.phase === 'day') S.paused = true; S.dirty = true; fit(); render(); preload(); window.__game = { lag, song, sad, clips: CLIPS, get audio() { return audio; }, get S() { return S; }, go: (d, seed) => { S = newGame(seed, d); }, tick: s => { for (let i = 0; i < s * 10; i++) tick(S, .1); } }; requestAnimationFrame(frame); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S: { ...S, sounds: [] } }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
