// App screens, progress and quizzes. Everything about the topic comes from data.js.
const DOMS = Object.fromEntries(TOPIC.areas.map(a => [a.id, a.name])), WEIGHT = Object.fromEntries(TOPIC.areas.map(a => [a.id, a.weight]));
const ORDER = TOPIC.areas.map(a => a.id), KEY = 'study:' + TOPIC.slug, DAY = 864e5, EX = TOPIC.exam, G = TOPIC.game, goalT = `${TOPIC.goal.overall}% overall${ORDER.length > 1 ? ` and no area under ${TOPIC.goal.area}%` : ''}`;
const $ = s => document.querySelector(s), app = $('#app');
// Formulas are turned into MathML when the app is built; text holds only a short marker for each one.
const unmath = s => String(s).replace(/(\(?)\uE000(\w+)\uE001([.,;:?!)]*)/g, (m, a, k, b) => a || b ? `<n-b>${a}${MATH[k] || ''}${b}</n-b>` : MATH[k] || '');
const esc = s => unmath(String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'));
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / DAY);
const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const CARDS = LESSONS.flatMap(l => l.terms.map(([t, d]) => ({ t, d, l: l.id, dom: l.d })));
const BANK = LESSONS.flatMap(l => l.q.map((q, i) => ({ id: l.id + '.' + i, d: l.d, q: q[0], a: q[1], why: q[2], l: l.id })));
const few = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ---------- saved progress ----------
const blank = () => ({ v: 1, done: {}, cards: {}, miss: {}, ex: [], hands: {}, exam: '', run: null, sc: {}, seen: {}, dr: {}, day: {}, plan: null, pace: null, mix: {}, rq: null, ir: {}, sort: {}, shift: null, upd: 0 });
let S = blank();
const clean = o => o && typeof o === 'object' && o.v === 1 && ['done', 'cards', 'miss', 'hands'].every(k => o[k] && typeof o[k] === 'object') && Array.isArray(o.ex) ? { ...blank(), ...o } : null;
try { S = clean(JSON.parse(localStorage.getItem(KEY))) || S; } catch { }
if (S.run && !TESTS.some(e => e.id === S.run.id)) S.run = null;
function save() {
  S.upd = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('This phone is blocking saved progress'); }
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => t.className = '', 2400); }

// ---------- small text format for lessons ----------
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
const yt = u => (u.match(/youtube\.com\/watch\?v=([\w-]{11})/) || [])[1];
// An installed iPhone app opens web links in a small browser sheet, so hand videos to the YouTube app directly.
addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-yt]'); if (!a || !navigator.standalone) return;
  e.preventDefault(); if (!a.nextElementSibling || !a.nextElementSibling.classList.contains('ytw')) a.insertAdjacentHTML('afterend', `<p class="dim ytw">Didn’t open? <a href="${a.href}" target="_blank" rel="noopener">Watch it in the browser</a></p>`);
  location.href = 'youtube://www.youtube.com/watch?v=' + a.dataset.yt;
});
function prose(src, figs = []) {
  let h = '', mode = ''; const set = m => { if (mode !== m) { h += { ul: '</ul>', ol: '</ol>', dl: '</dl>' }[mode] || ''; h += { ul: '<ul>', ol: '<ol>', dl: '<dl class="pic">' }[m] || ''; mode = m; } };
  for (const raw of src.split('\n')) {
    const s = raw.trim(); let m;
    if (!s) set('');
    else if (s.startsWith('## ')) { set(''); h += `<h2>${inl(s.slice(3))}</h2>`; }
    else if (m = s.match(/^@(\d+)$/)) { set(''); const [k, ...a] = figs[m[1]]; h += F[k](...a); }
    else if (s.startsWith('? ')) { set(''); const [q, a] = s.slice(2).split(' || '); h += `<details class="think"><summary><strong>Stop and think</strong>${inl(q)}<span>Show the answer</span></summary><p>${inl(a)}</p></details>`; }
    else if (s.startsWith('! ')) { set(''); h += `<div class="tip"><strong>${esc(TOPIC.tip)}</strong>${inl(s.slice(2))}</div>`; }
    else if (s.startsWith('> ')) { set(''); h += `<blockquote>${inl(s.slice(2))}</blockquote>`; }
    else if (s.startsWith('- ')) { set('ul'); h += `<li>${inl(s.slice(2))}</li>`; }
    else if (m = s.match(/^([^|]{1,80}) \| (.+)$/)) { set('dl'); h += `<div><span><dt>${inl(m[1])}</dt><dd>${inl(m[2])}</dd></span></div>`; }
    else if (m = s.match(/^\d+\. (.+)$/)) { set('ol'); h += `<li>${inl(m[1])}</li>`; }
    else if (/^\uE000\w+\uE001$/.test(s)) { set(''); h += `<div class="eq">${esc(s)}</div>`; }
    else { set(''); h += `<p>${inl(s)}</p>`; }
  }
  set(''); return h;
}

