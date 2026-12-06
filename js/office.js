/* AgentICare — εφαρμογή γραφείου: το κέντρο του συστήματος */
{
const { API, TYPES, C, P, type, isCenter, freeSlots, balance, today, addDays, fmtDate, eur, esc, toast, header, logList } = AIC;
const S = () => AIC.S;
const VIEWS = [['hub', 'Κέντρο'], ['book', 'Βιβλίο πελατών'], ['cal', 'Ημερολόγιο'], ['msg', 'Μηνύματα'], ['req', 'Αιτήματα'], ['fin', 'Οικονομικά'], ['apps', 'Εφαρμογές γραφείου'], ['team', 'Ομάδα & ρυθμίσεις']];
let view = 'hub', q = '', calPro = '', calDay = today(), openClient = null, chatWith = null, chan = null;
try { const v = location.hash.slice(1); if (VIEWS.some(x => x[0] === v)) view = v; } catch (e) { }
const root = document.getElementById('root'), modal = document.getElementById('modal');

function nav() { return `<nav aria-label="Ενότητες γραφείου">${VIEWS.map(([k, n]) => `<button data-view="${k}" aria-current="${view === k}">${n}${k === 'msg' && unread() ? ` (${unread()})` : ''}${k === 'req' && (S().referrals.filter(r => r.status === 'new').length + (S().apptReq || []).filter(r => r.status === 'new').length) ? ` (${S().referrals.filter(r => r.status === 'new').length + (S().apptReq || []).filter(r => r.status === 'new').length})` : ''}</button>`).join('')}</nav>`; }

const unread = () => S().messages.filter(m => m.from === 'client' && !m.read).length + Object.values(S().chats || {}).reduce((n, l) => n + l.filter(m => m.from !== 'office' && m.from !== 'agent' && !m.read).length, 0);
function msg() {
  const s = S(), last = {};
  s.messages.forEach(m => { last[m.clientId] = m; });
  const convs = Object.keys(last).filter(id => C(id)).sort((a, b) => (last[b].date + last[b].time).localeCompare(last[a].date + last[a].time));
  const chans = Object.keys(s.chats || {}).sort((a, b) => a === 'team' ? -1 : b === 'team' ? 1 : 0);
  if (!chan && (!chatWith || !C(chatWith))) chatWith = convs[0] || s.clients[0]?.id;
  const item = (key, title, sub, n, on) => `<button ${key} style="width:100%;justify-content:space-between;margin-bottom:6px;${on ? 'background:var(--blue);color:#fff;border-color:var(--blue)' : ''}"><span style="text-align:left">${esc(title)}<span style="display:block;font-size:12px;font-weight:400;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px">${esc(sub)}</span></span>${n ? `<span class="tag c">${n}</span>` : ''}</button>`;
  const left = `<h3 style="font-size:14px;color:var(--mute);margin:0 0 6px">Πελάτες</h3>${convs.map(id => item(`data-chat="${id}"`, C(id).name, last[id].text, s.messages.filter(m => m.clientId === id && m.from === 'client' && !m.read).length, !chan && id === chatWith)).join('') || '<p class="empty">Καμία συνομιλία.</p>'}
  <label class="f" for="newchat">Νέα συνομιλία με πελάτη</label><select id="newchat"><option value="">Επιλέξτε πελάτη</option>${s.clients.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>
  <h3 style="font-size:14px;color:var(--mute);margin:16px 0 6px">Ομάδα, συνεργάτες, επισκέπτες</h3>${chans.map(k => { const l = s.chats[k]; return item(`data-chan="${esc(k)}"`, AIC.chatName(k), l.at(-1)?.text || '', l.filter(m => m.from !== 'office' && m.from !== 'agent' && !m.read).length, chan === k); }).join('')}`;
  let right;
  if (chan) {
    const l = s.chats[chan] || [];
    right = `<div class="row" style="border:0;padding-top:0"><h2 class="sec" style="margin:0">${esc(AIC.chatName(chan))}</h2><span class="tag">${chan === 'team' ? 'Εσωτερικό' : chan.startsWith('partner:') ? 'Συνεργάτης' : 'Δημόσια σελίδα'}</span></div>
    <div id="thread" style="flex:1;min-height:320px;max-height:520px;overflow:auto;padding:4px 2px">${AIC.bubbles(l, ['office'], { office: 'Γραφείο', pro: 'Θεραπευτής', partner: AIC.chatName(chan), visitor: 'Επισκέπτης', agent: 'AI Agent Συνομιλίας' }) || '<p class="empty">Κανένα μήνυμα.</p>'}</div>
    <form id="chanf" style="display:flex;gap:8px;margin-top:10px"><label for="cht" style="position:absolute;left:-9999px">Μήνυμα</label><input id="cht" placeholder="Μήνυμα" required autocomplete="off"><button class="p">Αποστολή</button></form>`;
  } else {
    const c = chatWith && C(chatWith), list = s.messages.filter(m => m.clientId === chatWith);
    const names = { client: c ? c.name : 'Πελάτης', office: 'Γραφείο', agent: 'AI Agent Συνομιλίας', pro: 'Θεραπευτής' };
    right = c ? `<div class="row" style="border:0;padding-top:0"><h2 class="sec" style="margin:0">${esc(c.name)}</h2><button class="s" data-client="${c.id}">Φάκελος</button></div>
    <div id="thread" style="flex:1;min-height:320px;max-height:520px;overflow:auto;padding:4px 2px">${AIC.bubbles(list, ['office', 'pro'], names) || '<p class="empty">Ξεκινήστε τη συνομιλία.</p>'}</div>
    <form id="chatf" style="display:flex;gap:8px;margin-top:10px"><label for="ctx" style="position:absolute;left:-9999px">Μήνυμα</label><input id="ctx" placeholder="Μήνυμα στον/στην ${esc(c.name.split(' ')[0])}" required autocomplete="off"><button class="p">Αποστολή</button></form>` : '<p class="empty">Δεν υπάρχουν πελάτες.</p>';
  }
  return `<div class="g21" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><div class="card"><h2 class="sec">Συνομιλίες</h2>${left}</div>
  <div class="card" style="display:flex;flex-direction:column">${right}<p class="small mute" style="margin:8px 0 0">Το AI Agent Συνομιλίας απαντά μόνο σε απλά θέματα (ραντεβού, ωράριο, τιμές, κατάσταση παραπομπής). Δεν δίνει ποτέ κλινική συμβουλή· ό,τι ανησυχητικό πάει αμέσως σε άνθρωπο.</p></div></div>`;
}

function hub() {
  const s = S(), big = isCenter(), t = type();
  const todayA = s.appts.filter(a => a.date === today() && a.status === 'booked').sort((a, b) => a.time.localeCompare(b.time));
  const owed = s.clients.reduce((x, c) => x + Math.max(0, balance(c.id)), 0);
  const spokes = [[110, 70, 'Πελάτες', s.clients.length], [590, 70, 'Επαγγελματίες', s.staff.length], [90, 230, 'Παραπομπές', s.referrals.length], [610, 230, 'Φορείς / ΕΟΠΥΥ', s.invoices.length], [350, 292, 'Λίστα αναμονής', s.waitlist.length]];
  const alerts = s.alerts.filter(a => a.status === 'open');
  return `<div class="kpis"><div class="kpi"><strong>${todayA.length}</strong><span>ραντεβού σήμερα</span></div><div class="kpi"><strong>${s.clients.length}</strong><span>πελάτες</span></div><div class="kpi"><strong>${s.referrals.filter(r => r.status === 'new').length}</strong><span>νέα αιτήματα</span></div><div class="kpi"><strong>${eur(owed)}</strong><span>ανεξόφλητα</span></div></div>
  ${alerts.map(a => `<div class="card" style="border-color:var(--coral);margin-bottom:14px"><span class="tag c">Ειδοποίηση κινδύνου · ${a.time}</span><p style="margin:8px 0">${esc(C(a.clientId).name)}: ${esc(a.why)}</p><p class="small mute" style="margin:0 0 8px">Ο υπεύθυνος θεραπευτής ειδοποιήθηκε. Το AI Agent δεν απαντά κλινικά.</p><button class="s" data-client="${a.clientId}">Άνοιγμα φακέλου</button></div>`).join('')}
  <div class="g21"><div class="card"><span class="tag ${big ? 'c' : ''}">${big ? 'Κέντρο θεραπείας' : 'Ατομικό γραφείο'}</span>
  <h2 class="sec" style="margin-top:8px">${esc(s.office.name)}: το κέντρο του συστήματος</h2>
  <svg viewBox="0 0 700 330" role="img" aria-label="Το γραφείο στο κέντρο" style="width:100%;height:auto">
  ${spokes.map(([x, y]) => `<line x1="350" y1="160" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="2"/>`).join('')}
  ${spokes.map(([x, y, n, c]) => `<g><rect x="${x - 86}" y="${y - 26}" width="172" height="52" rx="12" fill="var(--paper)" stroke="var(--line)"/><text x="${x}" y="${y - 4}" text-anchor="middle" font-size="13" fill="var(--mute)">${n}</text><text x="${x}" y="${y + 16}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">${c}</text></g>`).join('')}
  <circle cx="350" cy="160" r="${big ? 76 : 66}" fill="#16224a" stroke="#e8604c" stroke-width="3"/><text x="350" y="153" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${big ? 'Κέντρο' : 'Γραφείο'}</text><text x="350" y="175" text-anchor="middle" font-size="12.5" fill="#c3cbe6">${esc(t.pro)}${big ? ' + ' + (s.staff.length - 1) : ''}</text></svg>
  <h3 style="font-size:17px;margin:8px 0">Σήμερα</h3>${todayA.map(a => `<div class="row"><span><b>${a.time}</b> ${esc(C(a.clientId).name)} <span class="small mute">· ${esc(P(a.proId)?.name)} · ${esc(a.room)}</span></span><span style="display:flex;gap:6px"><button class="s" data-done="${a.id}">Έγινε</button><button class="s ghost" data-noshow="${a.id}">Δεν ήρθε</button></span></div>`).join('') || '<p class="empty">Κανένα ραντεβού για σήμερα.</p>'}
  ${(() => { const due = s.clients.filter(c => c.plan && c.plan.review && c.plan.review <= addDays(today(), 7)); return due.length ? `<h3 style="font-size:17px;margin:18px 0 8px">Επαναξιολογήσεις πλάνου (7 ημέρες)</h3>${due.map(c => `<div class="row"><span>${esc(c.name)} <span class="small mute">· ${esc(P(c.proId)?.name)}</span></span><span class="tag ${c.plan.review < today() ? 'c' : 'w'}">${fmtDate(c.plan.review)}</span></div>`).join('')}` : ''; })()}
  <h3 style="font-size:17px;margin:18px 0 8px">Αύριο · υπενθυμίσεις</h3>${(() => { let d = addDays(today(), 1); while (['Σαβ', 'Κυρ'].includes(AIC.dayName(d))) d = addDays(d, 1); const t = s.appts.filter(a => a.date === d && a.status === 'booked'); return t.map(a => `<div class="row"><span><b>${fmtDate(a.date)} ${a.time}</b> ${esc(C(a.clientId).name)}</span><span class="tag ${s.agents.schedule ? 'o' : 'w'}">${s.agents.schedule ? 'SMS υπενθύμισης έτοιμο' : 'Χειροκίνητη υπενθύμιση'}</span></div>`).join('') || '<p class="empty">Κανένα ραντεβού.</p>'; })()}
  </div><aside class="card"><h3 style="font-size:17px;margin-bottom:6px">Δραστηριότητα AI Agents</h3><p class="small mute" style="margin:0 0 10px">Με κόκκινο ό,τι περιμένει ανθρώπινη έγκριση.</p><ul class="log">${logList()}</ul></aside></div>`;
}

const rows = () => S().clients.filter(c => !q || (c.name + ' ' + c.tel + ' ' + c.email).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'el')).map(c => {
  const nx = S().appts.filter(a => a.clientId === c.id && a.status === 'booked' && a.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0], bal = balance(c.id);
  return `<tr><td><b>${esc(c.name)}</b><div class="small mute">από ${fmtDate(c.since)} · ${esc(P(c.proId)?.name)}</div></td><td style="white-space:nowrap">${esc(c.tel || '—')}<div class="small mute">${esc(c.email)}</div></td><td>${nx ? fmtDate(nx.date) + ' ' + nx.time : '<span class="mute">—</span>'}</td><td class="num">${bal > 0 ? `<span class="tag w">${eur(bal)}</span>` : eur(0)}</td><td><button class="s" data-client="${c.id}">Φάκελος</button></td></tr>`;
}).join('') || '<tr><td colspan="5" class="mute">Δεν βρέθηκε πελάτης.</td></tr>';

