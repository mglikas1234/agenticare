/* AgentICare — εφαρμογή θεραπευτή */
{
const { API, C, P, type, today, fmtDate, esc, toast, header } = AIC;
const APPR = { none: 'Δεν απαιτείται', pending: 'Σε αναμονή γνωμάτευσης / έγκρισης', approved: 'Εγκεκριμένο' };
const GST = { active: ['Σε εξέλιξη', 'w'], achieved: ['Επιτεύχθηκε', 'o'], paused: ['Σε παύση', ''] };
const S = () => AIC.S;
const root = document.getElementById('root');
let me = null, pid = null, draft = '', wk = AIC.today(), planEdit = false;
try { me = sessionStorage.getItem('aic-pro'); } catch (e) { }

function chart(c) {
  if (!c.scores.length) return '<p class="empty">Καμία μέτρηση ακόμη.</p>';
  const W = 100, max = Math.max(...c.scores, 1);
  return `<div style="display:flex;gap:6px;align-items:flex-end;height:90px" role="img" aria-label="${esc(type().sc)}: ${c.scores.join(', ')}">${c.scores.map(v => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><span class="small">${v}</span><div style="width:100%;background:var(--coral);opacity:.85;border-radius:6px 6px 0 0;height:${Math.max(6, v / max * 70)}%"></div></div>`).join('')}</div><p class="small mute" style="margin:6px 0 0">${type().up ? 'Ψηλότερα = καλύτερα' : 'Χαμηλότερα = καλύτερα'}</p>`;
}

function main() {
  const s = S(), mine = s.clients.filter(c => c.proId === me);
  const appts = s.appts.filter(a => a.proId === me && a.status === 'booked' && a.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 8);
  const alerts = s.alerts.filter(a => a.status === 'open' && C(a.clientId)?.proId === me);
  if (!pid || !mine.some(c => c.id === pid)) pid = mine[0]?.id;
  const c = pid && C(pid), notes = s.notes.filter(n => n.clientId === pid), done = c ? API.doneToday(c.id).filter(id => c.exercises.some(e => e.id === id)) : [], dia = s.diary.filter(d => d.clientId === pid).slice(0, 4);
  return `<div class="card" style="margin-bottom:18px"><div class="row" style="border:0;padding-top:0"><h2 class="sec" style="margin:0">Το ημερολόγιό μου</h2><span style="display:flex;gap:6px"><button class="s" data-wk="-7" aria-label="Προηγούμενη εβδομάδα">‹</button><button class="s" data-wk="0">Σήμερα</button><button class="s" data-wk="7" aria-label="Επόμενη εβδομάδα">›</button></span></div>${AIC.weekGrid(wk, me, 'data-pick', false)}<p class="small mute">Πατήστε ένα ραντεβού για να ανοίξει ο φάκελος. Με πράσινο οι ελεύθερες ώρες σας.</p></div>
  <div class="grid2"><div>
  ${alerts.map(a => `<div class="card" style="border-color:var(--coral);margin-bottom:14px"><span class="tag c">Ειδοποίηση κινδύνου · ${a.time}</span><p style="margin:8px 0">${esc(C(a.clientId).name)}: ${esc(a.why)}</p><p class="small mute" style="margin:0 0 8px">Τηλέφωνο: ${esc(C(a.clientId).tel)}</p><button class="p s" data-ack="${a.id}">Ανέλαβα την επικοινωνία</button></div>`).join('')}
  <div class="card"><h2 class="sec">Επόμενα ραντεβού</h2>${appts.map(a => `<div class="row"><span><b>${fmtDate(a.date)} ${a.time}</b> ${esc(C(a.clientId).name)}</span><button class="s" data-pick="${a.clientId}">Φάκελος</button></div>`).join('') || '<p class="empty">Κανένα ραντεβού.</p>'}</div>
  <div class="card" style="margin-top:14px"><h2 class="sec">Οι πελάτες μου</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${mine.map(x => `<button class="s" data-pick="${x.id}" aria-pressed="${x.id === pid}" style="${x.id === pid ? 'background:var(--blue);color:#fff;border-color:var(--blue)' : ''}">${esc(x.name)}</button>`).join('') || '<span class="empty">Δεν σας έχουν ανατεθεί πελάτες.</span>'}</div></div>
  </div>${c ? `<div class="card"><span class="tag">${esc(type().pro)}</span><h2 class="sec" style="margin-top:10px">${esc(c.name)}</h2><p class="small mute" style="margin:0">Στόχος: ${esc(c.goal)}</p>${planHtml(c)}
  <h3 style="font-size:16px;margin:16px 0 6px">${esc(type().sc)} ανά μέτρηση</h3>${chart(c)}
  <form id="sf" style="display:flex;gap:8px;margin-top:8px"><label for="sv" style="position:absolute;left:-9999px">Νέα μέτρηση</label><input id="sv" type="number" min="0" max="100" placeholder="Νέα μέτρηση" required style="max-width:160px"><button class="s">Προσθήκη</button></form>
  <h3 style="font-size:16px;margin:18px 0 6px">Ασκήσεις για το σπίτι <span class="small mute">· σήμερα ${done.length}/${c.exercises.length}</span></h3>
  ${c.exercises.map(e => `<div class="row" style="padding:8px 0"><span>${done.includes(e.id) ? '✓ ' : ''}${esc(e.text)}${e.note ? `<span class="small mute" style="display:block">${esc(e.note)}</span>` : ''}</span><button class="s ghost" data-rmex="${e.id}" aria-label="Αφαίρεση άσκησης">Αφαίρεση</button></div>`).join('') || '<p class="empty">Καμία άσκηση. Ορίστε όσες κρίνετε.</p>'}
  <form id="exf" style="display:grid;gap:6px;margin-top:6px"><label for="ext" class="small mute">Νέα άσκηση</label><input id="ext" required placeholder="π.χ. Άσκηση άρθρωσης /ρ/ μπροστά στον καθρέφτη"><input id="exn" placeholder="Οδηγίες ή συχνότητα (προαιρετικό), π.χ. 5 λεπτά, κάθε μέρα"><button class="s p" style="justify-self:start">Προσθήκη άσκησης</button></form>
  <h3 style="font-size:16px;margin:18px 0 6px">Ερώτηση ημέρας στον πελάτη</h3>
  <form id="ckf" style="display:grid;gap:6px"><label class="chk small"><input type="checkbox" id="ckon" ${c.checkin.on ? 'checked' : ''}>Να εμφανίζεται στην εφαρμογή του πελάτη</label>
  <label for="ckq" class="small mute">Ερώτηση</label><input id="ckq" value="${esc(c.checkin.q)}" required>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="small mute" for="ckm">Κλίμακα</label><select id="ckm" style="width:auto"><option value="5" ${c.checkin.max == 5 ? 'selected' : ''}>1 έως 5</option><option value="10" ${c.checkin.max == 10 ? 'selected' : ''}>1 έως 10</option></select><label class="chk small"><input type="checkbox" id="ckc" ${c.checkin.comment ? 'checked' : ''}>Με σχόλιο</label></div>
  <button class="s p" style="justify-self:start">Αποθήκευση ερώτησης</button></form>
  ${dia.length ? `<p class="small" style="margin:8px 0 0">Τελευταία απάντηση: <b>${dia[0].mood}/${dia[0].max || 10}</b> (${fmtDate(dia[0].date)})${dia[0].text ? ' · «' + esc(dia[0].text) + '»' : ''}</p>` : ''}
  <h3 style="font-size:16px;margin:18px 0 6px">Chat με τον πελάτη</h3><div id="thread" style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px 10px">${AIC.bubbles(s.messages.filter(m => m.clientId === pid), ['pro', 'office'], { client: c.name, office: 'Γραφείο', agent: 'AI Agent', pro: 'Θεραπευτής' }) || '<p class="empty">Κανένα μήνυμα.</p>'}</div>
  <form id="tcf" style="display:flex;gap:8px;margin-top:8px"><label for="tct" style="position:absolute;left:-9999px">Μήνυμα</label><input id="tct" placeholder="Μήνυμα προς τον πελάτη" required autocomplete="off"><button class="s">Αποστολή</button></form>
  <h3 style="font-size:16px;margin:18px 0 6px">Σημειώσεις συνεδρίας</h3><label for="dict" class="small mute">Υπαγορεύστε ή γράψτε ελεύθερα τι έγινε στη συνεδρία</label><textarea id="dict" rows="3">${esc(draft)}</textarea>
  <button class="p" id="mk" style="margin-top:8px">AI Agent: πρόχειρο SOAP</button>
  ${notes.map(n => n.status === 'signed' ? `<div class="card" style="margin-top:10px;background:var(--bg)"><div class="row" style="border:0;padding:0 0 6px"><span class="small mute">${fmtDate(n.date)} · υπογραφή ${esc(n.by)}</span><span class="tag o">Υπογεγραμμένη</span></div><div style="white-space:pre-wrap;font-size:14px">${esc(n.soap)}</div></div>` : `<div style="margin-top:10px"><label class="small mute" for="n-${n.id}">Πρόχειρο AI Agent · ελέγξτε και διορθώστε</label><textarea id="n-${n.id}" rows="6" data-note="${n.id}" style="font-size:14px">${esc(n.soap)}</textarea><button class="s p" style="margin-top:6px" data-sign="${n.id}">Έλεγχος και υπογραφή</button></div>`).join('')}
  </div>` : '<div class="card"><p class="empty">Επιλέξτε πελάτη.</p></div>'}</div>`;
}

function planHtml(c) {
  const pl = c.plan, late = pl.review && pl.review < today();
  const goals = pl.goals.map(g => `<div style="padding:10px 0;border-top:1px solid var(--line)"><div class="row" style="border:0;padding:0"><b style="font-weight:600">${esc(g.text)}</b><span class="tag ${GST[g.status][1]}">${GST[g.status][0]}</span></div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><label class="small mute" for="gp-${g.id}">Πρόοδος</label><input id="gp-${g.id}" type="range" min="0" max="100" step="10" value="${g.progress}" data-gprog="${g.id}" style="flex:1;min-width:140px;padding:0;accent-color:var(--coral)"><b class="small" style="width:42px">${g.progress}%</b>
    <select data-gstat="${g.id}" style="width:auto;padding:6px 8px">${Object.entries(GST).map(([k, v]) => `<option value="${k}" ${g.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><button class="s ghost" data-grm="${g.id}">Αφαίρεση</button></div></div>`).join('') || '<p class="empty">Δεν έχουν οριστεί στόχοι.</p>';
  const view = `<div class="row" style="border:0;padding:0"><h3 style="font-size:17px">Πλάνο θεραπείας</h3><button class="s" data-planedit="1">Επεξεργασία</button></div>
    <dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0">
    <div><dt class="small mute">Συχνότητα</dt><dd style="margin:0;font-weight:600">${pl.freq} / εβδομάδα</dd></div>
    <div><dt class="small mute">Διάρκεια</dt><dd style="margin:0;font-weight:600">${pl.weeks} εβδομάδες από ${fmtDate(pl.start)}</dd></div>
    <div><dt class="small mute">Επαναξιολόγηση</dt><dd style="margin:0;font-weight:600;${late ? 'color:var(--coral)' : ''}">${pl.review ? fmtDate(pl.review) + (late ? ' · έχει περάσει' : '') : '—'}</dd></div>
    <div><dt class="small mute">ΕΟΠΥΥ</dt><dd style="margin:0;font-weight:600">${APPR[pl.approval]}${pl.approval === 'approved' && pl.approvalUntil ? ' έως ' + fmtDate(pl.approvalUntil) : ''}</dd></div></dl>
    ${pl.area ? `<p style="margin:6px 0"><span class="small mute">Λόγος παραπομπής / τομέας:</span> ${esc(pl.area)}</p>` : ''}
    <p style="margin:6px 0"><span class="small mute">Μακροπρόθεσμος στόχος:</span> ${esc(pl.long || '—')}</p>
    ${pl.approach ? `<p style="margin:6px 0"><span class="small mute">Προσέγγιση:</span> ${esc(pl.approach)}</p>` : ''}
    ${pl.family ? `<p style="margin:6px 0"><span class="small mute">Ρόλος οικογένειας:</span> ${esc(pl.family)}</p>` : ''}
    <h4 style="font-size:15px;margin:12px 0 2px">Βραχυπρόθεσμοι στόχοι</h4>${goals}
    <form id="gaf" style="display:flex;gap:8px;margin-top:8px"><label for="gat" style="position:absolute;left:-9999px">Νέος στόχος</label><input id="gat" required placeholder="Νέος στόχος, π.χ. σωστό /ρ/ σε λέξεις"><button class="s p">Προσθήκη</button></form>
    ${pl.updated ? `<p class="small mute" style="margin:8px 0 0">Τελευταία ενημέρωση ${fmtDate(pl.updated)} · ${esc(pl.by)}</p>` : ''}`;
  const edit = `<form id="plf" style="display:grid;gap:6px"><h3 style="font-size:17px">Πλάνο θεραπείας · επεξεργασία</h3>
    <label class="small mute" for="pla">Λόγος παραπομπής / τομέας</label><input id="pla" value="${esc(pl.area)}">
    <label class="small mute" for="pll">Μακροπρόθεσμος στόχος</label><input id="pll" value="${esc(pl.long)}">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">
    <div><label class="small mute" for="plf1">Συνεδρίες / εβδομάδα</label><select id="plf1">${[1, 2, 3, 4].map(n => `<option ${n == pl.freq ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div><label class="small mute" for="plw">Διάρκεια (εβδομάδες)</label><input id="plw" type="number" min="1" max="104" value="${pl.weeks}"></div>
    <div><label class="small mute" for="pls">Έναρξη</label><input id="pls" type="date" value="${pl.start}"></div>
    <div><label class="small mute" for="plr">Επαναξιολόγηση</label><input id="plr" type="date" value="${pl.review}"></div></div>
    <label class="small mute" for="plp">Προσέγγιση και μέθοδοι</label><textarea id="plp" rows="2">${esc(pl.approach)}</textarea>
    <label class="small mute" for="plfam">Ρόλος οικογένειας / σπιτιού</label><textarea id="plfam" rows="2">${esc(pl.family)}</textarea>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px"><div><label class="small mute" for="plap">ΕΟΠΥΥ</label><select id="plap">${Object.entries(APPR).map(([k, v]) => `<option value="${k}" ${pl.approval === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div><label class="small mute" for="plau">Έγκριση έως</label><input id="plau" type="date" value="${pl.approvalUntil || ''}"></div></div>
    <div style="display:flex;gap:8px;margin-top:6px"><button class="s p">Αποθήκευση πλάνου</button><button type="button" class="s" data-planedit="0">Άκυρο</button></div></form>`;
  return `<div style="margin:16px 0;padding:16px;border-radius:14px;background:var(--bg);border:1px solid var(--line)">${planEdit ? edit : view}</div>`;
}

function render() {
  const s = S(), pro = me && P(me);
  if (!pro) { root.innerHTML = header('Εφαρμογή θεραπευτή') + `<main class="wrap" style="max-width:520px"><div class="card"><h1 style="font-size:26px">Ποιος συνδέεται;</h1><p class="mute">Στην παραγωγή η είσοδος γίνεται με κωδικό SMS, όπως στο ΚΑΙ.</p>${s.staff.map(m => `<button style="width:100%;margin-top:8px;justify-content:space-between" data-me="${m.id}">${esc(m.name)} <span class="small mute">${esc(m.role)}</span></button>`).join('')}</div></main>`; return; }
  root.innerHTML = header(pro.name + ' · εφαρμογή θεραπευτή', `<button class="s ghost" style="color:#fff" id="out">Έξοδος</button>`) + `<main class="wrap">${main()}</main>`;
  const th = document.getElementById('thread'); if (th) th.scrollTop = th.scrollHeight;
}
AIC.subscribe(() => { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return; render(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.me) { me = d.me; try { sessionStorage.setItem('aic-pro', me); } catch (er) { } render(); }
  else if (b.id === 'out') { me = null; try { sessionStorage.removeItem('aic-pro'); } catch (er) { } render(); }
  else if (d.wk) { wk = d.wk === '0' ? AIC.today() : AIC.addDays(wk, +d.wk); render(); }
  else if (d.planedit !== undefined) { planEdit = d.planedit === '1'; render(); }
  else if (d.grm) { API.removeGoal(pid, d.grm); render(); }
  else if (d.pick) { pid = d.pick; draft = ''; planEdit = false; render(); }
  else if (d.rmex) { API.removeExercise(pid, d.rmex); render(); }
  else if (d.ack) { API.ackAlert(d.ack, P(me).name); render(); }
  else if (b.id === 'mk') { const t = document.getElementById('dict').value.trim(); if (!t) { document.getElementById('dict').focus(); return; } draft = ''; API.draftNote(pid, me, t); render(); }
  else if (d.sign) { const ta = document.querySelector(`[data-note="${d.sign}"]`); API.editNote(d.sign, ta.value); API.signNote(d.sign, P(me).name); toast('Η σημείωση υπογράφηκε.'); render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'dict') draft = e.target.value; if (e.target.dataset.gprog) e.target.nextElementSibling.textContent = e.target.value + '%'; });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.gprog) { API.updateGoal(pid, t.dataset.gprog, { progress: +t.value }); render(); } if (t.dataset.gstat) { API.updateGoal(pid, t.dataset.gstat, { status: t.value }); render(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'sf') { API.addScore(pid, +document.getElementById('sv').value); render(); } if (e.target.id === 'plf') { const g = id => document.getElementById(id).value; API.savePlan(pid, { area: g('pla').trim(), long: g('pll').trim(), freq: +g('plf1'), weeks: +g('plw') || 12, start: g('pls'), review: g('plr'), approach: g('plp').trim(), family: g('plfam').trim(), approval: g('plap'), approvalUntil: g('plau') }, P(me).name); planEdit = false; toast('Το πλάνο θεραπείας αποθηκεύτηκε.'); render(); } if (e.target.id === 'gaf') { API.addGoal(pid, document.getElementById('gat').value.trim(), P(me).name); render(); } if (e.target.id === 'exf') { API.addExercise(pid, document.getElementById('ext').value.trim(), document.getElementById('exn').value.trim(), P(me).name); toast('Η άσκηση προστέθηκε στην εφαρμογή του πελάτη.'); render(); } if (e.target.id === 'ckf') { API.setCheckin(pid, { on: document.getElementById('ckon').checked, q: document.getElementById('ckq').value.trim(), max: +document.getElementById('ckm').value, comment: document.getElementById('ckc').checked }, P(me).name); toast('Η ερώτηση ημέρας αποθηκεύτηκε.'); render(); } if (e.target.id === 'tcf') { API.message(pid, 'pro', document.getElementById('tct').value.trim(), P(me).name); render(); } });
render();
AIC.chatWidget({ title: 'Chat ομάδας', channels: () => me ? [{ id: 'team', label: 'Ομάδα' }] : [], mine: ['pro'], from: 'pro', by: () => P(me)?.name || '', canRead: false, names: { office: 'Γραφείο', pro: 'Συνάδελφος', agent: 'AI Agent' }, empty: 'Εσωτερικό chat με τη γραμματεία και τους συναδέλφους.' });
}
