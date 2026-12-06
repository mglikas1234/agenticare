/* AgentICare — δημόσια σελίδα γραφείου: αίτημα ραντεβού από νέους πελάτες */
{
const { API, TYPES, type, esc, toast } = AIC;
const S = () => AIC.S;
const root = document.getElementById('root');
let sent = false;
function render() {
  const s = S(), t = type(), pros = [...new Set(s.staff.map(m => m.role))];
  root.innerHTML = `<style>.ph{background:var(--blue);color:#fff;padding:clamp(28px,5vw,56px) max(5vw,16px)}.ph .in{max-width:1000px;margin:auto;display:flex;gap:24px;align-items:center;flex-wrap:wrap}.ph img{width:110px;height:110px}.ph h1{font-size:clamp(30px,4.5vw,44px)}.ph p{color:#c9d1ec;margin:8px 0 0}</style>
  <header class="ph"><div class="in"><img src="logo.svg" alt="AIC"><div><h1>${esc(s.office.name)}</h1><p>${esc(t.n)} · με το AgentICare · <span style="background:#e8604c;color:#fff;border-radius:6px;padding:0 6px">Επίδειξη</span></p></div></div></header>
  <main class="wrap" style="max-width:1000px"><div class="grid2">
  <div class="card"><h2 class="sec">Η ομάδα μας</h2>${s.staff.map(m => `<div class="row"><b>${esc(m.name)}</b><span class="tag">${esc(m.role)}</span></div>`).join('')}
  ${s.office.services ? `<h3 style="font-size:16px;margin:16px 0 6px">Υπηρεσίες</h3><div style="display:flex;flex-wrap:wrap;gap:6px">${s.office.services.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
  <h3 style="font-size:16px;margin:16px 0 6px">Πώς δουλεύουμε</h3><p class="mute" style="margin:0">Στέλνετε αίτημα, το γραφείο σας καλεί για την πρώτη συνάντηση. Μετά παίρνετε κωδικό για την εφαρμογή πελάτη: ραντεβού, ασκήσεις και μηνύματα στο κινητό σας.</p>
  ${s.office.eopyy ? '<p style="margin:12px 0 0"><span class="tag o">Συνεργασία με ΕΟΠΥΥ</span></p>' : ''}${s.office.address ? `<p class="small" style="margin:12px 0 0">${esc(s.office.address)} · ${esc(s.office.tel)} · ${esc(s.office.email)}</p>` : ''}</div>
  ${sent ? `<div class="card"><h2 class="sec">Λάβαμε το αίτημά σας</h2><p>Το γραφείο θα σας καλέσει σύντομα για να ορίσει την πρώτη συνάντηση και τον θεραπευτή. Θα λάβετε και επιβεβαίωση με SMS.</p><div class="help">Αν χρειάζεστε άμεση βοήθεια: <b>166</b> (ΕΚΑΒ), <b>112</b>, ή <b>1018</b> για τη Γραμμή Παρέμβασης για την Αυτοκτονία.</div><button style="margin-top:12px" id="again">Νέο αίτημα</button></div>` :
  `<form class="card" id="pf"><h2 class="sec">Αίτημα ραντεβού</h2><p class="small mute" style="margin:0">Με την αποστολή αποκτάτε αμέσως την εφαρμογή AIC του κέντρου: εκεί βλέπετε το αίτημα, το ραντεβού σας και μιλάτε με το γραφείο.</p>
  <label class="f" for="pn">Ονοματεπώνυμο</label><input id="pn" required autocomplete="name">
  <label class="f" for="pt">Κινητό τηλέφωνο</label><input id="pt" type="tel" required autocomplete="tel">
  <label class="f" for="pe">Email (προαιρετικό)</label><input id="pe" type="email" autocomplete="email">
  <label class="f" for="pr">Τι σας φέρνει σε εμάς;</label><textarea id="pr" rows="3" required></textarea>
  <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><div><label class="f" for="ppd">Προτεινόμενη ημέρα</label><input id="ppd" type="date" min="${AIC.today()}"></div><div><label class="f" for="ppt">Προτεινόμενη ώρα</label><select id="ppt"><option value="">Οποιαδήποτε</option>${AIC.HOURS.map(h => `<option>${h}</option>`).join('')}</select></div></div>
  <label class="f" for="pw">Σχόλιο για το γραφείο (προαιρετικό)</label><input id="pw" placeholder="π.χ. προτιμούμε απογεύματα">
  <label class="chk small" style="margin-top:8px"><input type="checkbox" id="pc" required>Συμφωνώ να επεξεργαστεί το γραφείο τα στοιχεία μου για το ραντεβού (GDPR)</label>
  <button class="p" style="width:100%;margin-top:8px">Αποστολή και άνοιγμα της εφαρμογής μου</button></form>`}
  </div><p class="small mute" style="margin-top:18px">Δεν είναι υπηρεσία έκτακτης ανάγκης. Σε κίνδυνο καλέστε 112.</p></main>`;
}
AIC.subscribe(() => { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; render(); });
document.addEventListener('click', e => { if (e.target.id === 'again') { sent = false; render(); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const g = id => document.getElementById(id)?.value.trim() || '';
  const c = API.newClientRequest({ name: g('pn'), tel: g('pt'), email: g('pe'), reason: g('pr'), note: g('pw'), prop: { date: g('ppd'), time: g('ppt') } });
  try { sessionStorage.setItem('aic-client', c.id); sessionStorage.setItem('aic-welcome', '1'); } catch (er) { }
  location.href = 'client.html#home';
});
render();
let vid = ''; try { vid = sessionStorage.getItem('aic-visitor') || ''; if (!vid) { vid = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('aic-visitor', vid); } } catch (e) { vid = Math.random().toString(36).slice(2, 10); }
AIC.chatWidget({ title: 'Ρωτήστε μας', channels: () => [{ id: 'visitor:' + vid, label: 'Γραφείο' }], mine: ['visitor'], from: 'visitor', by: () => 'Επισκέπτης', canRead: false, names: { visitor: 'Εγώ', office: 'Γραφείο', agent: 'AI Agent' }, empty: 'Ρωτήστε για ωράριο, τιμές ή πώς κλείνετε ραντεβού.' });
}
