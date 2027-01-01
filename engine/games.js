// The two games. Both use the all-topics picker in app.js, so random rounds cover every area.
const srow = (a, v, ic, t, s, end = '', on = false) => `<button class="row" data-a="${a}" data-v="${v}"><span class="ic${on ? ' on' : ''}">${ic}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="end">${end}</span></button>`;
const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const still = () => S.slow ?? matchMedia('(prefers-reduced-motion:reduce)').matches;
const byLesson = (L, f) => '<div class="pad lv">' + ORDER.map(k => `<h2>${DOMS[k]}</h2>` + LESSONS.filter(l => l.d === k && L.some(x => x.id === l.id)).map(l => f(L.find(x => x.id === l.id), l)).join('')).join('') + '</div>';

// ---------- the decision game: a short story with three choices to make (named in topic.json) ----------
let ir = null;
const irOpen = (id, shift = false) => { const c = CASES.find(x => x.id === id); ir = { c, shift, step: 0, dmg: 1, was: 1, picks: [], ord: c.steps.map(s => shuffle(s.a.map((_, i) => i))) }; return irHtml(); };
function irHtml() {
  const z = ir, c = z.c, s = c.steps[z.step], back = z.shift ? 'game' : 'ir';
  if (!s) return irEnd();
  const p = z.picks[z.step], a = s.a[p], tag = ['Best move', G.tags[0], G.tags[1]];
  return head(c.t, `${z.shift ? `Case ${S.shift.i + 1} of ${S.shift.ids.length}, s` : 'S'}tep ${z.step + 1} of 3`, back) + `<div class="pad"><div class="dmg" role="img" aria-label="${esc(G.meter)}: ${z.dmg} of 10 ${esc(c.unit)}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < z.dmg ? i >= z.was ? 'hit new' : 'hit' : ''}"></i>`).join('')}</div><p class="dim">${esc(G.meter)}: ${z.dmg} of 10 ${esc(c.unit)}</p>
<p>${esc(s.x)}</p><div class="qz"><p>${esc(s.q)}</p>${z.ord[z.step].map(i => `<button class="opt${a ? i === 0 ? ' ok' : i === p ? ' no' : '' : ''}" data-a="irpick" data-v="${i}" ${a ? 'disabled' : ''}>${a && i === p ? `<small>${tag[i]}</small>` : a && i === 0 ? '<small>Best move</small>' : ''}${esc(s.a[i].a)}</button>`).join('')}${a ? `<div class="why" role="status">${esc(a.why)}${p ? `</div><div class="why"><b>Why the best move works:</b> ${esc(s.a[0].why)}` : ''}</div>` : ''}</div>${a ? `<button class="btn" data-a="irnext">${z.step < 2 ? 'What happens next' : 'See how it ended'}</button>` : ''}</div>`;
}
function irEnd() {
  const z = ir, c = z.c, n = z.picks.filter(p => !p).length, sh = z.shift && S.shift, last = sh && sh.i + 1 >= sh.ids.length;
  return head(G.end[z.dmg < 3 ? 0 : z.dmg < 6 ? 1 : 2], `${n} of 3 best moves. ${G.meter}: ${z.dmg} of 10 ${c.unit}.`, z.shift ? 'game' : 'ir') + `<div class="pad"><p class="stars" aria-label="${n} of 3 stars">${starText(n)}</p>
