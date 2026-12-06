/* AgentICare — κοινός πυρήνας: δεδομένα, AI Agents, βοηθητικά UI.
   Τα δεδομένα μένουν στη συσκευή (localStorage) και συγχρονίζονται ανάμεσα στις καρτέλες.
   Στη φάση παραγωγής το ίδιο API δένει σε Firebase. */
(function () {
const KEY = 'agenticare-logohoros-v3';
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const now = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const uid = () => Math.random().toString(36).slice(2, 9);
const DAYS = ['Κυρ', 'Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ'];
const dayName = s => { const [y, m, d] = s.split('-').map(Number); return DAYS[new Date(y, m - 1, d).getDay()]; };
const fmtDate = s => { const [y, m, d] = s.split('-'); return dayName(s) + ' ' + Number(d) + '/' + Number(m); };
const eur = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + ' €';

const TYPES = {
  lgp: { n: 'Κέντρο ειδικών θεραπειών', pro: 'Λογοθεραπεύτρια', sc: 'Στόχοι λόγου %', up: true, price: 35, ex: ['Παιχνίδι λέξεων με εικόνες 10 λεπτά', 'Άσκηση άρθρωσης μπροστά στον καθρέφτη 5 λεπτά', 'Ανάγνωση ιστορίας δυνατά με τον γονιό'] },
  log: { n: 'Γραφείο λογοθεραπείας', pro: 'Λογοθεραπευτής', sc: 'Στόχοι λόγου %', up: true, price: 35, ex: ['Παιχνίδι λέξεων 10 λεπτά', 'Άσκηση άρθρωσης 5 λεπτά', 'Ανάγνωση ιστορίας δυνατά'] },
  erg: { n: 'Γραφείο εργοθεραπείας', pro: 'Εργοθεραπευτής', sc: 'Στόχοι λειτουργικότητας %', up: true, price: 35, ex: ['Άσκηση λεπτής κινητικότητας', 'Δραστηριότητα αισθητηριακής ρύθμισης', 'Ντύσιμο με κουμπιά'] },
  psy: { n: 'Γραφείο ψυχολόγου', pro: 'Ψυχολόγος', sc: 'PHQ-9', up: false, price: 50, ex: ['Άσκηση αναπνοής 5 λεπτά', 'Ημερολόγιο σκέψεων', 'Βόλτα 20 λεπτών'] },
  psi: { n: 'Ιατρείο ψυχιάτρου', pro: 'Ψυχίατρος', sc: 'PHQ-9', up: false, price: 70, ex: ['Λήψη φαρμάκου όπως ορίστηκε', 'Ημερολόγιο ύπνου', 'Ημερολόγιο διάθεσης'] },
  doc: { n: 'Ιατρείο γιατρού', pro: 'Γιατρός', sc: 'Μέτρηση παρακολούθησης', up: false, price: 50, ex: ['Μέτρηση πίεσης το πρωί', 'Λήψη φαρμάκου όπως ορίστηκε', 'Περπάτημα 30 λεπτά'] }
};
const AGENTS = { triage: 'Triage', intake: 'Intake', schedule: 'Ραντεβού', notes: 'Σημειώσεις', progress: 'Πρόοδος', billing: 'Χρεώσεις', chat: 'Συνομιλία', hub: 'Συντονισμός' };
const HOURS = ['10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
const RISK = /αυτοκτον|να πεθάνω|δεν αντέχω|θέλω να τελειώσ|να βλάψω|να εξαφανιστώ/i;

function seed() {
  const wk = d => { while (['Σαβ', 'Κυρ'].includes(dayName(d))) d = addDays(d, 1); return d; };
  const t = wk(today()), S = { v: 1 };
  S.office = { name: 'Λογοχώρος PLUS', type: 'lgp', rooms: ['Αίθουσα λόγου', 'Αίθουσα εργοθεραπείας', 'Αίθουσα συμβουλευτικής'], address: 'Ταϋγέτου 8, Κυψέλη 113 64, Αθήνα', tel: '210 862 0234', email: 'koniari.logo@gmail.com', eopyy: true,
    services: ['Λογοθεραπεία', 'Εργοθεραπεία', 'Θεραπεία σίτισης', 'Ειδική διαπαιδαγώγηση', 'Ψυχοθεραπεία', 'Συμβουλευτική γονέων', 'Δραματοθεραπεία', 'Εποπτείες'] };
  S.staff = [{ id: 's1', name: 'Αθηνά Κόνιαρη', role: 'Λογοθεραπεύτρια', owner: true }, { id: 's2', name: 'Αγγελική Γλύκα', role: 'Λογοθεραπεύτρια', owner: true }, { id: 's3', name: 'Εργοθεραπεύτρια (δοκιμαστική)', role: 'Εργοθεραπεύτρια' }];
  S.clients = [
    { id: 'c1', name: 'Γιώργος Π. (6 ετών)', tel: '694 000 0001', email: 'goneis.p@example.gr', proId: 's1', since: addDays(t, -150), goal: 'Σωστή άρθρωση του /ρ/ και του /σ/ στον αυθόρμητο λόγο', scores: [40, 52, 61, 70], code: '482913', consent: true, payer: 'ΕΟΠΥΥ' },
    { id: 'c2', name: 'Μαρία Κ. (8 ετών)', tel: '697 000 0002', email: 'goneis.k@example.gr', proId: 's3', since: addDays(t, -90), goal: 'Λεπτή κινητικότητα και γραφή με σωστή λαβή', scores: [35, 44, 50], code: '730214', consent: true, payer: 'ΕΟΠΥΥ' },
    { id: 'c3', name: 'Νικόλας Δ. (4 ετών)', tel: '210 000 0003', email: '', proId: 's1', since: addDays(t, -20), goal: 'Διεύρυνση λεξιλογίου και προτάσεις 3-4 λέξεων', scores: [20], code: '115870', consent: true, payer: 'Ιδιώτης' },
    { id: 'c4', name: 'Ελένη Σ. (10 ετών)', tel: '698 000 0004', email: 'goneis.s@example.gr', proId: 's2', since: addDays(t, -60), goal: 'Υποστήριξη σε ειδικές μαθησιακές δυσκολίες στην ανάγνωση', scores: [30, 38], code: '552841', consent: true, payer: 'Ιδιώτης' }
  ];
  S.clients[0].plan = { area: 'Διαταραχή άρθρωσης (/ρ/, /σ/)', long: 'Σωστή άρθρωση του /ρ/ και του /σ/ στον αυθόρμητο λόγο', freq: 2, weeks: 16, start: addDays(t, -150), review: addDays(t, 5), approach: 'Παραδοσιακή αρθρωτική θεραπεία, οπτικά και απτικά ερεθίσματα, παιχνίδι.', family: 'Καθημερινή εξάσκηση 5 λεπτών με τον γονιό, με τις κάρτες της εβδομάδας.', approval: 'approved', approvalUntil: addDays(t, 40), updated: addDays(t, -7), by: 'Αθηνά Κόνιαρη',
    goals: [{ id: 'g1', text: 'Σωστό /σ/ σε μεμονωμένες λέξεις', progress: 100, status: 'achieved' }, { id: 'g2', text: 'Σωστό /ρ/ σε λέξεις', progress: 70, status: 'active' }, { id: 'g3', text: 'Σωστό /ρ/ σε προτάσεις', progress: 30, status: 'active' }, { id: 'g4', text: 'Γενίκευση στον αυθόρμητο λόγο', progress: 0, status: 'active' }] };
  S.clients[1].plan = { area: 'Λεπτή κινητικότητα, γραφή', long: 'Λεπτή κινητικότητα και γραφή με σωστή λαβή', freq: 1, weeks: 12, start: addDays(t, -90), review: addDays(t, -2), approach: 'Δραστηριότητες λεπτής κινητικότητας, αισθητηριακή ρύθμιση, γραφοκινητικά.', family: 'Παιχνίδια με πλαστελίνη και μανταλάκια στο σπίτι.', approval: 'pending', approvalUntil: '', updated: '', by: '',
    goals: [{ id: 'g5', text: 'Σωστή λαβή μολυβιού', progress: 60, status: 'active' }, { id: 'g6', text: 'Γραφή γραμμάτων στη γραμμή', progress: 40, status: 'active' }] };
  S.appts = [
    { id: 'a1', clientId: 'c1', proId: 's1', date: t, time: '16:00', room: 'Αίθουσα λόγου', status: 'booked' },
    { id: 'a2', clientId: 'c2', proId: 's3', date: t, time: '16:00', room: 'Αίθουσα εργοθεραπείας', status: 'booked' },
    { id: 'a3', clientId: 'c4', proId: 's2', date: t, time: '17:00', room: 'Αίθουσα συμβουλευτικής', status: 'booked' },
    { id: 'a4', clientId: 'c3', proId: 's1', date: wk(addDays(t, 1)), time: '17:00', room: 'Αίθουσα λόγου', status: 'booked' },
    { id: 'a5', clientId: 'c1', proId: 's1', date: addDays(t, -7), time: '16:00', room: 'Αίθουσα λόγου', status: 'done' },
    { id: 'a6', clientId: 'c2', proId: 's3', date: addDays(t, -7), time: '16:00', room: 'Αίθουσα εργοθεραπείας', status: 'done' },
    { id: 'a7', clientId: 'c4', proId: 's2', date: addDays(t, -8), time: '17:00', room: 'Αίθουσα συμβουλευτικής', status: 'done' },
    { id: 'a8', clientId: 'c1', proId: 's1', date: addDays(t, 7), time: '16:00', room: 'Αίθουσα λόγου', status: 'booked' }
  ];
  S.payments = [{ id: 'p1', clientId: 'c1', amount: 35, date: addDays(t, -7), how: 'Κάρτα' }];
  S.notes = []; S.diary = []; S.alerts = []; S.messages = [{ id: 'm1', clientId: 'c1', from: 'office', text: 'Καλώς ήρθατε στον Λογοχώρο PLUS. Εδώ βλέπετε τα ραντεβού και τις ασκήσεις του Γιώργου για το σπίτι.', date: addDays(t, -1), time: '18:02' }];
  S.done = {};
  S.referrals = [{ id: 'r1', name: 'Άννα Μ. (5 ετών)', tel: '693 000 1122', from: '12ο Νηπιαγωγείο Κυψέλης', reason: 'Δυσκολία στην κατανόηση οδηγιών και στην έκφραση', priority: 'Κανονική', pro: 'Λογοθεραπεύτρια', status: 'new', date: t }];
  S.waitlist = [{ id: 'w1', name: 'Στέφανος Λ. (7 ετών)', tel: '698 222 3344', source: 'Παραπομπή παιδιάτρου', since: addDays(t, -12) }];
  S.invoices = [];
  S.chats = { team: [{ id: 'tm1', from: 'office', by: 'Γραμματεία', text: 'Καλησπέρα ομάδα! Σήμερα έχουμε 3 συνεδρίες από τις 16:00.', date: t, time: '08:45', read: true }] };
  S.agents = { triage: true, intake: true, schedule: true, notes: true, progress: true, billing: true, chat: true };
  S.log = [{ t: now(), d: t, a: 'hub', text: 'Το AgentICare ξεκίνησε με 6 AI Agents ενεργά.', h: false }];
  return S;
}

const DEFAULT_CHECKIN = { on: true, q: 'Πώς είστε σήμερα;', max: 10, comment: true };
function ensurePlan(c) {
  if (!c.exercises) c.exercises = (TYPES[S.office.type] || TYPES.psy).ex.map((t, i) => ({ id: 'e' + i + c.id, text: t, note: '' }));
  if (!c.checkin) c.checkin = { ...DEFAULT_CHECKIN };
  if (!c.plan) { const pr = c.scores && c.scores.length ? Math.min(100, Math.max(0, Math.round((c.scores.at(-1) || 0)))) : 0;
    c.plan = { area: c.reason || '', long: c.goal || '', freq: 1, weeks: 12, start: c.since || today(), review: addDays(c.since || today(), 84), approach: '', family: '', approval: 'none', approvalUntil: '', updated: '', by: '',
      goals: c.goal && !/Ορίζεται/.test(c.goal) ? [{ id: 'g0' + c.id, text: c.goal, progress: (TYPES[S.office.type] || {}).up ? Math.round(pr / 10) * 10 : 30, status: 'active' }] : [] }; }
}
let S;
function load() { try { const r = localStorage.getItem(KEY); S = r ? JSON.parse(r) : seed(); } catch (e) { S = seed(); } if (S.agents.chat === undefined) S.agents.chat = true; if (!S.chats) S.chats = {}; if (!S.apptReq) S.apptReq = []; S.clients.forEach(ensurePlan); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } subs.forEach(f => f()); }
const subs = [];
load();
window.addEventListener('storage', e => { if (e.key === KEY) { load(); subs.forEach(f => f()); } });

function log(a, text, h) { if (a !== 'hub' && !S.agents[a]) return; S.log.unshift({ t: now(), d: today(), a, text, h: !!h }); S.log = S.log.slice(0, 200); }
const C = id => S.clients.find(c => c.id === id);
const chatName = ch => ch === 'team' ? 'Ομάδα' : ch.startsWith('partner:') ? ch.slice(8) : 'Επισκέπτης ιστοσελίδας ' + ch.slice(-4);
const P = id => S.staff.find(s => s.id === id);
const type = () => TYPES[S.office.type];
const isCenter = () => S.staff.length > 1;

function freeSlots(proId, days = 10) {
  const out = [], t = today();
  for (let i = 0; i < days; i++) {
    const d = addDays(t, i), dn = dayName(d);
    if (dn === 'Σαβ' || dn === 'Κυρ') continue;
    for (const h of HOURS) {
      if (i === 0 && h <= now()) continue;
      if (S.appts.some(a => a.date === d && a.time === h && a.proId === proId && a.status === 'booked')) continue;
      out.push({ date: d, time: h });
    }
  }
  return out;
}
function balance(cid) {
  const charged = S.appts.filter(a => a.clientId === cid && a.status === 'done').length * type().price;
  const paid = S.payments.filter(p => p.clientId === cid).reduce((s, p) => s + p.amount, 0);
  return charged - paid;
}

const API = {
  setType(k) { S.office.type = k; S.staff[0].role = TYPES[k].pro; log('hub', `Το γραφείο ρυθμίστηκε ως «${TYPES[k].n}».`); save(); },
  setOfficeName(n) { S.office.name = n; save(); },
  addStaff(name, role) { const was = S.staff.length; S.staff.push({ id: uid(), name, role }); log('hub', was === 1 ? `${name} (${role}) μπήκε στην ομάδα: το γραφείο έγινε κέντρο θεραπείας.` : `${name} (${role}) μπήκε στο κέντρο.`); save(); },
  addClient(o) {
    const c = { id: uid(), name: o.name, tel: o.tel || '', email: o.email || '', proId: o.proId || S.staff[0].id, since: today(), goal: o.goal || 'Ορίζεται στην πρώτη συνεδρία', scores: [], code: String(100000 + Math.floor(Math.random() * 900000)), consent: !!o.consent };
    ensurePlan(c); S.clients.push(c);
    log('intake', `Νέος πελάτης ${c.name}: στάλθηκε σύνδεσμος εφαρμογής με κωδικό ${c.code} και έντυπα συναίνεσης.`);
    save(); return c;
  },
  updateClient(id, o) { Object.assign(C(id), o); save(); },
  book(clientId, date, time, by) {
    const c = C(clientId); const used = S.appts.filter(a => a.date === date && a.time === time && a.status === 'booked').map(a => a.room);
    const room = S.office.rooms.find(r => !used.includes(r)) || S.office.rooms[0];
    S.appts.push({ id: uid(), clientId, proId: c.proId, date, time, room, status: 'booked' });
    log('schedule', `Ραντεβού ${fmtDate(date)} ${time} για ${c.name} (${by}). Υπενθύμιση SMS 24 ώρες πριν.`);
    save();
  },
  cancel(apptId, by) {
    const a = S.appts.find(x => x.id === apptId); a.status = 'cancelled';
    log('schedule', `Ακύρωση ${fmtDate(a.date)} ${a.time} (${C(a.clientId).name}, ${by}).` + (S.waitlist.length ? ` Προτείνεται το κενό στον/στην ${S.waitlist[0].name} από τη λίστα αναμονής.` : ''), S.waitlist.length > 0);
    save();
  },
  complete(apptId, status) { const a = S.appts.find(x => x.id === apptId); a.status = status; if (status === 'noshow') log('schedule', `Δεν προσήλθε: ${C(a.clientId).name}. Στάλθηκε μήνυμα για νέο ραντεβού.`); save(); },
  pay(clientId, amount, how) { S.payments.push({ id: uid(), clientId, amount, date: today(), how }); log('billing', `Πληρωμή ${eur(amount)} από ${C(clientId).name} (${how}). Στάλθηκε απόδειξη.`); save(); },
  diary(clientId, mood, text) {
    S.diary.unshift({ id: uid(), clientId, date: today(), time: now(), mood, text, max: (C(clientId).checkin || {}).max || 10, q: (C(clientId).checkin || {}).q || '' });
    log('progress', `Νέα απάντηση στην ερώτηση ημέρας: ${mood}/${(C(clientId).checkin || {}).max || 10} από ${C(clientId).name}.`);
    const mx = (C(clientId).checkin || {}).max || 10; if (mood <= Math.max(1, Math.round(mx * 0.2)) || RISK.test(text)) { S.alerts.unshift({ id: uid(), clientId, date: today(), time: now(), why: `Απάντηση ${mood}/${(C(clientId).checkin || {}).max || 10}` + (text ? ` · «${text.slice(0, 90)}»` : ''), status: 'open' }); log('progress', `Ειδοποίηση κινδύνου στον θεραπευτή για ${C(clientId).name}. Το AI Agent δεν απαντά κλινικά.`, true); }
    save();
  },
  ackAlert(id, by) { const a = S.alerts.find(x => x.id === id); a.status = 'ack'; a.by = by; log('hub', `${by} ανέλαβε την ειδοποίηση για ${C(a.clientId).name}.`); save(); },
  addExercise(clientId, text, note, by) { const c = C(clientId); c.exercises.push({ id: uid(), text, note: note || '' }); log('hub', `${by} όρισε νέα άσκηση για ${c.name}: «${text}».`); save(); },
  removeExercise(clientId, exId) { const c = C(clientId); c.exercises = c.exercises.filter(e => e.id !== exId); save(); },
  setCheckin(clientId, o, by) { const c = C(clientId); c.checkin = { ...c.checkin, ...o }; log('hub', `${by} ${c.checkin.on ? 'όρισε την ερώτηση ημέρας «' + c.checkin.q + '» (κλίμακα 1–' + c.checkin.max + ')' : 'απενεργοποίησε την ερώτηση ημέρας'} για ${c.name}.`); save(); },
  savePlan(clientId, o, by) { const c = C(clientId); c.plan = { ...c.plan, ...o, updated: today(), by }; if (o.long) c.goal = o.long; log('hub', `${by} ενημέρωσε το πλάνο θεραπείας του/της ${c.name}.`); save(); },
  addGoal(clientId, text, by) { const c = C(clientId); c.plan.goals.push({ id: uid(), text, progress: 0, status: 'active' }); c.plan.updated = today(); c.plan.by = by; log('hub', `${by} πρόσθεσε στόχο στο πλάνο του/της ${c.name}: «${text}».`); save(); },
  updateGoal(clientId, gid, o) { const g = C(clientId).plan.goals.find(x => x.id === gid); Object.assign(g, o); if (o.progress === 100 && g.status === 'active') g.status = 'achieved'; if (o.status === 'achieved') { g.progress = 100; log('progress', `Επιτεύχθηκε στόχος για ${C(clientId).name}: «${g.text}».`); } save(); },
  removeGoal(clientId, gid) { const c = C(clientId); c.plan.goals = c.plan.goals.filter(g => g.id !== gid); save(); },
  toggleDone(clientId, i) { const k = clientId + '|' + today(); const arr = S.done[k] || []; S.done[k] = arr.includes(i) ? arr.filter(x => x !== i) : [...arr, i]; save(); },
  doneToday(clientId) { return S.done[clientId + '|' + today()] || []; },
  addScore(clientId, v) { C(clientId).scores.push(v); log('progress', `Νέα μέτρηση ${type().sc}: ${v} για ${C(clientId).name}.`); save(); },
  draftNote(clientId, proId, text) {
    const c = C(clientId), t = type(); const last = c.scores.at(-1);
    const soap = `S (υποκειμενικά): ${text}\nO (αντικειμενικά): ${t.sc} τελευταία μέτρηση ${last ?? '—'}.\nA (εκτίμηση): συμπληρώνεται από τον θεραπευτή.\nP (πλάνο): ${c.plan && c.plan.goals.filter(g => g.status === 'active').length ? 'συνέχεια στους στόχους: ' + c.plan.goals.filter(g => g.status === 'active').map(g => g.text).join('· ') + '. ' : ''}${(c.exercises[0] || {}).text || 'ασκήσεις για το σπίτι'}· επόμενη συνεδρία σε 1 εβδομάδα.`;
    S.notes.unshift({ id: uid(), clientId, proId, date: today(), text, soap, status: 'draft' });
    log('notes', `Πρόχειρο SOAP για ${c.name}, περιμένει υπογραφή.`, true); save();
  },
  editNote(id, soap) { S.notes.find(n => n.id === id).soap = soap; save(); },
  signNote(id, by) { const n = S.notes.find(x => x.id === id); n.status = 'signed'; n.by = by; log('hub', `Η σημείωση για ${C(n.clientId).name} υπογράφηκε από ${by}.`); save(); },
  message(clientId, from, text, by) {
    S.messages.push({ id: uid(), clientId, from, by: by || '', text, date: today(), time: now(), read: from !== 'client' });
    if (from !== 'client') { S.messages.forEach(m => { if (m.clientId === clientId && m.from === 'client') m.read = true; }); save(); return; }
    const c = C(clientId);
    if (RISK.test(text)) {
      S.alerts.unshift({ id: uid(), clientId, date: today(), time: now(), why: `Μήνυμα στο chat · «${text.slice(0, 90)}»`, status: 'open' });
      if (S.agents.chat) S.messages.push({ id: uid(), clientId, from: 'agent', text: 'Σας ευχαριστούμε που μας το είπατε. Ο θεραπευτής σας ειδοποιήθηκε τώρα. Αν κινδυνεύετε, καλέστε αμέσως 1018 (Γραμμή Παρέμβασης για την Αυτοκτονία), 166 ή 112.', date: today(), time: now(), read: true });
      log('chat', `Ανησυχητικό μήνυμα από ${c.name}: ειδοποιήθηκε ο θεραπευτής, στάλθηκαν γραμμές βοήθειας.`, true); save(); return;
    }
    if (!S.agents.chat) { log('hub', `Νέο μήνυμα από ${c.name}.`); save(); return; }
    let reply = null; const t = text.toLowerCase();
    const nx = S.appts.filter(a => a.clientId === clientId && a.status === 'booked' && a.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    if (/ακυρ|αλλαγ|μεταφ/.test(t)) reply = 'Μπορείτε να ακυρώσετε ραντεβού από την ενότητα «Ραντεβού». Για αλλαγή, στείλτε νέο αίτημα και το γραφείο θα σας ορίσει άλλη ώρα.';
    else if (/ραντεβ|πότε|επόμεν/.test(t)) reply = (nx ? `Το επόμενο ραντεβού σας είναι ${fmtDate(nx.date)} στις ${nx.time}.` : 'Δεν έχετε κλεισμένο ραντεβού.') + ' Για νέο ραντεβού στείλτε αίτημα από την ενότητα «Ραντεβού» και το γραφείο θα σας ορίσει ημέρα και ώρα.';
    else if (/ωράρ|ώρες|ανοιχτ|διεύθυν|πού είστε/.test(t)) reply = `${S.office.eopyy ? 'Συνεργαζόμαστε με τον ΕΟΠΥΥ. ' : ''}Το ${S.office.name} βρίσκεται ${S.office.address ? 'στην ' + S.office.address : ''} και δέχεται κατόπιν ραντεβού. Τηλέφωνο ${S.office.tel || ''}.`;
    else if (/πληρ|υπόλοιπ|χρωστ|κόστος|τιμή|απόδειξ/.test(t)) reply = `Το υπόλοιπό σας είναι ${eur(balance(clientId))}. Η συνεδρία κοστίζει ${eur(type().price)} και πληρώνεται στο γραφείο με κάρτα ή μετρητά.`;
    if (reply) { S.messages.push({ id: uid(), clientId, from: 'agent', text: reply, date: today(), time: now(), read: true }); S.messages.forEach(m => { if (m.clientId === clientId && m.from === 'client') m.read = true; }); log('chat', `Απάντησε σε ${c.name} για απλό θέμα (ραντεβού, ωράριο ή πληρωμή).`); }
    else { S.messages.push({ id: uid(), clientId, from: 'agent', text: 'Το μήνυμά σας πέρασε στο γραφείο και θα σας απαντήσει σύντομα. Για επείγοντα καλέστε 166 ή 112.', date: today(), time: now(), read: true }); log('chat', `Μήνυμα από ${c.name} περιμένει απάντηση από το γραφείο.`, true); }
    save();
  },
  chat(ch, from, by, text) {
    const list = S.chats[ch] = S.chats[ch] || [];
    list.push({ id: uid(), from, by: by || '', text, date: today(), time: now(), read: from === 'office' });
    if (from === 'office') { list.forEach(m => m.read = true); save(); return; }
    const say = t => list.push({ id: uid(), from: 'agent', by: '', text: t, date: today(), time: now(), read: true });
    const lt = text.toLowerCase(), kind = ch.split(':')[0];
    if (kind === 'visitor' || kind === 'partner') {
      if (RISK.test(text)) { if (S.agents.chat) say('Αν εσείς ή κάποιος άλλος κινδυνεύει τώρα, καλέστε αμέσως 112, 166 ή 1018 (Γραμμή Παρέμβασης για την Αυτοκτονία). Ειδοποίησα και το γραφείο.'); log('chat', `Ανησυχητικό μήνυμα στο chat (${chatName(ch)}): ειδοποιήθηκε το γραφείο.`, true); save(); return; }
      if (S.agents.chat) {
        let r = null;
        if (kind === 'partner' && /κατάστ|παραπομπ|τι έγινε|νέα/.test(lt)) { const mine = S.referrals.filter(x => x.from.toLowerCase().includes(by.toLowerCase()) || by.toLowerCase().includes(x.from.toLowerCase())); r = mine.length ? 'Οι παραπομπές σας: ' + mine.map(x => `${x.name}: ${x.status === 'new' ? 'σε αξιολόγηση' : x.status === 'accepted' ? 'σε λίστα αναμονής' : 'δεν έγινε δεκτή'}`).join(' · ') : 'Δεν βρήκα παραπομπές με αυτό το όνομα φορέα. Το γραφείο θα σας απαντήσει.'; }
        else if (/ωράρ|ώρες|ανοιχτ/.test(lt)) r = `Το ${S.office.name} δέχεται κατόπιν ραντεβού. Τηλέφωνο ${S.office.tel || ''}.`;
        else if (/τιμ|κοστ|πόσο|ευρώ|εοπυυ/.test(lt)) r = `Η συνεδρία κοστίζει ${eur(type().price)}. Για ΕΟΠΥΥ χρειάζεται παραπεμπτικό· το γραφείο σας εξηγεί τη διαδικασία.`;
        else if (kind === 'visitor' && /ραντεβ|κλείσ|συνάντ/.test(lt)) r = 'Συμπληρώστε τη φόρμα «Αίτημα ραντεβού» σε αυτή τη σελίδα και το γραφείο θα σας καλέσει για την πρώτη συνάντηση.';
        say(r || 'Το μήνυμά σας πέρασε στο γραφείο και θα σας απαντήσει εδώ σύντομα.');
        log('chat', r ? `Απάντησε σε ${chatName(ch)} για απλό θέμα.` : `Μήνυμα από ${chatName(ch)} περιμένει απάντηση από το γραφείο.`, !r);
      }
    } else if (from !== 'office') log('hub', `Νέο μήνυμα ομάδας από ${by}.`);
    save();
  },
  requestAppt(clientId, note, prop) {
    S.apptReq.unshift({ id: uid(), clientId, note, prop: prop && prop.date ? prop : null, date: today(), time: now(), status: 'new' });
    log('schedule', `Αίτημα ραντεβού από ${C(clientId).name}` + (prop && prop.date ? ` με πρόταση ${fmtDate(prop.date)}${prop.time ? ' ' + prop.time : ''}` : '') + '. Το γραφείο ορίζει θεραπευτή και επιβεβαιώνει.', true); save();
  },
  newClientRequest(o) {
    const c = API.addClient({ name: o.name, tel: o.tel, email: o.email, consent: true, goal: 'Ορίζεται μετά την πρώτη αξιολόγηση' });
    c.reason = o.reason; c.isNew = true;
    S.messages.push({ id: uid(), clientId: c.id, from: 'office', by: '', text: `Καλώς ήρθατε στο ${S.office.name}! Λάβαμε το αίτημά σας και θα σας ορίσουμε σύντομα ημέρα, ώρα και θεραπευτή. Ο κωδικός της εφαρμογής σας είναι ${c.code}.`, date: today(), time: now(), read: true });
    API.requestAppt(c.id, o.reason + (o.note ? ' · ' + o.note : ''), o.prop);
    log('intake', `Νέος πελάτης από την ιστοσελίδα: ${c.name}. Δημιουργήθηκε αμέσως η εφαρμογή του με κωδικό ${c.code}.`);
    save(); return c;
  },
  scheduleReq(id, proId, date, time) {
    const r = S.apptReq.find(x => x.id === id), c = C(r.clientId); r.status = 'done'; c.proId = proId; c.isNew = false;
    const used = S.appts.filter(a => a.date === date && a.time === time && a.status === 'booked').map(a => a.room);
    const room = S.office.rooms.find(x => !used.includes(x)) || S.office.rooms[0];
    S.appts.push({ id: uid(), clientId: r.clientId, proId, date, time, room, status: 'booked' });
    S.messages.push({ id: uid(), clientId: r.clientId, from: 'office', by: '', text: `Το ραντεβού σας ορίστηκε: ${fmtDate(date)} στις ${time} με ${P(proId).name}. Θα λάβετε υπενθύμιση την προηγούμενη μέρα.`, date: today(), time: now(), read: true });
    log('schedule', `Ορίστηκε ραντεβού ${fmtDate(date)} ${time} για ${c.name} με ${P(proId).name}. Ενημερώθηκε ο πελάτης.`); save();
  },
  chatRead(ch) { (S.chats[ch] || []).forEach(m => m.read = true); save(); },
  markRead(clientId) { S.messages.forEach(m => { if (m.clientId === clientId && m.from === 'client') m.read = true; }); save(); },
  refer(o) {
    const urgent = RISK.test(o.reason) || /επείγ|οξύ|κρίση/i.test(o.reason);
    S.referrals.unshift({ id: uid(), name: o.name, tel: o.tel, from: o.from, reason: o.reason, priority: urgent ? 'Επείγον' : 'Κανονική', pro: type().pro, status: 'new', date: today() });
    log('triage', `Νέα παραπομπή ${o.name} από ${o.from}: πρόταση ${type().pro}, προτεραιότητα ${urgent ? 'επείγουσα' : 'κανονική'}.`, true); save();
  },
  publicRequest(o) {
    S.referrals.unshift({ id: uid(), name: o.name, tel: o.tel, from: 'Ιστοσελίδα γραφείου', reason: o.reason + (o.when ? ` · Σχόλιο: ${o.when}` : ''), priority: RISK.test(o.reason) ? 'Επείγον' : 'Κανονική', pro: o.pro || type().pro, status: 'new', date: today() });
    log('triage', `Αίτημα ραντεβού από την ιστοσελίδα: ${o.name}. Στάλθηκε επιβεβαίωση λήψης με SMS.`, true); save();
  },
  acceptRef(id) { const r = S.referrals.find(x => x.id === id); r.status = 'accepted'; S.waitlist.push({ id: uid(), name: r.name, tel: r.tel, source: r.from, since: today() }); log('triage', `Επιβεβαιώθηκε η παραπομπή ${r.name}: μπήκε στη λίστα αναμονής.`); save(); },
  declineRef(id) { const r = S.referrals.find(x => x.id === id); r.status = 'declined'; log('triage', `Η παραπομπή ${r.name} δεν έγινε δεκτή· ενημερώθηκε ο φορέας.`); save(); },
  fromWait(id) {
    const w = S.waitlist.find(x => x.id === id); S.waitlist = S.waitlist.filter(x => x.id !== id);
    const c = API.addClient({ name: w.name, tel: w.tel, consent: true }); const s = freeSlots(c.proId)[0];
    if (s) API.book(c.id, s.date, s.time, 'από λίστα αναμονής'); return c;
  },
  draftInvoices() {
    const month = today().slice(0, 7); let n = 0;
    S.clients.forEach(c => {
      const sess = S.appts.filter(a => a.clientId === c.id && a.status === 'done' && a.date.slice(0, 7) <= month).length;
      if (!sess || S.invoices.some(i => i.clientId === c.id && i.month === month)) return;
      S.invoices.push({ id: uid(), clientId: c.id, month, sessions: sess, amount: sess * type().price, payer: c.payer || 'ΕΟΠΥΥ', status: 'draft' }); n++;
    });
    log('billing', n ? `Ετοιμάστηκαν ${n} πρόχειρες υποβολές μήνα, περιμένουν έγκριση.` : 'Δεν υπάρχουν νέες συνεδρίες για υποβολή.', n > 0); save();
  },
  approveInvoice(id) { const i = S.invoices.find(x => x.id === id); i.status = 'sent'; log('billing', `Υποβολή ${eur(i.amount)} σε ${i.payer} για ${C(i.clientId).name} μετά από έγκριση.`); save(); },
  toggleAgent(k, on) { S.agents[k] = on; S.log.unshift({ t: now(), d: today(), a: 'hub', text: `AI Agent ${AGENTS[k]} ${on ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'}.`, h: false }); save(); },
  reset() { S = seed(); S.clients.forEach(ensurePlan); save(); }
};

/* ---------- βοηθητικά UI ---------- */
const PRO_COLORS = ['#e8604c', '#7fb8d9', '#c2453a', '#f5b83d', '#16224a', '#8a6fd1'];
const proColor = id => PRO_COLORS[Math.max(0, S.staff.findIndex(m => m.id === id)) % PRO_COLORS.length];
function weekGrid(start, proId, attr, legend) {
  const days = [...Array(7)].map((_, i) => addDays(start, i)), t = today();
  const appts = S.appts.filter(a => a.status !== 'cancelled' && (!proId || a.proId === proId));
  const leg = legend && !proId ? `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px">${S.staff.map(m => `<span class="small" style="display:inline-flex;align-items:center;gap:6px"><i style="width:12px;height:12px;border-radius:4px;background:${proColor(m.id)}"></i>${esc(m.name)}</span>`).join('')}</div>` : '';
  return leg + `<div class="scroll"><table style="min-width:760px;table-layout:fixed"><thead><tr><th style="width:64px">Ώρα</th>${days.map(d => `<th${d === t ? ' style="color:var(--coral)"' : ''}>${fmtDate(d)}</th>`).join('')}</tr></thead><tbody>
  ${HOURS.map(h => `<tr><td class="small mute">${h}</td>${days.map(d => { const wk = ['Σαβ', 'Κυρ'].includes(dayName(d)); const a = appts.filter(x => x.date === d && x.time === h);
    return `<td style="${wk ? 'background:var(--bg)' : ''}">${a.map(x => `<button class="s" style="width:100%;justify-content:flex-start;margin-bottom:4px;border-left:4px solid ${proColor(x.proId)};${x.status === 'done' ? 'opacity:.55' : ''}" ${attr}="${x.clientId}" title="${esc(C(x.clientId)?.name)} · ${esc(P(x.proId)?.name)} · ${esc(x.room)}">${esc((C(x.clientId)?.name || '').split(' ')[0])}${!proId && S.staff.length > 1 ? ' · ' + esc((P(x.proId)?.name || '').split(' ').pop()) : ''}</button>`).join('') || (proId && !wk && !(d === t && h <= now()) && d >= t ? '<span class="small" style="color:var(--ok)">ελεύθερο</span>' : '')}</td>`; }).join('')}</tr>`).join('')}
  </tbody></table></div>`;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg) { document.querySelectorAll('.toast').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function header(sub, navHtml) {
  return `<header class="top"><div class="in"><a class="brand" href="index.html" title="Αρχική σελίδα"><img src="logo.svg" alt="AIC"><span><b>Agent<i>I</i>Care</b><small>${esc(sub)} · <span style="background:#e8604c;color:#fff;border-radius:6px;padding:0 6px">Επίδειξη</span></small></span></a>${navHtml || ''}</div></header>`;
}
function bubbles(list, side, names) {
  return list.map(m => { const mine = side.includes(m.from); const who = names[m.from] + (m.by ? ' · ' + m.by : '');
    return `<div style="display:flex;justify-content:${mine ? 'flex-end' : 'flex-start'};margin:6px 0"><div style="max-width:82%;padding:8px 12px;border-radius:14px;${mine ? 'background:var(--coral);color:#fff' : m.from === 'agent' ? 'background:light-dark(#e6f1f8,#1b2d45);border:1px solid var(--sky)' : 'background:var(--bg)'}"><div style="font-size:12px;font-weight:600;opacity:.8">${esc(who)}</div>${esc(m.text)}<div style="font-size:12px;opacity:.7;text-align:right">${fmtDate(m.date)} ${m.time}</div></div></div>`; }).join('');
}
function chatWidget(opts) {
  const box = document.createElement('div'); document.body.appendChild(box);
  let open = false, ch = null;
  const st = `<style>.cw-btn{position:fixed;right:18px;bottom:18px;z-index:7;border-radius:99px;background:var(--coral);color:#fff;border:0;min-height:52px;padding:0 20px;box-shadow:0 10px 30px -10px #0b1433}.cw{position:fixed;right:18px;bottom:82px;z-index:7;width:min(380px,calc(100vw - 36px));max-height:min(560px,calc(100vh - 110px));display:flex;flex-direction:column;background:var(--paper);border:1px solid var(--line);border-radius:18px;box-shadow:0 20px 50px -20px #0b1433;overflow:hidden}.cw header{background:var(--blue);color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px}.cw .th{flex:1;overflow:auto;padding:8px 12px;min-height:200px}.cw form{display:flex;gap:6px;padding:10px;border-top:1px solid var(--line)}</style>`;
  function draw() {
    const chans = opts.channels(); if (!ch || !chans.some(c => c.id === ch)) ch = chans[0]?.id;
    const unread = chans.reduce((n, c) => n + (S.chats[c.id] || []).filter(m => !opts.mine.includes(m.from) && !m.read && m.from !== 'agent').length, 0);
    const a = document.activeElement; if (open && a && box.contains(a) && a.tagName === 'INPUT') return;
    const need = opts.needName && opts.needName();
    const list = ch ? (S.chats[ch] || []) : [];
    box.innerHTML = st + `<button class="cw-btn" data-cw="toggle" aria-expanded="${open}">${open ? 'Κλείσιμο' : 'Chat'}${!open && unread ? ` (${unread})` : ''}</button>` + (open ? `<section class="cw" role="dialog" aria-label="Chat"><header><b>${esc(opts.title)}</b>${chans.length > 1 ? `<select data-cw="ch" style="width:auto;background:#24316a;color:#fff;border-color:#3a4a8c;padding:6px 8px">${chans.map(c => `<option value="${c.id}" ${c.id === ch ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>` : ''}</header>
      ${need ? `<form data-cw="name" style="flex-direction:column;border:0"><label class="f" for="cwn">${esc(need)}</label><input id="cwn" required><button class="p">Συνέχεια</button></form>` :
      `<div class="th" id="cwth">${bubbles(list, opts.mine, opts.names) || `<p class="empty">${esc(opts.empty || 'Γράψτε μας.')}</p>`}</div><form data-cw="send"><label for="cwt" style="position:absolute;left:-9999px">Μήνυμα</label><input id="cwt" required placeholder="Μήνυμα" autocomplete="off"><button class="p s">Αποστολή</button></form>`}</section>` : '');
    const th = box.querySelector('#cwth'); if (th) th.scrollTop = th.scrollHeight;
    if (open && ch && list.some(m => !opts.mine.includes(m.from) && !m.read) && opts.canRead) setTimeout(() => API.chatRead(ch), 0);
  }
  box.addEventListener('click', e => { const b = e.target.closest('[data-cw="toggle"]'); if (b) { open = !open; draw(); if (open) box.querySelector('#cwt,#cwn')?.focus(); } });
  box.addEventListener('change', e => { if (e.target.dataset.cw === 'ch') { ch = e.target.value; draw(); } });
  box.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); const f = e.target;
    if (f.dataset.cw === 'name') { opts.setName(box.querySelector('#cwn').value.trim()); ch = null; draw(); box.querySelector('#cwt')?.focus(); }
    if (f.dataset.cw === 'send') { const t = box.querySelector('#cwt').value.trim(); if (!t) return; API.chat(ch, opts.from, opts.by(), t); draw(); box.querySelector('#cwt')?.focus(); } }, true);
  subs.push(draw); draw();
}
function logList(n = 25) { return S.log.slice(0, n).map(l => `<li class="${l.h ? 'h' : ''}"><b>${l.t} · AI Agent ${esc(AGENTS[l.a])}</b>${esc(l.text)}</li>`).join(''); }
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.documentElement, { childList: true, subtree: true });

window.AIC = { RISK, HOURS, get S() { return S; }, API, TYPES, AGENTS, C, P, type, isCenter, freeSlots, balance, today, addDays, fmtDate, dayName, eur, esc, toast, header, logList, bubbles, chatWidget, weekGrid, proColor, chatName, subscribe: f => subs.push(f), now };
})();