function book() {
  return `<div class="g21"><div class="card"><h2 class="sec">Βιβλίο πελατών <span class="small mute">(${S().clients.length})</span></h2>
  <label class="f" for="bq">Αναζήτηση</label><input id="bq" type="search" value="${esc(q)}" placeholder="Όνομα, τηλέφωνο ή email">
  <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>Πελάτης</th><th>Επικοινωνία</th><th>Επόμενο ραντεβού</th><th class="num">Υπόλοιπο</th><th></th></tr></thead><tbody id="bt">${rows()}</tbody></table></div></div>
  <form class="card" id="newc"><h2 class="sec">Νέος πελάτης</h2>
  <label class="f" for="nn">Ονοματεπώνυμο</label><input id="nn" required autocomplete="off">
  <label class="f" for="nt">Τηλέφωνο</label><input id="nt" type="tel">
  <label class="f" for="ne">Email</label><input id="ne" type="email">
  <label class="f" for="np">Επαγγελματίας</label><select id="np">${S().staff.map(m => `<option value="${m.id}">${esc(m.name)} · ${esc(m.role)}</option>`).join('')}</select>
  <label class="chk small" style="margin-top:8px"><input type="checkbox" id="ncons" required>Ο πελάτης έδωσε συναίνεση GDPR</label>
  <button class="p" style="width:100%;margin-top:8px">Καταχώριση</button>
  <p class="small mute">Το AI Agent Intake στέλνει στον πελάτη κωδικό για την εφαρμογή και τα έντυπα.</p></form></div>`;
}