// ---------- pieces ----------
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { alert: svg('<path d="M12 4 3 19h18zM12 10v4M12 16.800v.2"/>'), mix: svg('<path d="M3 7h3c5 0 6 10 11 10h4M3 17h3c2 0 3.300-1.600 4.500-3.500M13.500 9.500C14.500 8 15.500 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'), today: svg('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'), lessons: svg('<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>'), cards: svg('<rect x="3" y="7" width="13" height="13" rx="3"/><path d="M8 4h9a3 3 0 0 1 3 3v9"/>'), game: svg('<circle cx="7" cy="7" r="3.5"/><path d="M17 3.5 20.5 7 17 10.5 13.5 7zM4 14h6v6H4z"/><path d="m17 13.5 3.5 6.5h-7z"/>'), practice: svg('<path d="M9 5H5v16h14V5h-4M9 3h6v4H9zM8.500 14l2.500 2.500 4.500-5"/>'), ok: svg('<path d="m5 13 4 4L19 7"/>'), play: svg('<path d="M8 5v14l11-7z" fill="currentColor"/>'), todo: svg('<circle cx="12" cy="12" r="8"/>'), chart: svg('<path d="M5 20V10M12 20V4M19 20v-7"/>'), bolt: svg('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'), info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500v.1"/>'), gear: svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>') };
const head = (t, sub = '', back = '') => `<header>${back ? `<button class="back" data-a="go" data-v="${back}">‹ Back</button>` : ''}<h1>${esc(t)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</header>`;
const row = (href, ic, t, s, end = '', on = false) => `<a class="row" href="#${href}"><span class="ic${on ? ' on' : ''}">${ic}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="end">${end}</span></a>`;
const ordered = ORDER.flatMap(d => LESSONS.filter(l => l.d === d));
const nextLesson = () => ordered.find(l => !S.done[l.id]);
const due = () => CARDS.filter(c => S.cards[c.t] ? S.cards[c.t][1] <= today() : S.done[c.l]);

// ---------- scores ----------
// S.sc keeps the last 40 results per area as 1s and 0s. Repeats on the same day don't count.
const mark = (d, ok) => S.sc[d] = ((S.sc[d] || '') + (ok ? 1 : 0)).slice(-40);
function record(q, ok) { const p = S.seen[q.id]; if (!p || p[1] !== today()) mark(q.d, ok); S.seen[q.id] = [(p?.[0] || 0) + 1, today(), ok ? 1 : 0]; }
const score = d => { const s = S.sc[d] || ''; return s.length < 8 ? null : Math.round([...s].filter(x => x === '1').length / s.length * 100); };
const level = p => p === null ? ['', 'Not enough answers yet'] : p >= TOPIC.goal.overall ? ['g', 'On track'] : p >= TOPIC.goal.area ? ['', 'Close'] : ['r', 'Needs work'];
// Questions you haven't seen, or saw longest ago, come first
const fresh = pool => shuffle(pool).sort((a, b) => (S.seen[a.id]?.[0] || 0) - (S.seen[b.id]?.[0] || 0) || (S.seen[a.id]?.[1] || 0) - (S.seen[b.id]?.[1] || 0));
// ---------- all topics at random ----------
// Each bag is used up before anything in it repeats, and what is left is saved, so rounds add up to full coverage.
function draw(name, all, n = 1) {
  const out = []; let bag = (S.mix[name] || []).filter(x => all.includes(x));
  while (out.length < Math.min(n, all.length)) {
    if (!bag.length) bag = shuffle(all.filter(x => !out.includes(x)));
    const x = bag.shift(); if (!out.includes(x)) out.push(x);
  }
  S.mix[name] = bag; return out;
}
// How many of n belong to each area, weighted like the course
function share(n) {
  const raw = ORDER.map(d => [d, n * WEIGHT[d] / 100]), o = Object.fromEntries(raw.map(([d, x]) => [d, Math.floor(x)]));
  let rest = n - Object.values(o).reduce((a, b) => a + b, 0); for (const [d] of raw.sort((a, b) => b[1] % 1 - a[1] % 1)) if (rest-- > 0) o[d]++;
  return o;
}
// n random items from every area. one(lesson, chosen) returns an item for that lesson, or nothing if it has none left.
// Quizzes, flash cards and games can all use this; each needs its own name.
function allTopics(name, n, one) {
  const out = [];
  for (const [d, k] of Object.entries(share(n))) {
    const ids = LESSONS.filter(l => l.d === +d).map(l => l.id);
    for (let got = 0, miss = 0; got < k && miss < ids.length;) { const x = one(draw(name + d, ids)[0], out); if (x) { out.push(x); got++; miss = 0; } else miss++; }
  }
  return shuffle(out);
}
const anyQuestions = n => allTopics('q', n, (l, got) => fresh(BANK.filter(q => q.l === l && !got.includes(q)))[0]);
const anyCards = n => shuffle(Object.entries(share(n)).flatMap(([d, k]) => { const C = CARDS.filter(c => c.dom === +d); return draw('c' + d, C.map(c => c.t), k).map(t => C.find(c => c.t === t)); }));
function weakPick(n) {
  let pool = BANK.filter(q => S.done[q.l] || S.seen[q.id]); if (pool.length < 40) pool = BANK;
  const w = q => { const p = score(q.d), s = S.seen[q.id]; return (1.1 - (p === null ? 65 : p) / 100) ** 2 * (!s ? 2 : s[2] ? (today() - s[1] > 3 ? .8 : .2) : 4) * (s?.[1] === today() ? .2 : 1); };
  return pool.map(q => [Math.random() ** (1 / w(q)), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
function weakTopics() {
  const o = {}; for (const q of BANK) { const s = S.seen[q.id]; if (s) { const x = o[q.l] ??= { n: 0, ok: 0, l: byId[q.l] }; x.n++; x.ok += s[2]; } }
  return Object.values(o).filter(x => x.n >= 3 && x.ok / x.n < .8).sort((a, b) => a.ok / a.n - b.ok / b.n).slice(0, 5);
}

// ---------- daily plan ----------
const mins = l => l.min ||= Math.max(5, Math.round(l.body.split(/\s+/).length / 190 + 1.5)); // reading time plus three questions
const daysLeft = () => S.exam ? Math.round(Date.parse(S.exam + 'T00:00Z') / DAY) - today() : null;
const bump = (k, n = 1) => { if (S.day.d !== today()) S.day = { d: today() }; S.day[k] = (S.day[k] || 0) + n; };
const did = k => S.day.d === today() ? S.day[k] || 0 : 0;
const taken = id => S.ex.some(x => x.id === id);
const testInfo = e => `${few(e.questions.length, 'question')}, ${e.minutes ? e.minutes + ' minutes' : 'no time limit'}`;
function plan() {
  const t = today(), D = daysLeft();
  if (S.plan && S.plan.day === t && S.plan.exam === S.exam) return S.plan;
  if (D !== null && D > 0 && S.pace?.exam !== S.exam) S.pace = { exam: S.exam, end: t + Math.max(0, D - 1 - Math.min(5, Math.max(1, Math.round(D / 4)))) };
  const todo = ordered.filter(l => !S.done[l.id]), P = { day: t, exam: S.exam, les: [], tasks: [] };
  if (D !== null && D < 0) { S.plan = null; return null; }
  const daysFor = D === null ? 0 : Math.max(1, S.pace ? S.pace.end - t + 1 : 1), last = D !== null && D <= 1;
  // Lessons differ in length, so share out the minutes, not the lesson count.
  const goal = last ? 0 : D === null ? 24 : todo.reduce((a, l) => a + mins(l), 0) / daysFor; let sum = 0;
  if (goal) for (const l of todo) { if (P.les.length && sum + mins(l) / 2 > goal) break; P.les.push(l.id); sum += mins(l); }
  P.days = daysFor;
  const will = id => S.done[id] || P.les.includes(id), upto = id => ordered.slice(0, ordered.indexOf(byId[id]) + 1).every(l => will(l.id));
  const T = P.tasks, studied = todo.length <= P.les.length;
  if (D === 0) { S.plan = P; return P; }
  if (due().length) T.push({ k: 'cards', n: Math.min(40, due().length) });
  if (!last && Object.keys(S.seen).length + P.les.length) T.push({ k: 'qs', n: 10 });
  if (DRILL.length) T.push({ k: 'drill', n: Math.min(20, DRILL.length) });
  if (!last) {
    const cp = TESTS.find(e => e.after && !taken(e.id) && upto(e.after)), finals = TESTS.filter(e => !e.after), nf = finals.find(e => !taken(e.id));
    const big = nf && (D === null ? studied : (studied || t >= (S.pace?.end || 0)) && (nf === finals[0] || D <= 3)) ? nf.id : '';
    if (cp && (!finals.length || !taken(finals[0].id))) T.push({ k: 'exam', id: cp.id }); else if (big) T.push({ k: 'exam', id: big });
    if (studied && (!finals.length || taken(finals[0].id))) {
      if (Object.keys(S.miss).length) T.push({ k: 'miss', n: Math.min(10, Object.keys(S.miss).length) });
      const h = TASKS.filter(x => S.hands[x.id] == null).length; if (h) T.push({ k: 'hands', n: D === null ? 1 : Math.ceil(h / Math.max(1, D - 1)), from: TASKS.length - h });
    }
  } else if (EX) T.push({ k: 'about' });
  S.plan = P; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } return P;
}
function tasks() {
  const P = plan(); if (!P) return [];
  const L = P.les.map(id => ({ t: byId[id].t, s: `Lesson, about ${mins(byId[id])} minutes`, go: 'lesson-' + id, ok: !!S.done[id] }));
  return [...L, ...P.tasks.map(x => ({
    cards: () => ({ t: `Review ${x.n} flash card${x.n > 1 ? 's' : ''}`, s: `${Math.min(x.n, did('cards'))} of ${x.n} today`, go: 'deck-due', ok: did('cards') >= x.n || !due().length }),
    qs: () => ({ t: `Answer ${x.n} practice questions`, s: `${Math.min(x.n, did('qs'))} of ${x.n} today, mostly from your weak spots`, go: 'quiz-weak', ok: did('qs') >= x.n }),
    drill: () => ({ t: TOPIC.drill.name, s: `${Math.min(x.n, did('drill'))} of ${x.n} today`, go: 'drill-mix', ok: did('drill') >= x.n }),
    exam: () => { const e = TESTS.find(y => y.id === x.id); return { t: e.title, s: testInfo(e), go: S.run?.id === x.id ? 'exam' : 'start-' + x.id, ok: taken(x.id) }; },
    miss: () => ({ t: 'Retry questions you missed', s: `${Math.min(x.n, did('miss'))} of ${x.n} today`, go: 'quiz-miss', ok: did('miss') >= x.n || !Object.keys(S.miss).length }),
    hands: () => { const h = TASKS.filter(y => S.hands[y.id] != null).length - x.from, nx = TASKS.find(y => S.hands[y.id] == null); return { t: `Do ${few(x.n, 'hands-on task')}`, s: `${Math.min(x.n, Math.max(0, h))} of ${x.n} today`, go: nx ? 'hands-' + nx.id : 'practice', ok: h >= x.n }; },
    about: () => ({ t: 'Check what to bring and when to arrive', s: TOPIC.aboutTitle, go: 'about', ok: !!did('about') })
  })[x.k]())];
}

// ---------- screens ----------
let game = null, quiz = null, deck = null, tick = 0;
const V = {
  today() {
    const left = daysLeft(), T = tasks(), n = T.filter(x => x.ok).length, nx = T.find(x => !x.ok), P = S.plan;
    const t = left === null ? 'Ready to study?' : !EX ? left > 0 ? `${few(left, 'day')} to your goal` : left === 0 ? 'Your goal day is here' : 'Your goal date has passed' : left > 1 ? `${left} days to your exam` : left === 1 ? 'Your exam is tomorrow' : left === 0 ? 'Exam day. You’ve got this.' : 'Your exam date has passed';
    const sub = left === 0 ? EX ? 'No studying needed. Bring your ID and arrive early.' : 'Look back at how far you’ve come.' : left !== null && left < 0 ? 'Set a new date in Settings to get a daily plan.' : !nx ? 'Today’s plan is done. Nice work.' : `${n} of ${T.length} done today`;
    const load = P ? P.les.reduce((a, id) => a + mins(byId[id]), 0) : 0, heavy = load > 60;
    return `<header><h1>${t}</h1><p>${sub}</p>${nx ? `<button class="btn" data-a="go" data-v="${nx.go}">${n ? 'Continue' : 'Start'}: ${esc(nx.t)}</button>` : left !== null && left < 0 ? '<button class="btn" data-a="go" data-v="settings">Change my date</button>' : ''}</header><div class="pad">
${S.run ? row('exam', I.practice, 'Finish your test', 'You left one in progress', '', true) : ''}
${T.length ? `<h2>Today’s plan</h2>${left === null ? `<p class="dim">This is a steady pace of about 25 minutes of lessons a day. <a href="#settings">Set ${EX ? 'your exam date' : 'a finish date'}</a> to fit the plan to it.</p>` : heavy ? `<p class="dim">${P.les.length} lessons, about ${load} minutes, is a lot for one day. If you can, <a href="#settings">pick a later date</a>.</p>` : ''}${T.map(x => row(x.go, x.ok ? I.ok : I.todo, x.t, x.s, '', x.ok)).join('')}` : ''}
<h2>Your progress</h2><p class="dim">${Object.keys(S.done).length} of ${LESSONS.length} lessons done</p>${ORDER.map(k => { const L = LESSONS.filter(l => l.d === k), x = L.filter(l => S.done[l.id]).length, p = score(k); return `<div class="dom"><div><span>${DOMS[k]}</span><span class="dim">${x}/${L.length}${p === null ? '' : ` · ${p}% right`}</span></div><div class="bar" role="img" aria-label="${x} of ${L.length} lessons"><i style="width:${x / L.length * 100}%"></i></div></div>`; }).join('')}
${row('weak', I.chart, 'Your weak spots', 'Scores by area, and what to work on')}
${row('random', I.mix, 'All topics, shuffled', 'Random questions, cards and games from every area')}
${row('game', I.game, 'Games', `${G.name}, and Speed sort for short breaks`)}
${row('about', I.info, TOPIC.aboutTitle, TOPIC.aboutSub)}
${row('settings', I.gear, 'Settings and backup', S.exam ? (EX ? 'Exam: ' : 'Finish by ') + new Date(S.exam + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' }) : EX ? 'Set your exam date' : 'Set a finish date')}</div>`;
  },
  weak() {
    const W = weakTopics(), any = Object.keys(S.sc).length;
    return head('Your weak spots', 'Based on your latest 40 answers in each area', 'practice') + `<div class="pad"><button class="btn" data-a="go" data-v="quiz-weak">Start a weak-spot quiz</button><p class="dim">10 questions, picked mostly from what you get wrong.</p>${ORDER.map(k => { const p = score(k), [c, w] = level(p), n = (S.sc[k] || '').length; return `<div class="dom"><div><span>${DOMS[k]}</span><b>${p === null ? '–' : p + '%'}</b></div><div class="bar ${c}"><i style="width:${p || 0}%"></i></div><small class="dim">${p === null ? `Answer ${8 - n} more question${8 - n === 1 ? '' : 's'} to get a score` : w}</small></div>`; }).join('')}
<h2>Topics to work on</h2>${W.length ? W.map(x => row('lesson-' + x.l.id, I.lessons, x.l.t, `${x.ok} of ${x.n} right`)).join('') : `<p>${any ? 'Nothing stands out right now. Topics show up here when you get more than one in five wrong.' : 'Answer some questions in lessons or quizzes, and the topics you miss most will show up here.'}</p>`}<p class="dim" style="padding-top:14px">The goal is ${goalT}.</p></div>`;
  },
  random() {
    const z = S.rq;
    return head('All topics, shuffled', 'Every area, in random order, whether or not you’ve done the lesson.', 'practice') + `<div class="pad">${z ? row('quiz-' + z.k, I.mix, 'Finish your quiz', `${z.i} of ${z.ids.length} answered`, '', true) : ''}
<h2>Questions</h2><p class="dim">${EX ? 'Weighted like the exam. ' : ''}Questions you haven’t seen come first.</p>${[[10, 'About 10 minutes'], [25, 'About 25 minutes'], [50, 'About 50 minutes']].map(([n, t]) => row('quiz-all' + n, I.practice, n + ' questions', z?.k === 'all' + n ? 'Picks up where you left off' : t)).join('')}
<h2>Flash cards</h2><p class="dim">Drawn from all ${CARDS.length} terms. You’ll see every term in an area before any of them repeat.</p>${[20, 50].map(n => row('deck-all' + n, I.cards, n + ' cards', 'Terms from every area')).join('')}
${DRILL.length ? `<h2>${esc(TOPIC.drill.name)}</h2><p class="dim">All ${DRILL.length} items take turns too.</p>${[20, 50].map(n => row('drill-all' + n, I.bolt, n + ' quick questions', TOPIC.drill.groups.join(', '))).join('')}` : ''}
<h2>Games</h2>${row('ir-mix', I.alert, `${G.name} ${G.round}`, S.shift ? 'Picks up where you left off' : '5 cases from across the course')}${row('sort-mix', I.bolt, 'Speed sort mix', 'Up to 20 terms from across the course')}
<p class="dim" style="padding-top:14px">Test questions never show up here, so those scores stay honest.</p></div>`;
  },
  drill(k) {
    const gi = +k.slice(1), pool = k === 'mix' ? DRILL : /^g\d+$/.test(k) && TOPIC.drill.groups[gi] ? DRILL.filter(x => x.g === gi) : ['all20', 'all50'].includes(k) ? DRILL : null;
    if (!pool || !DRILL.length) { const kn = L => L.filter(x => (S.dr[x.k] || 0) >= 3).length; return head(TOPIC.drill.name, 'Quick rounds of up to 20. Three in a row means you know it.', 'cards') + `<div class="pad">${row('drill-mix', I.bolt, 'Mixed round', 'A bit of everything', '', true)}${row('drill-all20', I.mix, 'Shuffle everything', 'Every item comes up before any repeats')}${TOPIC.drill.groups.map((t, i) => { const L = DRILL.filter(x => x.g === i); return row('drill-g' + i, I.bolt, t, `${kn(L)} of ${L.length} known`); }).join('')}${TOPIC.drill.groups.map((t, i) => `<h2>${esc(t)}</h2><dl>${DRILL.filter(x => x.g === i && !x.rev).map(x => `<div><dt>${esc(x.q)}</dt><dd>${esc(x.a)}${x.n ? '<br><span class="dim">' + esc(x.n) + '</span>' : ''}</dd></div>`).join('')}</dl>`).join('')}</div>`; }
    const mixd = (L, n) => { const old = L.filter(x => x.k in S.dr && S.dr[x.k] < 3), a = shuffle(old).slice(0, Math.ceil(n * .6)), nw = shuffle(L.filter(x => !(x.k in S.dr))).slice(0, n - a.length), b = [...a, ...nw]; return shuffle([...b, ...shuffle(L.filter(x => !b.includes(x))).slice(0, n - b.length)]); };
    const q = k.startsWith('all') ? draw('d', DRILL.map(x => x.k), +k.slice(3)).map(y => DRILL.find(x => x.k === y)) : mixd(pool, 20);
    quiz = { kind: 'drill', k, i: 0, good: 0, qs: q.map(x => ({ ...x, opts: shuffle([x.a, ...shuffle([...new Set(x.from)].filter(y => y !== x.a)).slice(0, 3)]), pick: null })) }; return drillHtml();
  },
  lessons() {
    return head('Lessons', 'Basics first. Times include the three questions at the end.') + '<div class="pad">' + ORDER.map(k => `<h2>${DOMS[k]}</h2>${EX ? `<p class="dim">${WEIGHT[k]}% of the exam</p>` : ''}` + LESSONS.filter(l => l.d === k).map(l => row('lesson-' + l.id, S.done[l.id] ? I.ok : I.lessons, l.t, `${l.ref ? `Objective ${l.ref} · ` : ''}${mins(l)} min`, '', !!S.done[l.id])).join('')).join('') + '</div>';
  },
  lesson(id) {
    const l = byId[id]; if (!l) return V.lessons();
    quiz = { kind: 'lesson', id, qs: l.q.slice(0, 3).map((q, i) => prep(BANK.find(b => b.id === id + '.' + i))) };
    const nx = ordered[ordered.indexOf(l) + 1];
    return head(l.t, `${DOMS[l.d]}${l.ref ? ` · Objective ${l.ref}` : ''} · about ${mins(l)} minutes`, 'lessons') + `<div class="pad"><div class="les">${prose(l.body, l.figs)}</div>
${l.v.length ? '<h2>Watch</h2><p class="dim">Free videos, if you want to see or hear it explained. They need internet.</p>' : ''}${l.v.map(v => `<a class="row" href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" target="_blank" rel="noopener"><span class="ic">${I.play}</span><span><b>${esc(v.t)}</b><small>${esc([v.by, v.note].filter(Boolean).join(' · '))}</small></span></a>`).join('')}
<h2>Key terms</h2><dl>${l.terms.map(t => `<div><dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd></div>`).join('')}</dl>
<h2>Check yourself</h2>${quiz.qs.map(qHtml).join('')}${l.q.length > 3 ? `<button class="btn alt" data-a="go" data-v="quiz-les-${id}">${few(l.q.length - 3, 'more question')} on this lesson</button>` : ''}
<button class="btn" data-a="done" data-v="${id}">${S.done[id] ? 'Done' : 'Mark lesson done'}${nx ? ' and go to the next' : ''}</button></div>`;
  },
  cards() {
    const n = due().length, st = CARDS.filter(c => S.cards[c.t]?.[0] >= 4).length;
    return head('Flash cards', `${st} of ${CARDS.length} learned`) + `<div class="pad"><a class="btn" style="text-decoration:none" href="#deck-due">${n ? `Review ${Math.min(n, 20)} card${n > 1 ? 's' : ''}` : 'Nothing due'}</a><p class="dim">Cards you know come back after longer and longer gaps. Cards you miss come back the same day.</p><h2>All topics</h2>${row('deck-all20', I.mix, 'Shuffle 20 cards', 'Random terms from every area')}${row('deck-all50', I.mix, 'Shuffle 50 cards', 'A longer round')}${DRILL.length ? `<h2>Quick drill</h2>${row('drill', I.bolt, TOPIC.drill.name, 'Rounds of quick questions', '', true)}` : ''}<h2>By area</h2>${ORDER.map(k => { const C = CARDS.filter(c => c.dom === k); return row('deck-' + k, I.cards, DOMS[k], `${C.filter(c => S.cards[c.t]?.[0] >= 4).length} of ${C.length} learned`); }).join('')}</div>`;
  },
  deck(k) {
    if (['all20', 'all50'].includes(k)) { deck = { k, q: anyCards(+k.slice(3)), i: 0, flip: false, good: 0 }; deck.n = deck.q.length; save(); return deckHtml(); }
    const pool = k === 'due' ? due() : CARDS.filter(c => c.dom === +k), rank = c => S.cards[c.t] ? S.cards[c.t][1] <= today() ? 0 : 2 : 1;
    deck = { k, q: shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 20), i: 0, flip: false, good: 0 }; deck.n = deck.q.length;
    return deckHtml();
  },
  ...GAME_VIEWS,
  practice() {
    const m = Object.keys(S.miss).length;
    return head('Practice', TASKS.length ? 'Quizzes, tests and hands-on tasks' : 'Quizzes and tests') + `<div class="pad">${row('about', I.info, TOPIC.aboutTitle, TOPIC.aboutSub)}<h2>Quick practice</h2>${row('weak', I.chart, 'Your weak spots', 'Scores by area and a quiz to fix them', '', true)}${row('random', I.mix, 'All topics, shuffled', S.rq ? `Quiz in progress: ${S.rq.i} of ${S.rq.ids.length} answered` : 'Quizzes, cards and games from every area')}${row('quiz-miss', I.practice, 'Questions you missed', m ? 'Get one right to clear it' : 'None right now', m || '')}${ORDER.map(k => row('quiz-' + k, I.practice, DOMS[k], '10 questions')).join('')}
${TESTS.length ? '<h2>Tests</h2><p class="dim">Save these until your plan asks for them. Seeing the questions early makes the score less useful.</p>' : ''}${TESTS.map(e => { const b = S.ex.filter(x => x.id === e.id).at(-1); return row('start-' + e.id, I.practice, e.title, testInfo(e), b ? b.pct + '%' : '', !!b); }).join('')}
${TASKS.length ? `<h2>Hands-on tasks</h2><p class="dim">${EX ? 'Practice for questions where you do something instead of choosing.' : 'Use what you’ve learned.'}</p>` : ''}${TASKS.map(h => row('hands-' + h.id, I.practice, h.title, DOMS[byId[h.l].d], S.hands[h.id] != null ? S.hands[h.id] + '%' : '', S.hands[h.id] === 100)).join('')}</div>`;
  },
  quiz(k) {
    if (['all10', 'all25', 'all50'].includes(k)) {
      let r = S.rq; if (r && (r.k !== k || r.i >= r.ids.length || !r.ids.every(id => BANK.some(q => q.id === id)))) r = null;
      if (!r) { r = S.rq = { k, ids: anyQuestions(+k.slice(3)).map(q => q.id), i: 0, good: 0, by: {} }; save(); }
      quiz = { kind: 'quick', k, i: r.i, good: r.good, by: r.by, qs: r.ids.map(id => prep(BANK.find(q => q.id === id))) }; return quickHtml();
    }
    let pool = k === 'miss' ? shuffle(BANK.filter(q => S.miss[q.id])) : k === 'weak' ? weakPick(10) : k.startsWith('les-') ? BANK.filter(q => q.l === k.slice(4) && +q.id.split('.')[1] > 2) : fresh(BANK.filter(q => q.d === +k));
    if (!pool.length) return head('Questions you missed', '', 'practice') + '<div class="pad"><p style="padding-top:16px">You have no missed questions. Any you get wrong in lessons and quizzes will show up here.</p></div>';
    quiz = { kind: 'quick', k, i: 0, good: 0, qs: shuffle(pool.slice(0, 10)).map(prep) }; return quickHtml();
  },
  start(id) {
    const e = TESTS.find(x => x.id === id); if (!e) return V.practice();
    return head(e.title, testInfo(e), 'practice') + `<div class="pad"><div style="padding-top:16px"><ul>${e.minutes ? '<li>The timer keeps running if you close the app.</li>' : ''}<li>You can skip, flag and go back.</li><li>Answers are shown at the end.</li><li>Your goal is ${goalT}.</li></ul></div>${S.run ? '<p><b>Starting this replaces the test you have in progress.</b></p>' : ''}<button class="btn" data-a="begin" data-v="${id}">${e.minutes ? 'Start the timer' : 'Start'}</button></div>`;
  },
  exam() {
    const r = S.run, e = r && TESTS.find(x => x.id === r.id); if (!e) return V.practice();
    if (r.end) tick = setInterval(clock, 1000); return examHtml();
  },
  result(i) {
    const x = S.ex[+i], e = x && TESTS.find(y => y.id === x.id); if (!e) return V.practice();
    const ok = x.pct >= TOPIC.goal.overall && Object.values(x.dom).every(d => d[0] / d[1] * 100 >= TOPIC.goal.area);
    return head(e.title, ok ? `You met the goal: ${goalT}.` : `Goal: ${goalT}.`, 'practice') + `<div class="pad"><p class="score" style="margin:20px 0 6px">${x.pct}%</p><p>${x.good} of ${e.questions.length} correct. ${EX ? 'This is a practice score. The real exam may score differently.' : ''}</p>${ORDER.filter(k => x.dom[k]).map(k => { const [a, b] = x.dom[k], p = Math.round(a / b * 100); return `<div class="dom"><div><span>${DOMS[k]}</span><span><b>${p}%</b> <span class="dim">${a}/${b}</span></span></div><div class="bar"><i style="width:${p}%"></i></div></div>`; }).join('')}<h2>${x.wrong.length ? 'Review what you missed' : 'Nothing missed'}</h2>${x.wrong.map(([n, mine]) => { const q = e.questions[n], c = q.a.slice(0, q.n || 1); return `<div class="qz"><p>${esc(q.q)}</p><div class="opt ok"><small>Correct</small>${c.map(esc).join('<br>')}</div><div class="opt no"><small>Your answer</small>${mine.length ? mine.map(j => esc(q.a[j])).join('<br>') : 'Not answered'}</div><div class="why">${esc(q.why)} <a href="#lesson-${q.l}">Read the lesson</a></div></div>`; }).join('')}</div>`;
  },
  hands(id) {
    const h = TASKS.find(x => x.id === id); if (!h) return V.practice();
    quiz = { kind: 'hands', h, steps: h.steps && shuffle(h.steps.map((s, i) => i)) };
    if (h.steps) while (quiz.steps.every((s, i) => s === i)) quiz.steps = shuffle(quiz.steps);
    return head(h.title, byId[h.l].t, 'practice') + `<div class="pad"><p style="padding-top:16px">${esc(h.task)}</p>${h.show ? `<pre>${h.show.map(esc).join('\n')}</pre>` : ''}<div id="hb">${h.steps ? stepsHtml() : h.items.map((it, i) => `<div style="margin:16px 0" id="hi${i}"><label for="hs${i}">${esc(it.p)}</label><select id="hs${i}"><option value="">Choose…</option>${shuffle([...new Set(it.options || h.options)]).map(o => `<option>${esc(o)}</option>`).join('')}</select><div class="why" hidden></div></div>`).join('')}</div><button class="btn" data-a="hcheck">Check</button><div id="hr" role="status"></div></div>`;
  },
  about() {
    bump('about'); save();
    return head(TOPIC.aboutTitle, TOPIC.title, 'today') + `<div class="pad"><div class="les">${prose(TOPIC.about)}</div>
${EX ? `<h2>What it covers</h2>${ORDER.map(k => `<div class="dom"><div><span>${DOMS[k]}</span><b>${WEIGHT[k]}%</b></div><div class="bar"><i style="width:${WEIGHT[k] / Math.max(...Object.values(WEIGHT)) * 100}%"></i></div></div>`).join('')}` : ''}
<h2>${EX ? 'Check before you book' : 'Where this comes from'}</h2><p class="dim">${EX ? 'Rules can change, so look at the official pages.' : 'The main sources used to write and check the lessons.'} ${TOPIC.checked ? `Checked on ${esc(TOPIC.checked)}.` : ''} These need internet.</p>${TOPIC.links.map(([t, s, u]) => `<a class="row" href="${u}" target="_blank" rel="noopener"><span class="ic">${I.info}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span></a>`).join('')}</div>`;
  },
  settings() {
    return head('Settings and backup', `Version ${APP_VERSION}`, 'today') + `<div class="pad"><h2>${EX ? 'Exam date' : 'Finish date'}</h2><label for="xd">${EX ? 'When is your exam?' : 'When do you want to finish? You can leave this empty.'}</label><input type="date" id="xd" value="${esc(S.exam)}">
<h2>Backup</h2><p>Your progress is saved in this app only. Copy this code somewhere safe, such as Notes. To restore it, or to move to another copy of the app, paste it below.</p><button class="btn" data-a="copy">Copy my backup code</button><label for="bk">Backup code</label><textarea id="bk" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><button class="btn alt" data-a="restore">Restore from this code</button>
<h2>App version</h2><p>Version <b>${APP_VERSION}</b></p>${typeof Updater !== 'undefined' && Updater ? '<button class="btn alt" data-a="update">Check for updates</button><p class="dim">The app also checks each time you open it online. Updates keep your progress.</p>' : ''}<h2>About</h2><p class="dim">${esc(TOPIC.credit)}</p></div>`;
  }
};

// ---------- questions ----------
const prep = q => ({ ...q, ord: shuffle(q.a.map((_, i) => i)), pick: null });
const qHtml = (q, qi) => `<div class="qz" id="q${qi}"><p>${esc(q.q)}</p>${q.ord.map(i => `<button class="opt${q.pick === null ? '' : i === 0 ? ' ok' : i === q.pick ? ' no' : ''}" data-a="ans" data-q="${qi}" data-v="${i}" ${q.pick === null ? '' : 'disabled'}>${q.pick !== null && i === 0 ? '<small>Correct</small>' : q.pick === i ? '<small>Your answer</small>' : ''}${esc(q.a[i])}</button>`).join('')}${q.pick === null ? '' : `<div class="why" role="status">${esc(q.why)}</div>`}</div>`;
function quickHtml() {
  const z = quiz, q = z.qs[z.i];
  if (!q) return head(`${z.good} of ${z.qs.length} correct`, z.good / z.qs.length >= .8 ? 'Strong work.' : 'Missed questions are saved for you to retry.', 'practice') + `<div class="pad"><button class="btn" data-a="again" data-v="quiz-${z.k}">New quiz</button><button class="btn alt" data-a="go" data-v="${z.by ? 'random' : 'practice'}">${z.by ? 'Back to all topics' : 'Back to practice'}</button>${z.by ? '<h2>By area</h2>' + ORDER.filter(d => z.by[d]).map(d => `<div class="dom"><div><span>${DOMS[d]}</span><b>${z.by[d][0]} of ${z.by[d][1]}</b></div><div class="bar"><i style="width:${z.by[d][0] / z.by[d][1] * 100}%"></i></div></div>`).join('') : ''}</div>`;
  return head(`Question ${z.i + 1} of ${z.qs.length}`, DOMS[q.d], z.by ? 'random' : 'practice') + `<div class="pad">${qHtml(q, z.i)}${q.pick === null ? '' : `<button class="btn" data-a="qnext">${z.i + 1 < z.qs.length ? 'Next question' : 'See result'}</button><button class="btn alt" data-a="go" data-v="lesson-${q.l}">Read the lesson</button>`}${z.by && z.i + 1 < z.qs.length ? '<button class="btn alt" data-a="qstop">Stop and see my score</button>' : ''}</div>`;
}
function drillHtml() {
  const z = quiz, q = z.qs[z.i];
  if (!q) return head(`${z.good} of ${z.qs.length} right`, z.good === z.qs.length ? 'Perfect round.' : 'The ones you missed will come up again soon.', 'drill') + `<div class="pad"><button class="btn" data-a="again" data-v="drill-${z.k}">Another round</button><button class="btn alt" data-a="go" data-v="today">Back to Today</button>${z.good < z.qs.length ? `<h2>Missed</h2><dl>${z.qs.filter(x => x.pick !== x.a).map(x => `<div><dt>${esc(x.q)}</dt><dd>${esc(x.a)}</dd></div>`).join('')}</dl>` : ''}</div>`;
  const done = q.pick !== null;
  return head(q.q, q.s, 'drill') + `<div class="pad"><div class="bar" style="margin:16px 0" role="img" aria-label="Question ${z.i + 1} of ${z.qs.length}"><i style="width:${(z.i + (done ? 1 : 0)) / z.qs.length * 100}%"></i></div>${q.opts.map((o, i) => `<button class="opt${!done ? '' : o === q.a ? ' ok' : o === q.pick ? ' no' : ''}" data-a="dans" data-v="${i}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}<div class="why" role="status">${done ? (q.pick === q.a ? 'Right. ' : `It’s ${esc(q.a)}. `) + esc(q.n) : ''}</div>${done && q.pick !== q.a ? '<button class="btn" data-a="dnext">Next</button>' : ''}</div>`;
}
function deckHtml() {
  const k = deck, c = k.q[k.i], b = k.k === 'due' ? 'today' : 'cards';
  if (!k.n) return head('Flash cards', '', 'cards') + '<div class="pad"><p style="padding-top:16px">Nothing is due. Finish a lesson to unlock its cards, or pick an area.</p><button class="btn" data-a="go" data-v="cards">Pick an area</button></div>';
  if (!c) return head('Deck done', `You knew ${k.good} of ${k.n} the first time.`, b) + `<div class="pad"><button class="btn" data-a="again" data-v="deck-${k.k}">More cards</button><button class="btn alt" data-a="go" data-v="cards">Done</button></div>`;
  return head(`${k.i + 1} of ${k.q.length}`, DOMS[c.dom], b) + `<div class="pad"><button class="fc${k.flip ? ' f' : ''}" data-a="flip"><span class="big">${esc(c.t)}</span>${k.flip ? `<span class="def">${esc(c.d)}</span>` : '<span>Tap to see what it means</span>'}</button>${k.flip ? '<div class="two"><button class="btn alt" data-a="card" data-v="0">Missed it</button><button class="btn" data-a="card" data-v="1">Knew it</button></div>' : ''}</div>`;
}
const left = () => !S.run.end ? 1 : Math.max(0, Math.round((S.run.end - Date.now()) / 1000)), mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function clock() { if (!S.run) return; const s = left(), e = $('#clk'); if (e) e.textContent = mmss(s); if (!s) finish(); }
function examHtml() {
  const r = S.run, e = TESTS.find(x => x.id === r.id), n = e.questions.length;
  const bar = `<div class="exbar"><span id="clk">${r.end ? mmss(left()) : ''}</span><span>${r.i < n ? `${r.i + 1} of ${n}` : 'Review'}</span><button data-a="xi" data-v="${r.i < n ? n : Math.min(r.last || 0, n - 1)}">${r.i < n ? 'Review' : 'Back'}</button></div>`;
  if (r.i >= n) { const un = r.ord.filter(j => !(r.ans[j] || []).length).length; return bar + `<div class="pad"><h2>${un ? `${un} not finished` : 'All answered'}</h2><p class="dim">Yellow is answered. A red outline is flagged.</p><div class="grid">${r.ord.map((j, i) => `<button class="${(r.ans[j] || []).length ? 'a' : ''} ${r.flag[j] ? 'm' : ''}" data-a="xi" data-v="${i}" aria-label="Question ${i + 1}${(r.ans[j] || []).length ? ', answered' : ''}${r.flag[j] ? ', flagged' : ''}">${i + 1}${r.flag[j] ? '!' : ''}</button>`).join('')}</div><button class="btn" data-a="xend">${un ? 'Finish anyway' : 'Finish and see my score'}</button></div>`; }
  const j = r.ord[r.i], q = e.questions[j], a = r.ans[j] || [];
  return bar + `<div class="pad"><div class="qz"><p style="margin-top:14px">${esc(q.q)}${q.n > 1 ? ` <span class="dim">(Choose ${q.n})</span>` : ''}</p>${r.opts[j].map(o => `<button class="opt${a.includes(o) ? ' sel' : ''}" aria-pressed="${a.includes(o)}" data-a="xa" data-v="${o}">${esc(q.a[o])}</button>`).join('')}</div><div class="two"><button class="btn alt" data-a="xi" data-v="${r.i - 1}" ${r.i ? '' : 'disabled'}>Previous</button><button class="btn" data-a="xi" data-v="${r.i + 1}">Next</button></div><button class="btn alt" data-a="xf">${r.flag[j] ? 'Remove flag' : 'Flag for later'}</button></div>`;
}
function finish() {
  const r = S.run, e = TESTS.find(x => x.id === r.id), dom = {}, wrong = []; let good = 0;
  e.questions.forEach((q, j) => { const d = dom[q.d] ??= [0, 0], a = r.ans[j] || [], n = q.n || 1; d[1]++; if (a.length === n && a.every(x => x < n)) { good++; d[0]++; mark(q.d, 1); } else { wrong.push([j, a]); mark(q.d, 0); } });
  S.ex.push({ id: r.id, at: Date.now(), good, pct: Math.round(good / e.questions.length * 100), dom, wrong }); S.run = null; save(); go('result-' + (S.ex.length - 1), true);
}
const stepsHtml = () => quiz.steps.map((s, i) => `<div class="step"><span>${i + 1}. ${esc(quiz.h.steps[s])}</span><button data-a="up" data-v="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button data-a="dn" data-v="${i}" aria-label="Move down" ${i < quiz.steps.length - 1 ? '' : 'disabled'}>↓</button></div>`).join('');

// ---------- actions ----------
const paint = (h, top) => { app.innerHTML = h; if (top) scrollTo(0, 0); };
const A = {
  ...GAME_ACTIONS,
  go: v => go(v), again: v => go(v, true),
  done(v) { S.done[v] = S.done[v] || Date.now(); save(); const n = ordered[ordered.indexOf(byId[v]) + 1]; toast('Lesson done. Its cards are unlocked.'); go(n ? 'lesson-' + n.id : 'today'); },
  ans(v, b) { const i = +b.dataset.q, q = quiz.qs[i]; if (q.pick !== null) return; q.pick = +v; record(q, !q.pick); if (quiz.kind === 'quick') bump(quiz.k === 'miss' ? 'miss' : 'qs'); if (q.pick) S.miss[q.id] = 1; else { delete S.miss[q.id]; if (quiz.kind === 'quick') quiz.good++; } if (quiz.by) { const x = quiz.by[q.d] ??= [0, 0]; x[1]++; if (!q.pick) x[0]++; S.rq = i + 1 < quiz.qs.length ? { ...S.rq, i: i + 1, good: quiz.good, by: quiz.by } : null; } save(); if (quiz.kind === 'quick') paint(quickHtml()); else $('#q' + i).outerHTML = qHtml(q, i); },
  qstop() { const z = quiz; z.qs = z.qs.slice(0, z.i + (z.qs[z.i].pick === null ? 0 : 1)); z.i = z.qs.length; S.rq = null; save(); if (z.i) paint(quickHtml(), true); else go('random'); },
  qnext() { quiz.i++; paint(quickHtml(), true); },
  dans(v) { const z = quiz, q = z.qs[z.i]; if (q.pick !== null) return; q.pick = q.opts[+v]; const ok = q.pick === q.a; S.dr[q.k] = ok ? Math.min(9, (S.dr[q.k] || 0) + 1) : 0; if (ok) z.good++; bump('drill'); save(); paint(drillHtml()); if (ok) setTimeout(() => { if (quiz === z && z.qs[z.i] === q && location.hash.startsWith('#drill-')) A.dnext(); }, 800); },
  dnext() { quiz.i++; paint(drillHtml(), true); },
  flip() { deck.flip = !deck.flip; paint(deckHtml()); },
  card(v) { bump('cards'); const c = deck.q[deck.i], old = S.cards[c.t]?.[0] || 0, first = !deck.q.slice(0, deck.i).includes(c); if (+v) { if (first) { deck.good++; const b = Math.min(old + 1, 6); S.cards[c.t] = [b, today() + [0, 1, 2, 4, 8, 15, 30][b]]; } else S.cards[c.t] = [1, today() + 1]; } else { S.cards[c.t] = [0, today()]; deck.q.push(c); } save(); deck.i++; deck.flip = false; paint(deckHtml(), true); },
  begin(id) { const e = TESTS.find(x => x.id === id); S.run = { id, end: e.minutes ? Date.now() + e.minutes * 6e4 : 0, i: 0, ord: shuffle(e.questions.map((_, i) => i)), opts: e.questions.map(q => shuffle(q.a.map((_, i) => i))), ans: {}, flag: {} }; save(); go('exam', true); },
  xi(v) { if (S.run.i < S.run.ord.length) S.run.last = S.run.i; S.run.i = +v; save(); paint(examHtml(), true); },
  xa(v) { const r = S.run, j = r.ord[r.i], n = TESTS.find(x => x.id === r.id).questions[j].n || 1; let a = r.ans[j] || []; v = +v; a = a.includes(v) ? a.filter(x => x !== v) : n === 1 ? [v] : a.length < n ? [...a, v] : a; if (n > 1 && !a.includes(v) && a.length === n) toast(`Choose only ${n}. Tap one to remove it.`); r.ans[j] = a; save(); paint(examHtml()); },
  xf() { const r = S.run, j = r.ord[r.i]; r.flag[j] = !r.flag[j]; save(); paint(examHtml()); },
  xend: () => finish(),
  up(v) { A.mv(+v, -1); }, dn(v) { A.mv(+v, 1); },
  mv(i, d) { const s = quiz.steps;[s[i], s[i + d]] = [s[i + d], s[i]]; $('#hb').innerHTML = stepsHtml(); $('#hr').textContent = ''; },
  hcheck() {
    const h = quiz.h; let g = 0, n;
    if (h.steps) { n = h.steps.length; quiz.steps.forEach((s, i) => { if (s === i) g++; }); $('#hr').innerHTML = `<div class="why"><b>${g} of ${n} in the right place.</b> ${g === n ? esc(h.why) : 'Move the steps and check again.'}</div>`; }
    else { n = h.items.length; h.items.forEach((it, i) => { const ok = $('#hs' + i).value === it.a; if (ok) g++; const w = $(`#hi${i} .why`); w.hidden = false; w.innerHTML = ok ? `<b style="color:var(--ok)">Correct.</b> ${esc(it.why)}` : `<b style="color:var(--bad)">It’s ${esc(it.a)}.</b> ${esc(it.why)}`; }); $('#hr').innerHTML = `<div class="why"><b>${g} of ${n} correct.</b></div>`; }
    S.hands[h.id] = Math.max(S.hands[h.id] || 0, Math.round(g / n * 100)); save();
  },
  async update(v, b) { b.disabled = true; b.textContent = 'Checking…'; const x = await Updater.now(); if (x === 'new') { b.textContent = 'Updating…'; setTimeout(() => location.reload(), 15000); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload()); return; } b.disabled = false; b.textContent = 'Check for updates'; toast(x === 'same' ? 'You have the newest version' : 'Couldn’t check. Are you online?'); },
  copy() { const c = btoa(unescape(encodeURIComponent(JSON.stringify(S)))), t = $('#bk'); t.value = c; Promise.resolve().then(() => navigator.clipboard.writeText(c)).then(() => toast('Copied'), () => { t.focus(); t.select(); toast('Press and hold the code to copy it'); }); },
  restore() { let o = null; try { o = clean(JSON.parse(decodeURIComponent(escape(atob($('#bk').value.replace(/\s/g, '')))))); } catch { } if (!o) return toast('That code isn’t complete. Copy it again.'); S = o; save(); toast('Progress restored'); go('today'); }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b); });
app.addEventListener('change', e => { if (e.target.id === 'xd') { S.exam = /^\d{4}-\d\d-\d\d$/.test(e.target.value) ? e.target.value : ''; save(); toast(S.exam ? 'Date saved' : 'Date cleared'); } });

// ---------- navigation ----------
const TABS = [['today', 'Today'], ['lessons', 'Lessons'], ['cards', 'Cards'], ['game', 'Games'], ['practice', 'Practice']];
const PARENT = { lesson: 'lessons', deck: 'cards', ir: 'game', sort: 'game', quiz: 'practice', start: 'practice', exam: 'practice', result: 'practice', hands: 'practice', settings: 'today', about: 'today', weak: 'practice', random: 'practice', drill: 'cards' };
function go(v, force) { if (location.hash.slice(1) === v) { if (force) show(); } else location.hash = v; }
function show() {
  game?.stop(); game = null; clearInterval(tick); document.body.className = '';
  const h = location.hash.slice(1) || 'today', i = h.indexOf('-'), v = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1), name = Object.hasOwn(V, v) ? v : 'today';
  const html = V[name](arg); if (typeof html === 'function') html(); else paint(html, true); const tab = PARENT[name] || name;
  $('#nav').innerHTML = TABS.map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${I[k]}${t}</a>`).join('');
}
addEventListener('hashchange', show); show();
