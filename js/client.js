/* AgentICare — εφαρμογή πελάτη (κινητό, εγκαθίσταται στην αρχική οθόνη) */
{
const { API, C, P, type, balance, today, fmtDate, eur, esc, toast } = AIC;
const S = () => AIC.S;
const root = document.getElementById('root');
let me = null, tab = 'home';
try { me = sessionStorage.getItem('aic-client') || localStorage.getItem('aic-client-remember'); } catch (e) { }
try { const h = location.hash.slice(1); if (['home', 'appts', 'prog', 'chat', 'me'].includes(h)) tab = h; } catch (e) { }

const css = `<style>
body{background:var(--bg)}
.app{max-width:480px;margin:auto;min-height:100vh;display:flex;flex-direction:column;background:var(--bg)}
.bar{background:var(--blue);color:#fff;padding:calc(14px + env(safe-area-inset-top)) 18px 18px;border-radius:0 0 24px 24px}
.bar .r{display:flex;align-items:center;gap:10px}.bar img{width:46px;height:46px}
.bar h1{font-size:24px;margin-top:12px}.bar p{margin:2px 0 0;color:#c3cbe6;font-size:14px}
.body{flex:1;padding:16px 16px 96px;display:grid;gap:12px;align-content:start}
.tabs{position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:min(480px,100%);display:grid;grid-template-columns:repeat(5,1fr);background:var(--paper);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom));z-index:5}
.tabs button{border:0;background:transparent;font-size:12px;flex-direction:column;gap:2px;min-height:54px;padding:0;font-weight:600;color:var(--mute)}
.tabs button[aria-current=true]{color:var(--coral)}.tabs svg{width:22px;height:22px}
.big{font-size:26px;font-weight:800;line-height:1.1}
.slots{display:flex;flex-wrap:wrap;gap:6px}
.quick{display:grid;grid-template-columns:1fr 1fr;gap:10px}.quick svg{width:26px;height:26px}.quick button{min-height:64px;flex-direction:column;gap:2px}
.dot{display:inline-block;width:8px;height:8px;border-radius:9px;background:var(--coral);margin-left:4px;vertical-align:middle}
.prog{height:10px;border-radius:9px;background:var(--line);overflow:hidden}.prog i{display:block;height:100%;background:var(--coral)}
</style>`;
const IC = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  appts: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  prog: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

function login() {
  return css + `<div class="app"><div class="bar"><div class="r"><img src="logo.svg" alt="AIC"><b style="font-size:20px">Agent<span style="color:var(--sky)">I</span>Care</b></div><h1>Η εφαρμογή σας για τη θεραπεία</h1><p><span style="background:#e8604c;color:#fff;border-radius:6px;padding:0 6px">Επίδειξη</span></p><p>${esc(S().office.name)}</p></div>
  <div class="body"><form class="card" id="lf"><h2 class="sec">Είσοδος</h2><p class="mute" style="margin:0">Βάλτε τον εξαψήφιο κωδικό που σας έστειλε το γραφείο σας με SMS ή email.</p>
  <label class="f" for="code">Κωδικός</label><input id="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code" style="font-size:24px;letter-spacing:6px;text-align:center">
  <label class="chk small" style="margin-top:8px"><input type="checkbox" id="rem">Να με θυμάται αυτή η συσκευή</label>
  <button class="p" style="width:100%;margin-top:8px">Είσοδος</button></form>
  <div class="card small mute">Δοκιμαστικοί κωδικοί: ${S().clients.slice(0, 3).map(c => `<code>${esc(c.code)}</code> ${esc(c.name.split(' ')[0])}`).join(' · ')}</div>
  <div class="card"><b>Νέος πελάτης;</b><p class="small mute" style="margin:4px 0 10px">Στείλτε αίτημα ραντεβού και η εφαρμογή σας δημιουργείται αμέσως.</p><a class="btn p" href="book.html">Αίτημα ραντεβού</a></div></div></div>`;
}

const nextAppts = c => S().appts.filter(a => a.clientId === c.id && a.status === 'booked' && a.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const newMsgs = c => S().messages.filter(m => m.clientId === c.id && m.from !== 'client' && m.date === today()).length;

function vHome(c) {
  let welcome = false; try { welcome = sessionStorage.getItem('aic-welcome') === '1'; } catch (e) { }
  const pend = S().apptReq.some(r => r.clientId === c.id && r.status === 'new');
  const nx = nextAppts(c)[0], done = API.doneToday(c.id).filter(id => c.exercises.some(e => e.id === id)), ex = c.exercises, alert = S().alerts.some(a => a.clientId === c.id && a.status === 'open');
  return `${welcome ? `<div class="card" style="border:2px solid var(--coral)"><h2 class="sec">Καλώς ήρθατε στην εφαρμογή σας</h2><p style="margin:0">Το αίτημα ραντεβού στάλθηκε στο ${esc(S().office.name)}. Το γραφείο θα σας ορίσει ημέρα, ώρα και θεραπευτή και θα σας ενημερώσει εδώ.</p><p style="margin:12px 0 4px">Ο κωδικός σας για να μπαίνετε από οποιαδήποτε συσκευή:</p><div class="big" style="letter-spacing:6px">${esc(c.code)}</div><p class="small mute">Τον στείλαμε και με SMS. Βάλτε την εφαρμογή στην αρχική οθόνη από την καρτέλα «Εγώ».</p><button class="s" data-okwelcome="1">Εντάξει</button></div>` : ''}${pend && !nx ? `<div class="card"><span class="tag w">Αίτημα ραντεβού σε επεξεργασία</span><p class="small mute" style="margin:8px 0 0">Θα λάβετε μήνυμα μόλις οριστεί.</p></div>` : ''}${alert ? `<div class="help"><b>Δεν είστε μόνος/η.</b> Ο θεραπευτής σας ενημερώθηκε. Αν κινδυνεύετε τώρα: <b>1018</b>, <b>166</b> ή <b>112</b>.</div>` : ''}
  <div class="card"><span class="small mute">Επόμενο ραντεβού</span>${nx ? `<div class="big" style="margin-top:4px">${fmtDate(nx.date)} · ${nx.time}</div><p class="mute" style="margin:4px 0 0">${esc(P(nx.proId)?.name)} · ${esc(nx.room)}</p>` : `<div class="big" style="margin-top:4px">${pend ? 'Σε αναμονή' : 'Κανένα'}</div>${pend ? '' : '<button class="p s" style="margin-top:10px" data-go="appts">Ζητήστε ραντεβού</button>'}`}</div>
  <div class="card"><div class="row" style="border:0;padding:0"><span class="small mute">Ασκήσεις σήμερα</span><b>${done.length}/${ex.length}</b></div><div class="prog" style="margin-top:8px"><i style="width:${ex.length ? done.length / ex.length * 100 : 0}%"></i></div></div>
  <div class="quick"><button data-go="appts">${icon('appts')}Ραντεβού</button><button data-go="prog">${icon('prog')}Πλάνο & ασκήσεις</button><button data-go="chat">${icon('chat')}Chat${newMsgs(c) ? '<span class="dot"></span>' : ''}</button><button data-go="me">${icon('me')}Υπόλοιπο ${eur(balance(c.id))}</button></div>`;
}
function vAppts(c) {
  const nx = nextAppts(c), reqs = S().apptReq.filter(r => r.clientId === c.id).slice(0, 4);
  const past = S().appts.filter(a => a.clientId === c.id && a.status !== 'booked').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return `<div class="card"><h2 class="sec">Τα ραντεβού μου</h2>${nx.map(a => `<div class="row"><span><b>${fmtDate(a.date)} ${a.time}</b><div class="small mute">${esc(P(a.proId)?.name)} · ${esc(a.room)}</div></span><button class="s" data-cancel="${a.id}">Ακύρωση</button></div>`).join('') || '<p class="empty">Δεν έχετε ραντεβού.</p>'}</div>
  <form class="card" id="rqf"><h2 class="sec">Αίτημα ραντεβού</h2><p class="small mute" style="margin:0">Προτείνετε ημέρα και ώρα. Το γραφείο ορίζει θεραπευτή, επιβεβαιώνει ή σας προτείνει άλλη ώρα, και σας ενημερώνει εδώ και στο chat.</p>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><div><label class="f" for="rqd">Προτεινόμενη ημέρα</label><input id="rqd" type="date" min="${AIC.today()}"></div><div><label class="f" for="rqt">Προτεινόμενη ώρα</label><select id="rqt"><option value="">Οποιαδήποτε</option>${AIC.HOURS.map(h => `<option>${h}</option>`).join('')}</select></div></div>
  <label class="f" for="rqn">Σχόλιο για το γραφείο (προαιρετικό)</label><textarea id="rqn" rows="3" placeholder="π.χ. προτιμούμε απογεύματα μετά τις 17:00"></textarea>
  <button class="p" style="width:100%;margin-top:10px">Αποστολή αιτήματος</button>
  ${reqs.map(r => `<div class="row"><span class="small">${r.prop ? 'Πρόταση: ' + fmtDate(r.prop.date) + (r.prop.time ? ' ' + r.prop.time : '') : fmtDate(r.date) + ' ' + r.time}${r.note ? ' · ' + esc(r.note.slice(0, 40)) : ''}</span><span class="tag ${r.status === 'new' ? 'w' : 'o'}">${r.status === 'new' ? 'Σε επεξεργασία' : 'Ορίστηκε'}</span></div>`).join('')}</form>
  ${past.length ? `<div class="card"><h2 class="sec">Ιστορικό</h2>${past.map(a => `<div class="row"><span>${fmtDate(a.date)} ${a.time}</span><span class="tag ${a.status === 'done' ? 'o' : 'w'}">${a.status === 'done' ? 'Έγινε' : a.status === 'cancelled' ? 'Ακυρώθηκε' : 'Δεν ήρθατε'}</span></div>`).join('')}</div>` : ''}`;
}
function vProg(c) {
  const done = API.doneToday(c.id), ck = c.checkin, dia = S().diary.filter(d => d.clientId === c.id).slice(0, 6), mid = Math.ceil(ck.max / 2);
  const pl = c.plan, act = pl.goals.filter(g => g.status !== 'paused');
  return `${pl.long || act.length ? `<div class="card"><h2 class="sec">Το πλάνο μου</h2>${pl.long ? `<p style="margin:0 0 10px">${esc(pl.long)}</p>` : ''}
  ${act.map(g => `<div style="margin:10px 0"><div class="row" style="border:0;padding:0 0 4px"><span>${esc(g.text)}</span><b class="small">${g.status === 'achieved' ? '✓ Επιτεύχθηκε' : g.progress + '%'}</b></div><div class="prog"><i style="width:${g.progress}%;${g.status === 'achieved' ? 'background:var(--ok)' : ''}"></i></div></div>`).join('')}
  <p class="small mute" style="margin:10px 0 0">${pl.freq} συνεδρία${pl.freq > 1 ? 'ες' : ''} την εβδομάδα${pl.review ? ' · επόμενη επαναξιολόγηση ' + fmtDate(pl.review) : ''}</p></div>` : ''}
  <div class="card"><h2 class="sec">Ασκήσεις για το σπίτι</h2>${c.exercises.map(e => `<label class="chk" style="align-items:flex-start"><input type="checkbox" data-ex="${e.id}" ${done.includes(e.id) ? 'checked' : ''}><span>${esc(e.text)}${e.note ? `<span class="small mute" style="display:block">${esc(e.note)}</span>` : ''}</span></label>`).join('') || '<p class="empty">Ο θεραπευτής σας δεν έχει ορίσει ακόμη ασκήσεις.</p>'}<p class="small mute">Τις ορίζει ο θεραπευτής σας και βλέπει τι ολοκληρώνετε.</p></div>
  ${ck.on ? `<form class="card" id="df"><h2 class="sec">${esc(ck.q)}</h2><label class="f" for="mood">Από 1 έως ${ck.max}: <b id="mv">${mid}</b></label><input id="mood" type="range" min="1" max="${ck.max}" value="${mid}" style="padding:0">
  ${ck.comment ? '<label class="f" for="dtext">Λίγα λόγια (προαιρετικό)</label><textarea id="dtext" rows="3"></textarea>' : ''}<button class="p" style="width:100%;margin-top:10px">Αποστολή στον θεραπευτή μου</button>
  ${dia.map(d => `<div class="row"><span class="small">${fmtDate(d.date)} ${d.time}</span><b>${d.mood}/${d.max || 10}</b></div>`).join('')}</form>` : ''}`;
}
function vChat(c) {
  const msgs = S().messages.filter(m => m.clientId === c.id);
  return `<div class="card"><h2 class="sec">Chat με το γραφείο</h2><div id="thread" style="max-height:55vh;overflow:auto">${AIC.bubbles(msgs, ['client'], { client: 'Εγώ', office: 'Γραφείο', agent: 'AI Agent', pro: 'Θεραπευτής' }) || '<p class="empty">Γράψτε μας για ραντεβού, ωράριο ή οτιδήποτε άλλο.</p>'}</div>
  <form id="mf" style="display:flex;gap:8px;margin-top:10px"><label for="mt" style="position:absolute;left:-9999px">Μήνυμα</label><input id="mt" required placeholder="Γράψτε μήνυμα" autocomplete="off"><button class="p">Αποστολή</button></form><p class="small mute">Απαντά το γραφείο, ο θεραπευτής ή το AI Agent για απλά θέματα. Για επείγοντα: 166 ή 112.</p></div>`;
}
function vMe(c) {
  const pays = S().payments.filter(p => p.clientId === c.id).slice().reverse();
  return `<div class="card"><h2 class="sec">${esc(c.name)}</h2><div class="row"><span class="mute">Τηλέφωνο</span><span>${esc(c.tel || '—')}</span></div><div class="row"><span class="mute">Email</span><span>${esc(c.email || '—')}</span></div><div class="row"><span class="mute">Θεραπευτής</span><span>${c.isNew ? 'Ορίζεται σύντομα' : esc(P(c.proId)?.name)}</span></div><div class="row"><span class="mute">Στόχος</span><span style="text-align:right;max-width:60%">${esc(c.goal)}</span></div></div>
  <div class="card"><div class="row" style="border:0;padding:0"><h2 class="sec" style="margin:0">Υπόλοιπο</h2><b class="big">${eur(balance(c.id))}</b></div><p class="small mute">Συνεδρία ${eur(type().price)} · πληρωμή στο γραφείο με κάρτα ή μετρητά.</p>${pays.map(p => `<div class="row"><span class="small">${fmtDate(p.date)} · ${esc(p.how)}</span><b>${eur(p.amount)}</b></div>`).join('')}</div>
  <div class="card"><h2 class="sec">Βάλτε την εφαρμογή στην αρχική οθόνη</h2><p class="small" style="margin:0">iPhone: Κοινοποίηση → «Προσθήκη στην οθόνη Αφετηρίας». Android: μενού ⋮ → «Προσθήκη στην αρχική οθόνη».</p></div>
  <button id="out">Αποσύνδεση</button>`;
}

function render() {
  const c = me && C(me);
  if (!c) { root.innerHTML = login(); return; }
  const tabs = [['home', 'Αρχική'], ['appts', 'Ραντεβού'], ['prog', 'Πρόοδος'], ['chat', 'Chat'], ['me', 'Εγώ']];
  const v = { home: vHome, appts: vAppts, prog: vProg, chat: vChat, me: vMe }[tab](c);
  root.innerHTML = css + `<div class="app"><div class="bar"><div class="r"><img src="logo.svg" alt="AIC"><b style="font-size:18px">Agent<span style="color:var(--sky)">I</span>Care</b></div><h1>Καλησπέρα σας</h1><p>${esc(c.name)} · ${c.isNew ? 'ο θεραπευτής ορίζεται σύντομα' : esc(P(c.proId)?.name)}</p><p>${esc(S().office.name)}</p></div>
  <main class="body">${v}</main>
  <nav class="tabs" aria-label="Ενότητες">${tabs.map(([k, n]) => `<button data-tab="${k}" aria-current="${tab === k}">${icon(k)}${n}${k === 'chat' && tab !== 'chat' && newMsgs(c) ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav></div>`;
  const th = document.getElementById('thread'); if (th) th.scrollTop = th.scrollHeight;
}
function go(t) { tab = t; try { history.replaceState(null, '', '#' + t); } catch (e) { } render(); window.scrollTo(0, 0); }
AIC.subscribe(() => { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return; render(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.okwelcome) { try { sessionStorage.removeItem('aic-welcome'); } catch (er) { } render(); }
  else if (d.tab) go(d.tab);
  else if (d.go) go(d.go);
  else if (b.id === 'out') { me = null; try { sessionStorage.removeItem('aic-client'); localStorage.removeItem('aic-client-remember'); } catch (er) { } render(); }
  else if (d.book) { const [dt, tm] = d.book.split('|'); API.book(me, dt, tm, 'από την εφαρμογή πελάτη'); toast('Το ραντεβού κλείστηκε. Θα λάβετε υπενθύμιση.'); render(); }
  else if (d.cancel) { if (d.sure) { API.cancel(d.cancel, 'από τον πελάτη'); toast('Το ραντεβού ακυρώθηκε.'); render(); } else { d.sure = '1'; b.textContent = 'Σίγουρα;'; } }
});
document.addEventListener('change', e => { if (e.target.dataset.ex !== undefined) API.toggleDone(me, e.target.dataset.ex); });
document.addEventListener('input', e => { if (e.target.id === 'mood') document.getElementById('mv').textContent = e.target.value; });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'lf') { const v = document.getElementById('code').value.trim(); const c = S().clients.find(x => x.code === v); if (!c) { toast('Ο κωδικός δεν βρέθηκε. Ελέγξτε το SMS σας.'); return; } me = c.id; try { sessionStorage.setItem('aic-client', me); if (document.getElementById('rem').checked) localStorage.setItem('aic-client-remember', me); } catch (er) { } go('home'); }
  if (f.id === 'rqf') { API.requestAppt(me, document.getElementById('rqn').value.trim(), { date: document.getElementById('rqd').value, time: document.getElementById('rqt').value }); toast('Το αίτημα στάλθηκε στο γραφείο.'); render(); }
  if (f.id === 'df') { API.diary(me, +document.getElementById('mood').value, (document.getElementById('dtext')?.value || '').trim()); toast('Εστάλη στον θεραπευτή σας.'); render(); }
  if (f.id === 'mf') { API.message(me, 'client', document.getElementById('mt').value.trim()); render(); document.getElementById('mt')?.focus(); }
});
render();
}