function cal() {
  const s = S(); if (calPro && !P(calPro)) calPro = '';
  const sel = calPro ? P(calPro) : null;
  const cnt = id => s.appts.filter(a => a.status === 'booked' && a.date >= calDay && a.date <= addDays(calDay, 6) && (!id || a.proId === id)).length;
  return `<div class="card"><div class="row" style="border:0;padding-top:0"><h2 class="sec" style="margin:0">${sel ? 'Ημερολόγιο · ' + esc(sel.name) : 'Ημερολόγιο όλων των θεραπευτών'}</h2><span style="display:flex;gap:6px"><button class="s" data-cal="-7" aria-label="Προηγούμενη εβδομάδα">‹</button><button class="s" data-cal="0">Σήμερα</button><button class="s" data-cal="7" aria-label="Επόμενη εβδομάδα">›</button></span></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px" role="tablist" aria-label="Θεραπευτής"><button class="s" data-calpro="" aria-pressed="${!calPro}" style="${!calPro ? 'background:var(--blue);color:#fff;border-color:var(--blue)' : ''}">Όλοι (${cnt('')})</button>${s.staff.map(m => `<button class="s" data-calpro="${m.id}" aria-pressed="${calPro === m.id}" style="border-left:4px solid ${AIC.proColor(m.id)};${calPro === m.id ? 'background:var(--blue);color:#fff;border-color:var(--blue)' : ''}">${esc(m.name)} (${cnt(m.id)})</button>`).join('')}</div>
  ${AIC.weekGrid(calDay, calPro, 'data-client', true)}
  <p class="small mute">${sel ? 'Με πράσινο οι ελεύθερες ώρες του θεραπευτή. ' : ''}Τα ραντεβού ορίζει η γραμματεία από τα Αιτήματα ή από τον φάκελο του πελάτη.</p></div>`;
}