${sh ? `<button class="btn" data-a="irshift">${last ? `See your ${G.round}` : 'Next case'}</button>` : '<button class="btn" data-a="irone">Another random case</button>'}<button class="btn alt" data-a="go" data-v="lesson-${c.id}">Read the lesson</button>
<h2>The best choices</h2><ol>${c.steps.map((s, i) => `<li><b>${esc(s.a[0].a)}.</b> ${z.picks[i] ? `You chose: ${esc(s.a[z.picks[i]].a)}.` : 'You chose this.'}</li>`).join('')}</ol></div>`;
}
const shiftEnd = r => head(`${G.round[0].toUpperCase() + G.round.slice(1)} over`, `${r.got.reduce((a, b) => a + b, 0)} of ${r.got.length * 3} best moves`, 'game') + `<div class="pad"><button class="btn" data-a="irnew">Start another ${G.round}</button><button class="btn alt" data-a="go" data-v="game">Back to games</button><h2>Your cases</h2>${r.ids.map((id, i) => row('ir-' + id, I.alert, CASES.find(c => c.id === id).t, DOMS[byId[id].d], starText(r.got[i]))).join('')}</div>`;

// ---------- Speed sort ----------
// Each round is a list of parts: one set, and the terms to sort from it.
function sortRound(k) {
  const some = (s, n) => draw('s-' + s.id, s.items.map(x => x.w), n).map(w => s.items.find(x => x.w === w));
  if (k === 'mix') return allTopics('s', 5, (l, got) => { const s = SORTS.find(x => x.id === l); return !s || got.includes(s) ? null : s; }).map(s => ({ s, items: some(s, 4) }));
  const s = SORTS.find(x => x.id === k); return s && [{ s, items: shuffle(s.items) }];
}
function startSort(k, parts) {
  const total = parts.reduce((a, p) => a + p.items.length, 0), queue = parts.flatMap(p => p.items.map((it, i) => ({ ...it, s: p.s, first: !i, again: false })));
  let i = -1, cur = null, y = 0, dx = 0, dy = 0, from = null, raf = 0, t0 = 0, wait = 0, skip = null, mode = '', streak = 0, pts = 0, good = 0, shown = null, off = false; const missed = [];
  app.innerHTML = `<div class="ss"><div class="stop"><button data-a="go" data-v="sort" aria-label="Quit">✕</button><span id="sn"></span><span id="sp">0</span></div><h1 id="st"></h1><div class="sf"><div class="sc" id="sc"></div><p class="sm" id="sm" role="status"></p></div><div class="sb" id="sb"></div></div>`;
  const C = $('#sc'), M = $('#sm'), F = C.parentNode, B = $('#sb');
  const later = (f, ms) => { clearTimeout(wait); skip = () => { clearTimeout(wait); skip = null; f(); }; wait = setTimeout(() => skip?.(), ms); };
  const place = () => C.style.transform = `translate(${dx}px,${y + Math.max(0, dy)}px) rotate(${dx / 30}deg)`;
  const floor = () => F.clientHeight - C.offsetHeight;
  const target = () => { const n = cur.s.n.length; if (Math.abs(dx) > 45 && (n === 2 || Math.abs(dx) > dy)) return dx < 0 ? 0 : n - 1; return n === 3 && dy > 45 ? 1 : -1; };
  const aim = g => [...B.children].forEach((b, j) => b.classList.toggle('aim', j === g));
  function bins(s) { B.innerHTML = s.n.map((n, j) => `<button data-g="${j}">${esc(n)}</button>`).join(''); $('#st').textContent = s.t; }
  function next() {
    if (off) return; i++; cur = queue[i]; if (!cur) return end();
    $('#sn').textContent = i < total ? `${i + 1} of ${total}` : 'Second try'; M.textContent = ''; C.className = 'sc';
    if (cur.s !== shown) { shown = cur.s; bins(cur.s); mode = 'intro'; C.style.visibility = 'hidden'; M.innerHTML = `<b>${i ? "New groups" : "Check the groups"}</b>${i ? 'Look at the bottom of the screen' : cur.s.n.length === 3 ? 'Swipe left, down or right, or tap a group' : 'Swipe left or right, or tap a group'}`; later(drop, 2400); } else drop();
  }
  function drop() { M.textContent = ''; C.style.visibility = ''; C.innerHTML = esc(cur.w); dx = dy = 0; y = still() ? Math.max(0, floor() / 2) : 0; mode = 'fall'; t0 = performance.now(); place(); }
  function choose(g) {
    if (mode !== 'fall') { if (mode !== 'done') skip?.(); return; }
    mode = 'show'; from = null; aim(-1); const ok = g === cur.g, b = B.children[cur.g];
    if (ok) { if (!cur.again) good++; streak++; pts += 10 + Math.min(streak, 10) + (still() ? 0 : Math.round(10 * (1 - y / Math.max(1, floor())))); $('#sp').textContent = pts; b.classList.add('ok'); const r = b.getBoundingClientRect(), f = C.getBoundingClientRect(); C.classList.add('fly'); C.style.transform = `translate(${dx + r.x + r.width / 2 - f.x - f.width / 2}px,${y + r.y - f.y}px) scale(.3)`; later(() => { b.classList.remove('ok'); next(); }, 260); }
    else { streak = 0; if (!cur.again) { missed.push(cur); queue.push({ ...cur, first: false, again: true }); } dx = dy = 0; y = Math.min(y, Math.max(0, floor() - 70)); place(); C.classList.add('no'); b.classList.add('ok'); M.innerHTML = `${g < 0 ? 'Time’s up. ' : ''}It goes in <b>${esc(cur.s.n[cur.g])}</b><small>Tap to go on</small>`; later(() => { b.classList.remove('ok'); next(); }, 3200); }
  }
  function frame(t) {
    if (off) return; const dt = Math.min(50, t - t0); t0 = t;
    if (mode === 'fall' && !still() && !from) { y += floor() * dt / Math.max(3600, 7000 - 250 * streak); if (y >= floor()) { y = floor(); place(); choose(-1); } else place(); }
    raf = requestAnimationFrame(frame);
  }
  function end() { mode = 'done'; off = true; document.body.className = ''; game = null; const pct = Math.round(good / total * 100), best = S.sort[k] || 0; if (k === 'mix') S.sort.mix = Math.max(best, pts); else S.sort[k] = Math.max(best, pct); save();
    paint(head(`${good} of ${total} right first time`, k === 'mix' ? `${pts} points. ${pts > best ? 'That’s your best round.' : `Your best is ${best}.`}` : `${pts} points`, 'sort') + `<div class="pad"><button class="btn" data-a="sortgo" data-v="${k}">${k === 'mix' ? 'New random mix' : 'Play again'}</button>${k === 'mix' ? '' : '<button class="btn alt" data-a="sortgo" data-v="mix">Random mix</button>'}<button class="btn alt" data-a="go" data-v="sort">All sets</button>${missed.length ? `<h2>Worth another look</h2><dl>${missed.map(x => `<div><dt>${esc(x.w)}</dt><dd>${esc(x.s.n[x.g])}. <a href="#lesson-${x.s.id}">Read the lesson</a></dd></div>`).join('')}</dl>` : '<p>Nothing missed. Nice round.</p>'}</div>`, true); }
  B.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { e.stopPropagation(); choose(+b.dataset.g); } });
  F.addEventListener('pointerdown', e => { if (mode !== 'fall') { if (mode !== 'show' || C.classList.contains('no')) skip?.(); return; } from = [e.clientX, e.clientY]; try { F.setPointerCapture(e.pointerId); } catch { } });
  F.addEventListener('pointermove', e => { if (!from || mode !== 'fall') return; dx = e.clientX - from[0]; dy = e.clientY - from[1]; place(); aim(target()); });
  const up = () => { if (!from) return; const g = mode === 'fall' ? target() : -1; from = null; aim(-1); if (g >= 0) choose(g); else { dx = dy = 0; place(); } };
  F.addEventListener('pointerup', up); F.addEventListener('pointercancel', () => { from = null; dx = dy = 0; aim(-1); if (mode === 'fall') place(); });
  const key = e => { const n = cur?.s.n.length, g = { ArrowLeft: 0, ArrowRight: n - 1, ArrowDown: n === 3 ? 1 : undefined }[e.key]; if (g !== undefined) { e.preventDefault(); choose(g); } };
  addEventListener('keydown', key); next(); raf = requestAnimationFrame(frame);
  return { stop() { off = true; cancelAnimationFrame(raf); clearTimeout(wait); removeEventListener('keydown', key); }, get cur() { return cur; }, get mode() { return mode; } };
}

const GAME_VIEWS = {
  game() {
    const won = CASES.filter(c => S.ir[c.id]).length, r = S.shift, fast = !still();
    return head('Games', 'Random rounds draw from every area.') + `<div class="pad">${CASES.length ? '' : '<!--'}<h2>${esc(G.name)}</h2><p>${esc(G.intro)}</p>
