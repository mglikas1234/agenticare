/* AgentICare — κονσόλα admin πλατφόρμας */
{
const { API, TYPES, AGENTS, esc, header, logList } = AIC;
const S = () => AIC.S;
const root = document.getElementById('root');
const DESC = { triage: 'Ταξινομεί νέες παραπομπές και προτείνει προτεραιότητα', intake: 'Στέλνει κωδικό εφαρμογής και έντυπα σε νέους πελάτες', schedule: 'Κλείνει ραντεβού, στέλνει υπενθυμίσεις, γεμίζει κενά', notes: 'Γράφει πρόχειρο SOAP από την υπαγόρευση', progress: 'Παρακολουθεί διάθεση και μετρήσεις, ειδοποιεί για κίνδυνο', billing: 'Ετοιμάζει υποβολές σε φορείς και αποδείξεις', chat: 'Απαντά στο chat για ραντεβού, ωράριο, πληρωμές· όλα τα άλλα στο γραφείο' };
function render() {
  const s = S();
  root.innerHTML = header(s.office.name + ' · ρυθμίσεις AI Agents') + `<main class="wrap"><div class="kpis"><div class="kpi"><strong>${s.staff.length}</strong><span>επαγγελματίες</span></div><div class="kpi"><strong>${s.clients.length}</strong><span>πελάτες</span></div><div class="kpi"><strong>${s.log.filter(l => l.h).length}</strong><span>ενέργειες με ανθρώπινη έγκριση</span></div></div>
  <div class="grid2"><div class="card"><h2 class="sec">AI Agents</h2>${Object.keys(DESC).map(k => `<label class="row" style="cursor:pointer"><span><b>${AGENTS[k]}</b><div class="small mute">${DESC[k]}</div></span><input type="checkbox" data-ag="${k}" ${s.agents[k] ? 'checked' : ''} style="width:44px;height:24px;accent-color:var(--coral)"></label>`).join('')}<p class="small mute">Απενεργοποιημένο AI Agent: η εργασία γίνεται χειροκίνητα από το γραφείο.</p></div>
  <div class="card"><h2 class="sec">Audit log</h2><ul class="log">${logList(40)}</ul></div>
  <div class="card"><h2 class="sec">Είδη γραφείων</h2><table class="stack"><thead><tr><th>Είδος</th><th>Κλίμακα</th><th class="num">Τιμή</th></tr></thead><tbody>${Object.values(TYPES).map(t => `<tr><td>${t.n}</td><td>${t.sc}</td><td class="num">${t.price},00 €</td></tr>`).join('')}</tbody></table></div></div></main>`;
}
AIC.subscribe(render);
document.addEventListener('change', e => { if (e.target.dataset.ag) API.toggleAgent(e.target.dataset.ag, e.target.checked); });
render();
AIC.chatWidget({ title: 'Chat ομάδας', channels: () => [{ id: 'team', label: 'Ομάδα' }], mine: ['office'], from: 'office', by: () => 'Γραμματεία', canRead: true, names: { office: 'Γραφείο', pro: 'Θεραπευτής', agent: 'AI Agent' } });
}