function req() {
  const s = S(), refs = s.referrals.filter(r => r.status === 'new'), ar = (s.apptReq || []).filter(r => r.status === 'new');
  return `<div class="card" style="margin-bottom:18px"><h2 class="sec">Αιτήματα ραντεβού πελατών</h2><p class="small mute" style="margin:0 0 8px">Οι πελάτες προτείνουν ημέρα και ώρα· το γραφείο ορίζει θεραπευτή και επιβεβαιώνει ή ορίζει άλλη ώρα.</p>
  ${ar.map(r => { const c = C(r.clientId); return `<div class="row" style="display:block"><b>${esc(c.name)}</b> <span class="small mute">· ${fmtDate(r.date)} ${r.time}</span>${r.note ? `<p style="margin:6px 0">«${esc(r.note)}»</p>` : ''}${r.prop ? (() => { const busy = (pid) => s.appts.some(a => a.date === r.prop.date && a.time === r.prop.time && a.proId === pid && a.status === 'booked'); const ok = r.prop.time && !busy(c.proId); return `<div class="row" style="border:0;padding:4px 0"><span>Πρόταση πελάτη: <b>${fmtDate(r.prop.date)}${r.prop.time ? ' ' + r.prop.time : ', οποιαδήποτε ώρα'}</b></span>${ok ? `<button class="s p" data-accprop="${r.id}">Αποδοχή πρότασης με ${esc(P(c.proId)?.name)}</button>` : `<span class="tag w">${r.prop.time ? 'Ο θεραπευτής δεν είναι ελεύθερος' : 'Επιλέξτε ώρα παρακάτω'}</span>`}</div>`; })() : ''}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><label class="small" style="flex:1;min-width:160px">Θεραπευτής<select id="rp-${r.id}">${s.staff.map(m => `<option value="${m.id}" ${m.id === c.proId ? 'selected' : ''}>${esc(m.name)} · ${esc(m.role)}</option>`).join('')}</select></label>
  <label class="small" style="flex:1;min-width:160px">Ημέρα και ώρα<select id="rs-${r.id}">${freeSlots(c.proId).slice(0, 20).map(x => `<option value="${x.date}|${x.time}">${fmtDate(x.date)} ${x.time}</option>`).join('')}</select></label>
  <button class="p s" style="align-self:flex-end" data-sched="${r.id}">Ορισμός ραντεβού</button></div></div>`; }).join('') || '<p class="empty">Κανένα νέο αίτημα ραντεβού.</p>'}</div>
  <div class="grid2"><div class="card"><h2 class="sec">Νέα αιτήματα (triage)</h2>
  ${refs.map(r => `<div class="row" style="display:block"><b>${esc(r.name)}</b> <span class="tag ${r.priority === 'Επείγον' ? 'c' : ''}">${esc(r.priority)}</span><div class="small mute">${esc(r.from)} · ${fmtDate(r.date)}</div><p style="margin:6px 0">${esc(r.reason)}</p><div class="small">Πρόταση AI Agent: ${esc(r.pro)}</div><div style="display:flex;gap:8px;margin-top:8px"><button class="s p" data-acc="${r.id}">Αποδοχή στη λίστα αναμονής</button><button class="s" data-dec="${r.id}">Απόρριψη</button></div></div>`).join('') || '<p class="empty">Κανένα νέο αίτημα. Οι παραπομπές έρχονται από την εφαρμογή συνεργατών.</p>'}</div>
  <div class="card"><h2 class="sec">Λίστα αναμονής</h2>${s.waitlist.map(w => `<div class="row"><span><b>${esc(w.name)}</b><div class="small mute">${esc(w.source)} · από ${fmtDate(w.since)}</div></span><button class="s" data-wait="${w.id}">Πελάτης + πρώτο ελεύθερο ραντεβού</button></div>`).join('') || '<p class="empty">Η λίστα είναι άδεια.</p>'}</div></div>`;
}

