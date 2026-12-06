/* AgentICare — εφαρμογή συνεργατών: παραπέμποντες γιατροί, σχολεία, φορείς */
{
const { API, type, fmtDate, esc, toast, header } = AIC;
const S = () => AIC.S;
const root = document.getElementById('root');
const ST = { new: ['Σε αξιολόγηση', 'w'], accepted: ['Σε λίστα αναμονής', 'o'], declined: ['Δεν έγινε δεκτή', ''] };
function render() {
  const s = S();
  root.innerHTML = header('Εφαρμογή συνεργατών') + `<main class="wrap"><div class="grid2">
  <form class="card" id="rf"><h2 class="sec">Νέα παραπομπή προς ${esc(s.office.name)}</h2><p class="small mute" style="margin:0">${esc(type().n)}. Το AI Agent Triage προτείνει ειδικότητα και προτεραιότητα· το γραφείο αποφασίζει.</p>
  <label class="f" for="rn">Ονοματεπώνυμο</label><input id="rn" required>
  <label class="f" for="rt">Τηλέφωνο</label><input id="rt" type="tel">
  <label class="f" for="rfrom">Παραπέμπων (γιατρός, σχολείο, φορέας)</label><input id="rfrom" required>
  <label class="f" for="rwhy">Λόγος παραπομπής</label><textarea id="rwhy" rows="4" required></textarea>
  <label class="chk small" style="margin-top:8px"><input type="checkbox" id="rc" required>Υπάρχει συναίνεση του ενδιαφερόμενου ή του κηδεμόνα</label>
  <button class="p" style="width:100%;margin-top:8px">Αποστολή στο γραφείο</button></form>
  <div class="card"><h2 class="sec">Παραπομπές</h2>${s.referrals.map(r => `<div class="row"><span><b>${esc(r.name)}</b><div class="small mute">${esc(r.from)} · ${fmtDate(r.date)}</div></span><span class="tag ${ST[r.status][1]}">${ST[r.status][0]}</span></div>`).join('') || '<p class="empty">Καμία παραπομπή.</p>'}
  <p class="small mute">Οι αναφορές προόδου στέλνονται μόνο με συναίνεση του πελάτη.</p></div></div></main>`;
}
AIC.subscribe(() => { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return; render(); });
document.addEventListener('submit', e => {
  e.preventDefault(); const g = id => document.getElementById(id).value.trim();
  API.refer({ name: g('rn'), tel: g('rt'), from: g('rfrom'), reason: g('rwhy') }); toast('Η παραπομπή στάλθηκε στο γραφείο.'); render();
});
render();
let org = ''; try { org = sessionStorage.getItem('aic-org') || ''; } catch (e) { }
AIC.chatWidget({ title: 'Chat με το γραφείο', channels: () => org ? [{ id: 'partner:' + org, label: org }] : [{ id: 'partner:?', label: '' }], needName: () => org ? null : 'Όνομα φορέα, ιατρείου ή σχολείου', setName: n => { org = n; try { sessionStorage.setItem('aic-org', n); } catch (e) { } }, mine: ['partner'], from: 'partner', by: () => org, canRead: false, names: { partner: 'Εμείς', office: 'Γραφείο', agent: 'AI Agent' }, empty: 'Ρωτήστε για την κατάσταση μιας παραπομπής ή οτιδήποτε άλλο.' });
}