${row('ir-mix', I.mix, r ? `Finish your ${G.round}` : `Random ${G.round}`, r ? `Case ${r.i + 1} of ${r.ids.length}` : `${Math.min(5, CASES.length)} cases from across the course, about ${Math.min(5, CASES.length) * 2} minutes`, '', true)}${srow('irone', '', I.alert, 'One random case', '3 decisions, about 2 minutes')}${row('ir', I.lessons, 'Pick a case', 'One for each lesson', `${won}/${CASES.length}`)}${CASES.length ? '' : '-->'}
${SORTS.length ? '' : '<!--'}<h2>Speed sort</h2><p>Terms drop down. Swipe each one into the right group before it lands.</p>
${row('sort-mix', I.mix, 'Random mix', 'Up to 20 terms from across the course, about 2 minutes', S.sort.mix ? 'Best ' + S.sort.mix : '', true)}${row('sort', I.lessons, 'Pick a set', 'One for each lesson', `${SORTS.filter(s => S.sort[s.id]).length}/${SORTS.length}`)}${srow('sortslow', '', I.bolt, 'Falling terms', fast ? 'On. Tap to turn off and take your time.' : 'Off. Terms wait for you.', fast ? 'On' : 'Off')}${SORTS.length ? '' : '-->'}</div>`;
  },
  ir(k) {
    if (!k) return head('Pick a case', 'Three stars means you made the best move every time.', 'game') + byLesson(CASES, (c, l) => row('ir-' + c.id, I.alert, c.t, l.t, S.ir[c.id] != null ? starText(S.ir[c.id]) : '', S.ir[c.id] === 3));
    if (k !== 'mix') return CASES.some(c => c.id === k) ? irOpen(k) : GAME_VIEWS.ir('');
    if (!S.shift || !S.shift.ids?.every(id => CASES.some(c => c.id === id)) || S.shift.i >= S.shift.ids.length) { S.shift = { ids: allTopics('ir', 5, (l, got) => got.includes(l) || !CASES.some(c => c.id === l) ? null : l), i: 0, got: [] }; save(); }
    return irOpen(S.shift.ids[S.shift.i], true);
  },
  sort(k) {
    const P = k && sortRound(k);
    if (!P) return head('Pick a set', 'The number is your best score, counting first tries.', 'game') + byLesson(SORTS, (s, l) => row('sort-' + s.id, I.cards, s.t, s.n.join(', '), S.sort[s.id] ? S.sort[s.id] + '%' : '', S.sort[s.id] === 100));
    save(); return () => { document.body.className = 'play'; scrollTo(0, 0); game = startSort(k, P); };
  }
};
const GAME_ACTIONS = {
  irpick(v) { const z = ir; if (z.picks[z.step] != null) return; z.picks[z.step] = +v; z.was = z.dmg; z.dmg = Math.min(10, z.dmg + z.c.steps[z.step].a[+v].hit); record({ id: `ir-${z.c.id}.${z.step}`, d: byId[z.c.id].d }, !+v); save(); paint(irHtml()); $('.why')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  irnext() { const z = ir; z.step++; z.was = z.dmg; if (z.step === 3) { const n = z.picks.filter(p => !p).length; S.ir[z.c.id] = Math.max(S.ir[z.c.id] || 0, n); save(); } paint(irHtml(), true); },
  irshift() { const r = S.shift; r.got[r.i] = ir.picks.filter(p => !p).length; r.i++; if (r.i >= r.ids.length) { S.shift = null; save(); paint(shiftEnd(r), true); } else { save(); paint(irOpen(r.ids[r.i], true), true); } },
  irnew() { go('ir-mix', true); },
  irone() { go('ir-' + draw('ir1', CASES.map(c => c.id))[0], true); },
  sortgo(v) { go('sort-' + v, true); },
  sortslow() { S.slow = !still(); save(); paint(GAME_VIEWS.game()); }
};