function fin() {
  const s = S(), month = today().slice(0, 7);
  const paidM = s.payments.filter(p => p.date.slice(0, 7) === month).reduce((x, p) => x + p.amount, 0);
  const doneM = s.appts.filter(a => a.status === 'done' && a.date.slice(0, 7) === month).length;
  return `<div class="kpis"><div class="kpi"><strong>${doneM}</strong><span>συνεδρίες μήνα</span></div><div class="kpi"><strong>${eur(doneM * type().price)}</strong><span>χρεώσεις μήνα</span></div><div class="kpi"><strong>${eur(paidM)}</strong><span>εισπράξεις μήνα</span></div><div class="kpi"><strong>${eur(type().price)}</strong><span>τιμή συνεδρίας</span></div></div>
  <div class="grid2"><div class="card"><div class="row" style="border:0;padding-top:0"><h2 class="sec" style="margin:0">Υποβολές σε φορείς</h2><button class="s" id="drafts">AI Agent: ετοίμασε υποβολές μήνα</button></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Πελάτης</th><th>Φορέας</th><th class="num">Συνεδρίες</th><th class="num">Ποσό</th><th></th></tr></thead><tbody>${s.invoices.map(i => `<tr><td>${esc(C(i.clientId).name)}</td><td>${esc(i.payer)}</td><td class="num">${i.sessions}</td><td class="num">${eur(i.amount)}</td><td>${i.status === 'draft' ? `<button class="s" data-inv="${i.id}">Έγκριση</button>` : '<span class="tag o">Υποβλήθηκε</span>'}</td></tr>`).join('') || '<tr><td colspan="5" class="mute">Καμία υποβολή ακόμη.</td></tr>'}</tbody></table></div></div>
  <div class="card"><h2 class="sec">Πρόσφατες πληρωμές</h2>${s.payments.slice().reverse().slice(0, 8).map(p => `<div class="row"><span>${esc(C(p.clientId)?.name)} <span class="small mute">· ${fmtDate(p.date)} · ${esc(p.how)}</span></span><b class="num">${eur(p.amount)}</b></div>`).join('') || '<p class="empty">Καμία πληρωμή.</p>'}</div></div>`;
}

function apps() {
  const s = S();
  const card = (href, title, text, extra) => `<div class="card"><h2 class="sec">${title}</h2><p class="mute" style="margin:0 0 12px">${text}</p>${extra || ''}<a class="btn p" href="${href}">Άνοιγμα</a></div>`;
  return `<div class="card" style="margin-bottom:18px;background:var(--blue);color:#fff;border-color:var(--blue)"><h2 class="sec" style="color:#fff">Όλα ξεκινούν από το ${esc(s.office.name)}</h2><p style="margin:0;color:#c3cbe6">Το γραφείο καταχωρίζει πελάτες, προσκαλεί θεραπευτές και συνεργάτες, και αποφασίζει. Οι εφαρμογές παρακάτω είναι προεκτάσεις του γραφείου και βλέπουν μόνο ό,τι τους επιτρέπει.</p></div>
  <div class="grid2">${card('book.html', 'Δημόσια σελίδα γραφείου', 'Η σελίδα του γραφείου για το κοινό: υπηρεσίες, ομάδα και φόρμα αιτήματος ραντεβού. Κάθε αίτημα έρχεται στα Αιτήματα.', '<p class="small mute" style="margin:0 0 12px">Μοιράζεται σε site, Google και κοινωνικά δίκτυα</p>')}
  ${card('client.html', 'Εφαρμογή πελάτη', 'Οι πελάτες του γραφείου μπαίνουν με τον κωδικό που τους στέλνει το AI Agent Intake. Βλέπουν ραντεβού, ασκήσεις, διάθεση και μηνύματα.', `<p class="small mute" style="margin:0 0 12px">${s.clients.length} πελάτες με κωδικό · κωδικοί στον φάκελο κάθε πελάτη</p>`)}
  ${card('therapist.html', 'Εφαρμογή θεραπευτή', 'Για κάθε επαγγελματία της ομάδας: οι δικοί του πελάτες, μετρήσεις, σημειώσεις SOAP, ειδοποιήσεις.', `<p class="small mute" style="margin:0 0 12px">${s.staff.map(m => esc(m.name)).join(', ')}</p>`)}
  ${card('partners.html', 'Πύλη συνεργατών', 'Γιατροί, σχολεία και φορείς στέλνουν παραπομπές στο γραφείο. Το γραφείο τις εγκρίνει στα Αιτήματα.', `<p class="small mute" style="margin:0 0 12px">${s.referrals.length} παραπομπές μέχρι σήμερα</p>`)}
  ${card('admin.html', 'Ρυθμίσεις AI Agents', 'Ποια AI Agents δουλεύουν για το γραφείο και το audit log κάθε ενέργειας.')}</div>`;
}

function team() {
  const s = S();
  return `<div class="grid2"><div class="card"><h2 class="sec">Ομάδα ${isCenter() ? 'κέντρου' : 'γραφείου'}</h2>${s.staff.map(m => `<div class="row"><span><b>${esc(m.name)}</b></span><span class="tag">${esc(m.role)}${m.owner ? ' · ιδιοκτήτης' : ''}</span></div>`).join('')}
  <form id="staff" style="margin-top:12px"><h3 style="font-size:16px">Πρόσθεσε συνεργάτη</h3><label class="f" for="sn">Όνομα</label><input id="sn" required><label class="f" for="sr">Ειδικότητα</label><select id="sr">${Object.values(TYPES).map(x => `<option>${x.pro}</option>`).join('')}</select><button class="p" style="width:100%;margin-top:10px">Προσθήκη</button><p class="small mute">Με δεύτερο επαγγελματία το γραφείο γίνεται κέντρο θεραπείας.</p></form></div>
  <div class="card"><h2 class="sec">Ρυθμίσεις</h2><label class="f" for="on">Όνομα γραφείου</label><input id="on" value="${esc(s.office.name)}">
  <label class="f" for="ot">Είδος</label><select id="ot">${Object.entries(TYPES).map(([k, x]) => `<option value="${k}" ${k === s.office.type ? 'selected' : ''}>${x.n}</option>`).join('')}</select>
  <h3 style="font-size:16px;margin:18px 0 6px">Κωδικοί πελατών για την εφαρμογή τους</h3>${s.clients.map(c => `<div class="row"><span>${esc(c.name)}</span><code>${esc(c.code)}</code></div>`).join('')}
  <button class="s" id="reset" style="margin-top:14px">Επαναφορά δοκιμαστικών δεδομένων</button></div></div>`;
}

function clientModal(id) {
  const s = S(), c = C(id); if (!c) { modal.innerHTML = ''; return; }
  const ap = s.appts.filter(a => a.clientId === id && a.status !== 'cancelled').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const slots = freeSlots(c.proId).slice(0, 12), bal = balance(id), msgs = s.messages.filter(m => m.clientId === id).slice(-5);
  modal.innerHTML = `<div class="modal" data-close="1"><div class="card" role="dialog" aria-modal="true" aria-labelledby="mt">
  <div class="row" style="border:0;padding-top:0"><h2 id="mt" class="sec" style="margin:0">${esc(c.name)}</h2><button class="s" data-close="1" aria-label="Κλείσιμο">✕</button></div>
  <p class="small mute" style="margin:0">${esc(c.tel)} ${c.email ? '· ' + esc(c.email) : ''} · ${esc(P(c.proId)?.name)} · κωδικός εφαρμογής <b>${esc(c.code)}</b></p>
  <details style="margin:10px 0"><summary style="cursor:pointer;font-weight:600">Στοιχεία πελάτη · επεξεργασία</summary><form id="editc">
  <label class="f" for="en">Ονοματεπώνυμο</label><input id="en" value="${esc(c.name)}" required>
  <label class="f" for="et">Τηλέφωνο</label><input id="et" type="tel" value="${esc(c.tel)}">
  <label class="f" for="ee">Email</label><input id="ee" type="email" value="${esc(c.email)}">
  <label class="f" for="eg">Θεραπευτικός στόχος</label><input id="eg" value="${esc(c.goal)}">
  <label class="f" for="ey">Φορέας πληρωμής</label><select id="ey">${['Ιδιώτης', 'ΕΟΠΥΥ', 'Ιδιωτική ασφάλιση'].map(x => `<option ${x === (c.payer || 'ΕΟΠΥΥ') ? 'selected' : ''}>${x}</option>`).join('')}</select>
  <label class="f" for="epro">Επαγγελματίας</label><select id="epro">${s.staff.map(m => `<option value="${m.id}" ${m.id === c.proId ? 'selected' : ''}>${esc(m.name)} · ${esc(m.role)}</option>`).join('')}</select>
  <button class="s p" style="margin-top:10px">Αποθήκευση</button></form></details>
  <p style="margin:10px 0">Στόχος: ${esc(c.goal)}</p>
  <div class="row" style="flex-wrap:wrap"><span class="small"><b>Πλάνο:</b> ${c.plan.freq}/εβδομάδα · ${c.plan.weeks} εβδομάδες · επαναξιολόγηση ${c.plan.review ? `<b style="${c.plan.review < today() ? 'color:var(--coral)' : ''}">${fmtDate(c.plan.review)}</b>` : '—'} · ΕΟΠΥΥ: ${{ none: 'δεν απαιτείται', pending: 'σε αναμονή', approved: 'εγκεκριμένο' + (c.plan.approvalUntil ? ' έως ' + fmtDate(c.plan.approvalUntil) : '') }[c.plan.approval]}</span><span class="small mute">${c.plan.goals.filter(g => g.status === 'achieved').length}/${c.plan.goals.length} στόχοι</span></div>
  <p class="small mute" style="margin:0 0 6px">Κλινικές σημειώσεις: ${s.notes.filter(n => n.clientId === id && n.status === 'signed').length} υπογεγραμμένες · τις βλέπει μόνο ο θεραπευτής.</p>
  <div class="row"><span>Υπόλοιπο <b>${eur(bal)}</b></span>${bal > 0 ? `<span style="display:flex;gap:6px"><button class="s" data-pay="${id}" data-how="Μετρητά">Πληρωμή μετρητά</button><button class="s" data-pay="${id}" data-how="Κάρτα">Κάρτα</button></span>` : ''}</div>
  <label class="f" for="slot">Νέο ραντεβού</label><div style="display:flex;gap:8px"><select id="slot">${slots.map(x => `<option value="${x.date}|${x.time}">${fmtDate(x.date)} ${x.time}</option>`).join('')}</select><button class="p" data-bookfor="${id}">Κλείσιμο</button></div>
  <h3 style="font-size:16px;margin:16px 0 4px">Ραντεβού</h3>${ap.slice(0, 6).map(a => `<div class="row"><span>${fmtDate(a.date)} ${a.time} <span class="small mute">${esc(a.room)}</span></span>${a.status === 'booked' ? `<button class="s" data-cancel="${a.id}">Ακύρωση</button>` : `<span class="tag ${a.status === 'done' ? 'o' : 'w'}">${a.status === 'done' ? 'Έγινε' : 'Δεν ήρθε'}</span>`}</div>`).join('') || '<p class="empty">Κανένα ραντεβού.</p>'}
  <div class="row" style="margin-top:12px"><span>Μηνύματα: ${msgs.length ? esc(msgs.at(-1).text).slice(0, 60) : 'κανένα'}</span><button class="s" data-openchat="${id}">Άνοιγμα chat</button></div>
  </div></div>`;
}

function render() {
  const body = { hub, book, cal, msg, req, fin, apps, team }[view]();
  if (view === 'msg' && !chan && chatWith && S().messages.some(m => m.clientId === chatWith && m.from === 'client' && !m.read)) setTimeout(() => API.markRead(chatWith), 0);
  if (view === 'msg' && chan && (S().chats[chan] || []).some(m => !m.read)) setTimeout(() => API.chatRead(chan), 0);
  root.innerHTML = header(S().office.name + ' · εφαρμογή γραμματείας', nav()) + `<main class="wrap">${body}</main>`;
  if (openClient) clientModal(openClient);
  const th = document.getElementById('thread'); if (th) th.scrollTop = th.scrollHeight;
}
AIC.subscribe(() => { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && !modal.contains(a)) return; render(); });

document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-close]'); if (!b) return; const d = b.dataset;
  if (d.close && e.target === b) { openClient = null; modal.innerHTML = ''; return; }
  if (d.view) { view = d.view; try { history.replaceState(null, '', '#' + view); } catch (er) { } render(); }
  else if (d.openchat) { chatWith = d.openchat; chan = null; openClient = null; modal.innerHTML = ''; view = 'msg'; render(); }
  else if (d.chat) { chatWith = d.chat; chan = null; render(); }
  else if (d.chan) { chan = d.chan; render(); }
  else if (d.client) { openClient = d.client; clientModal(d.client); }
  else if (d.done) { API.complete(d.done, 'done'); toast('Η συνεδρία καταχωρίστηκε.'); }
  else if (d.noshow) { API.complete(d.noshow, 'noshow'); }
  else if (d.calpro !== undefined) { calPro = d.calpro; render(); }
  else if (d.cal) { calDay = d.cal === '0' ? today() : addDays(calDay, +d.cal); render(); }
  else if (d.accprop) { const r = S().apptReq.find(x => x.id === d.accprop); API.scheduleReq(r.id, C(r.clientId).proId, r.prop.date, r.prop.time); toast('Η πρόταση έγινε δεκτή και ο πελάτης ενημερώθηκε.'); }
  else if (d.sched) { const [dt, tm] = document.getElementById('rs-' + d.sched).value.split('|'); API.scheduleReq(d.sched, document.getElementById('rp-' + d.sched).value, dt, tm); toast('Το ραντεβού ορίστηκε και ο πελάτης ενημερώθηκε.'); }
  else if (d.acc) { API.acceptRef(d.acc); toast('Μπήκε στη λίστα αναμονής.'); }
  else if (d.dec) { API.declineRef(d.dec); }
  else if (d.wait) { const c = API.fromWait(d.wait); toast(`${c.name}: νέος πελάτης με ραντεβού.`); }
  else if (b.id === 'drafts') { API.draftInvoices(); }
  else if (d.inv) { API.approveInvoice(d.inv); toast('Η υποβολή εστάλη.'); }
  else if (d.pay) { API.pay(d.pay, balance(d.pay), d.how); toast('Η πληρωμή καταχωρίστηκε.'); }
  else if (d.bookfor) { const v = document.getElementById('slot').value; if (!v) return; const [dt, tm] = v.split('|'); API.book(d.bookfor, dt, tm, 'από το γραφείο'); toast('Το ραντεβού κλείστηκε.'); }
  else if (d.cancel) { API.cancel(d.cancel, 'από το γραφείο'); }
  else if (b.id === 'reset') { if (b.dataset.sure) { API.reset(); toast('Τα δοκιμαστικά δεδομένα επανήλθαν.'); } else { b.dataset.sure = '1'; b.textContent = 'Πατήστε ξανά για επιβεβαίωση'; } }
});
document.addEventListener('input', e => { if (e.target.id === 'bq') { q = e.target.value.trim(); document.getElementById('bt').innerHTML = rows(); } });
document.addEventListener('change', e => {
  if (e.target.id && e.target.id.startsWith('rp-')) { const sel = document.getElementById('rs-' + e.target.id.slice(3)); sel.innerHTML = freeSlots(e.target.value).slice(0, 20).map(x => `<option value="${x.date}|${x.time}">${fmtDate(x.date)} ${x.time}</option>`).join(''); return; }
  if (e.target.id === 'newchat' && e.target.value) { chatWith = e.target.value; chan = null; render(); }
  if (e.target.id === 'ot') API.setType(e.target.value);
  if (e.target.id === 'on' && e.target.value.trim()) API.setOfficeName(e.target.value.trim());
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, g = id => document.getElementById(id).value.trim();
  if (f.id === 'newc') { const c = API.addClient({ name: g('nn'), tel: g('nt'), email: g('ne'), proId: g('np'), consent: document.getElementById('ncons').checked }); toast(`${c.name}: κωδικός εφαρμογής ${c.code}`); f.reset(); render(); }
  if (f.id === 'staff') { API.addStaff(g('sn'), g('sr')); toast('Ο συνεργάτης προστέθηκε.'); }
  if (f.id === 'chanf') { API.chat(chan, 'office', '', g('cht')); render(); document.getElementById('cht')?.focus(); }
  if (f.id === 'chatf') { API.message(chatWith, 'office', g('ctx')); render(); document.getElementById('ctx')?.focus(); }
  if (f.id === 'msgf') { API.message(openClient, 'office', g('mtx')); }
  if (f.id === 'editc') { API.updateClient(openClient, { name: g('en'), tel: g('et'), email: g('ee'), goal: g('eg'), payer: g('ey'), proId: g('epro') }); toast('Τα στοιχεία αποθηκεύτηκαν.'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openClient) { openClient = null; modal.innerHTML = ''; } });
render();
}
