#!/usr/bin/env node
// Turns topics/<slug>/ into a finished phone app at /<slug>/ and refreshes the home page.
// Usage: node tools/build.js <slug> [--draft] [--renumber]
//   --draft     build even if parts are missing, so that you can look at it while writing. Never publish a draft.
//   --renumber  allow changed question numbers. Only before anyone has used the app, because saved progress uses them.
// See GUIDE.md for the file formats.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), slug = args.find(a => !a.startsWith('--')), draft = args.includes('--draft'), renumber = args.includes('--renumber');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '') || ['engine', 'tools', 'topics'].includes(slug)) { console.error('Give a topic folder name, such as: node tools/build.js world-war-1'); process.exit(1); }
const SRC = path.join(ROOT, 'topics', slug), OUT = path.join(ROOT, slug), ENG = path.join(ROOT, 'engine');
const errs = [], warns = [], err = m => errs.push(m), warn = m => warns.push(m);
const fail = () => { console.error(`${errs.length} problem(s) to fix:\n` + errs.map(e => '  ✗ ' + e).join('\n')); process.exit(1); };
const has = f => fs.existsSync(path.join(SRC, f));

// ---------- topic.json ----------
let T; try { T = JSON.parse(fs.readFileSync(path.join(SRC, 'topic.json'), 'utf8')); } catch (e) { err('topic.json: ' + e.message); fail(); }
for (const k of ['title', 'short', 'description', 'icon', 'color', 'areas', 'credit']) if (!T[k]) err(`topic.json: "${k}" is missing`);
if (errs.length) fail();
if (T.short.length > 13) warn(`topic.json: "short" is ${T.short.length} letters. The iPhone home screen cuts names off after about 12.`);
T.areas = T.areas.map((a, i) => ({ id: i + 1, name: a.name, weight: a.weight || 0 }));
if (T.exam && T.areas.some(a => !a.weight)) err('topic.json: an exam topic needs a weight for every area');
T.exam = !!T.exam; T.goal = { overall: 80, area: 70, ...T.goal }; T.links = T.links || [];
T.tip = T.tip || (T.exam ? 'On the exam' : 'Worth remembering'); T.aboutTitle = T.aboutTitle || (T.exam ? 'About the exam' : 'About this course'); T.aboutSub = T.aboutSub || (T.exam ? 'Time, questions, scoring and test day' : 'What it covers and how it works');
T.game = { name: 'What would you do?', round: 'round', intro: 'Read what is happening and choose the best next step.', meter: 'Trouble', tags: ['Not the best move', 'It got worse'], end: ['Well handled', 'Handled, with some trouble', 'That went badly'], ...T.game };
for (const l of T.links) if (!Array.isArray(l) || l.length !== 3 || !/^https:\/\//.test(l[2])) err('topic.json: each link is ["title", "who runs it", "https://…"]');
if (!T.links.length) err('topic.json: list the main sources in "links"');

// ---------- formulas ----------
const MATH = {}; let temml;
function math(text, where) {
  if (!T.math) return text;
  return text.replace(/^[ \t]*\$([^$\n]+)\$[ \t]*$|(?<!\\)\$([^$\n]+?)(?<!\\)\$/gm, (m, block, inline) => {
    let depth = 0; // fractions inside a sentence are drawn at full size, or they are too small to read on a phone
    const tex = block ? block.trim() : inline.trim().replace(/[{}]|\\frac/g, c => { if (c === '{') depth++; else if (c === '}') depth--; else if (!depth) return '\\dfrac'; return c; }), key = crypto.createHash('sha256').update((block ? 'D' : 'I') + tex).digest('hex').slice(0, 10);
    if (!MATH[key]) { temml ||= require('./temml.cjs'); try { MATH[key] = temml.renderToString(tex, { displayMode: !!block, throwOnError: true }).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<\/?semantics>/g, ''); } catch (e) { err(`${where}: formula $${tex}$: ${e.message}`); MATH[key] = '?'; } }
    return `\uE000${key}\uE001`;
  }).replace(/\\\$/g, '$');
}
const isMath = s => /\uE000/.test(s), noMath = s => String(s).replace(/\uE000\w+\uE001/g, '$…$');
const read = f => math(fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\r/g, ''), f);

// ---------- pictures ----------
const { F, ICON } = new Function(fs.readFileSync(path.join(ENG, 'fig.js'), 'utf8') + ';return {F,ICON}')();
function fn(expr, where) { // "x^2 + sin(x)" becomes a function
  const js = String(expr).replace(/\^/g, '**').replace(/(\d)(x|\()/g, '$1*$2').replace(/\)(x|\(|\d)/g, ')*$1').replace(/\b(sin|cos|tan|asin|acos|atan|exp|sqrt|abs|log|log2|log10|floor|ceil|sign|cbrt|min|max)\b/g, 'Math.$1').replace(/\bln\b/g, 'Math.log').replace(/\bpi\b/g, 'Math.PI').replace(/\be\b/g, 'Math.E').replace(/-(x|\d+(?:\.\d+)?)\*\*/g, '-1*$1**');
  if (/[^\w\s.+\-*/(),<>=?:&|!]/.test(js)) { err(`${where}: can't read the formula "${expr}" in a plot`); return () => NaN; }
  try { const f = new Function('x', 'return ' + js); f(1); return f; } catch (e) { err(`${where}: plot formula "${expr}": ${e.message}`); return () => NaN; }
}
function plot(o, where) {
  const [a, b] = o.x, [c, d] = o.y, pts = (f, from = a, to = b, n = 160) => { const out = [[]], far = (d - c) * 3; for (let i = 0; i <= n; i++) { const x = from + (to - from) * i / n, y = f(x); if (!isFinite(y) || y > d + far || y < c - far) { if (out.at(-1).length) out.push([]); } else out.at(-1).push([+x.toFixed(4), +y.toFixed(4)]); } return out.filter(s => s.length > 1); };
  const curves = [...(o.curves || []).map(k => [pts(fn(k.f, where), k.from, k.to), k.tone || 'b', k.label || '', ...(k.at || [b, d]), !!k.dashed]), ...(o.lines || []).map(k => [[[k.from, k.to]], k.tone || 'n', k.label || '', ...(k.at || k.to), !!k.dashed])];
  const shade = (o.shade || []).map(k => { const up = pts(fn(k.f, where), k.from, k.to, 60)[0] || [], lo = pts(fn(k.g ?? '0', where), k.from, k.to, 60)[0] || []; return [[[...up, ...lo.reverse()]], k.tone || 'y']; });
  return [{ x: o.x, y: o.y, xl: o.xl, yl: o.yl, ticks: o.ticks, yticks: o.yticks }, curves, (o.points || []).map(p => [...p.at, p.label || '', p.tone || 'r', p.side || 'r']), shade];
}
function figure(json, where) {
  let a; try { a = JSON.parse(json); } catch (e) { err(`${where}: picture isn't valid JSON (${e.message}): ${json.slice(0, 70)}…`); return null; }
  if (!Object.hasOwn(F, a[0])) { err(`${where}: no picture type "${a[0]}". Use ${Object.keys(F).join(', ')}`); return null; }
  if (typeof a[1] !== 'string') { err(`${where}: a picture is ["type", "caption", …]`); return null; }
  if (a[0] === 'plot') a = ['plot', a[1], ...plot(a[2], where)];
  const old = console.error; console.error = m => err(`${where}: ${m} (in a "${a[0]}" picture)`);
  try { const h = F[a[0]](...a.slice(1)); if (/NaN|undefined/.test(h)) err(`${where}: the "${a[0]}" picture "${a[1]}" has a missing or wrong value`); const svg = h.match(/<svg class="dg"[\s\S]*<\/svg>/); if (svg && isMath(svg[0].replace(/aria-label="[^"]*"/, ''))) err(`${where}: a "${a[0]}" picture can't hold $formulas$. Use plain characters such as x² there`); } catch (e) { err(`${where}: "${a[0]}" picture: ${e.message}`); }
  console.error = old; return a;
}

// ---------- lessons ----------
const split = s => s.split(' | ').map(x => x.trim());
const question = (line, where) => { const p = split(line); if (p.length !== 6) { err(`${where}: a question needs "question | right | wrong | wrong | wrong | why" (this has ${p.length} parts): ${noMath(line).slice(0, 80)}`); return null; } if (new Set(p.slice(1, 5)).size < 4) err(`${where}: two answers are the same: ${noMath(p[0]).slice(0, 80)}`); return [p[0], p.slice(1, 5), p[5]]; };
const LESSONS = [], CASES = [], SORTS = [], lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
const files = has('lessons') ? fs.readdirSync(path.join(SRC, 'lessons')).filter(f => f.endsWith('.md')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
if (!files.length) err('no lessons in lessons/');
for (const f of files) {
  const id = f.slice(0, -3), W = 'lessons/' + f, area = +id.split('-')[0], A = T.areas[area - 1];
  if (!/^\d+-\d+[a-z]?$/.test(id) || !A) { err(`${W}: name it <area number>-<lesson number>.md, such as 1-2.md`); continue; }
  const [main, ...rest] = read('lessons/' + f).split(/^=== */m), sec = Object.fromEntries(rest.map(s => { const i = s.indexOf('\n'); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }));
  for (const k in sec) if (!['terms', 'questions', 'case', 'sort', 'videos'].includes(k)) err(`${W}: unknown section "=== ${k}"`);
  const m = main.match(/^# (.+?)(?: \| (.+))?\n/); if (!m) { err(`${W}: the first line is "# Lesson title" or "# Lesson title | objective number"`); continue; }
  const figs = [], out = []; let buf = null;
  for (const line of main.slice(m[0].length).trim().split('\n')) {
    if (buf === null && /^@fig\s/.test(line)) buf = line.slice(4).trim(); else if (buf !== null) buf += '\n' + line; else { if (/^@/.test(line)) err(`${W}: unknown line "${line.slice(0, 40)}"`); out.push(line); continue; }
    let ok = false; try { JSON.parse(buf); ok = true; } catch { }
    if (ok || !line.trim()) { const g = figure(buf, W); if (g) { out.push('@' + figs.length); figs.push(g); } buf = null; }
  }
  if (buf !== null) figure(buf, W);
  const body = out.join('\n'), words = body.replace(/^@\d+$/gm, '').split(/\s+/).length;
  const q = lines(sec.questions || '').map(x => question(x, W)).filter(Boolean);
  const terms = lines(sec.terms || '').map(x => { const p = split(x); if (p.length !== 2) err(`${W}: a term is "term | meaning": ${x.slice(0, 60)}`); return [p[0], p[1] || '']; });
  const v = lines(sec.videos || '').map(x => { const [t, vid, by, note] = split(x); if (!/^[\w-]{11}$/.test(vid || '')) err(`${W}: a video is "title | 11-character YouTube id | channel | optional note": ${x.slice(0, 60)}`); return { t, id: vid, by: by || 'YouTube', ...(note ? { note } : {}) }; });
  for (const x of out) if (x.startsWith('? ') && !x.includes(' || ')) err(`${W}: a "?" line needs " || " before its answer`);
  if (words < 550) err(`${W}: only ${words} words. Lessons must teach in full paragraphs, about 700 to 1,100 words`); else if (words > 1500) warn(`${W}: ${words} words is long for one sitting. Consider splitting it`);
  if (figs.length < 2) err(`${W}: ${figs.length} picture(s). Use 2 to 4`); else if (figs.length > 5) warn(`${W}: ${figs.length} pictures. The text must lead, so cut the ones that only repeat it`);
  const paras = out.filter(x => x.trim() && !/^(#|@|-|\d+\.|!|\?|>)/.test(x.trim()) && !/^[^|]{1,80} \| /.test(x)).length; if (paras < 8) err(`${W}: only ${paras} paragraphs. Explain in paragraphs, and use lists and rows sparingly`);
  if (!out.some(x => x.startsWith('? '))) err(`${W}: add a "? question || answer" stop-and-think`);
  if (q.length < 6) err(`${W}: ${q.length} questions. Write 8 to 10 (the first three appear in the lesson)`);
  if (terms.length < 4) err(`${W}: ${terms.length} terms. Write 6 to 12`);
  if (!v.length) warn(`${W}: no videos`);
  LESSONS.push({ id, t: m[1], d: area, ...(m[2] ? { ref: m[2] } : {}), body, figs, terms, q, v });

  if (sec.case) {
    const [h, ...rows] = lines(sec.case), [t, unit] = split(h.replace(/^# /, '')), steps = []; let s = null;
    for (const r of rows) {
      if (r.startsWith('? ')) { if (s) s.q = r.slice(2); }
      else if (/^[+~-] /.test(r)) { const [a, why] = r.slice(2).split(' || '); if (!why) err(`${W}: case choice without " || why": ${r.slice(0, 50)}`); s?.a.push({ a, why, hit: { '+': 0, '~': 1, '-': 3 }[r[0]] }); }
      else steps.push(s = { x: r, q: '', a: [] });
    }
    if (!unit || steps.length !== 3 || steps.some(x => !x.q || x.a.map(y => y.hit).join() !== '0,1,3')) err(`${W}: the case needs "# title | what gets hurt" and three steps, each with a situation, a "?" question and choices marked +, ~ and - in that order`);
    else CASES.push({ id, t, unit, steps });
  } else err(`${W}: no "=== case"`);
  if (sec.sort) {
    const [h, ...rows] = lines(sec.sort), [t, ...n] = split(h);
    if (n.length < 2 || n.length > 3 || rows.length !== n.length) err(`${W}: the sort needs "title | group | group" (2 or 3 groups) and one line of items for each group`);
    else { const items = rows.flatMap((r, g) => r.split(/;\s+/).map(w => ({ w: w.replace(/;$/, ''), g }))); if (items.length < 8) err(`${W}: the sort has ${items.length} items. Use 4 to 6 in each group`); if (new Set(items.map(x => x.w)).size < items.length) err(`${W}: the sort repeats an item`); for (const x of items) if (noMath(x.w).length > 42) warn(`${W}: sort item is long to read while it falls: ${x.w}`); for (const x of n) if (x.length > 24) warn(`${W}: sort group name is long: ${x}`); SORTS.push({ id, t, n, items }); }
  } else err(`${W}: no "=== sort"`);
}
const ids = new Set(LESSONS.map(l => l.id)), seenT = {};
for (const l of LESSONS) for (const [t] of l.terms) { const k = t.toLowerCase(); if (seenT[k]) err(`lessons/${l.id}.md: the term "${t}" is already in ${seenT[k]}.md. Each term gets one card`); seenT[k] = l.id; }
for (const a of T.areas) { if (!LESSONS.some(l => l.d === a.id)) err(`area ${a.id} (${a.name}) has no lessons`); }
{ const w = T.areas.map(a => a.weight || LESSONS.filter(l => l.d === a.id).length), sum = w.reduce((a, b) => a + b, 0) || 1; if (T.exam && Math.abs(sum - 100) > 1) err(`area weights add up to ${sum}, not 100`); T.areas.forEach((a, i) => a.weight = T.exam ? w[i] : Math.round(w[i] / sum * 1000) / 10); }

// ---------- tests, tasks, drill, about ----------
const TESTS = [];
if (has('tests.md')) for (const block of read('tests.md').split(/^# /m).slice(1)) {
  const [h, ...rows] = lines(block), [id, title, min, after] = split(h), W = 'tests.md, ' + id, e = { id, title, minutes: +min || 0, ...(after ? { after: after.replace(/^after /, '') } : {}), questions: [] };
  if (!title || !/^[a-z0-9-]+$/.test(id)) err(`${W}: the heading is "# id | Title | minutes (0 for no limit) | after <lesson>" (leave out "after" for a final test)`);
  if (e.after && !ids.has(e.after)) err(`${W}: no lesson ${e.after}`);
  for (const r of rows) {
    const p = split(r), l = p.shift(), L = LESSONS.find(x => x.id === l); if (!L) { err(`${W}: start each question with a lesson id: ${noMath(r).slice(0, 60)}`); continue; }
    const k = (p[0] || '').match(/^\[(\d)\] /), n = k ? +k[1] : 1; if (k) p[0] = p[0].slice(k[0].length);
    if (p.length < 6 || (n === 1 && p.length !== 6)) { err(`${W}: needs "lesson | question | right | wrong | wrong | wrong | why": ${noMath(r).slice(0, 80)}`); continue; }
    e.questions.push({ l, d: L.d, q: p[0], a: p.slice(1, -1), why: p.at(-1), ...(n > 1 ? { n } : {}) });
  }
  TESTS.push(e);
}
if (!TESTS.length) err('tests.md: write at least one test'); else if (!TESTS.some(e => !e.after)) err('tests.md: the last test needs no "after", so that it counts as the final');
const TASKS = has('tasks.json') ? JSON.parse(math(fs.readFileSync(path.join(SRC, 'tasks.json'), 'utf8'), 'tasks.json')) : [];
for (const h of TASKS) { const W = `tasks.json, ${h.id}`; if (!h.id || !h.title || !h.task || !ids.has(h.l)) err(`${W}: needs id, title, task and "l" (a lesson id)`); if (!h.steps === !h.items) err(`${W}: needs either steps or items`); if (h.steps && !h.why) err(`${W}: needs "why"`); for (const it of h.items || []) { const o = it.options || h.options || []; if (!o.includes(it.a)) err(`${W}: the answer "${it.a}" isn't in the options`); if (o.some(isMath)) err(`${W}: drop-down options can't hold $formulas$. Use plain characters`); if (!it.why) err(`${W}: every item needs "why"`); } }
const DRILL = []; T.drill = { name: 'Quick drill', groups: [], ...T.drill };
if (has('drill.md')) read('drill.md').split(/^# /m).slice(1).forEach((block, g) => {
  const [h, ...rows] = lines(block), [name, ask, back] = split(h), P = rows.map(split), W = `drill.md, ${name}`; T.drill.groups[g] = name;
  if (!ask) err(`${W}: the heading is "# Group name | question | question for the other direction (optional)"`); if (P.length < 6) err(`${W}: needs at least 6 items`);
  const near = (x, y) => isFinite(x) && isFinite(y) ? -Math.abs(x - y) : (x[0] === y[0] ? 2 : 0) - Math.abs(x.length - y.length) / 6;
  const add = (q, a, s, rev) => { if (new Set(P.map(p => p[q])).size < P.length) err(`${W}: two items have the same ${q ? 'back' : 'front'}, so "${s}" has two right answers`); for (const p of P) { if (p.length < 2) { err(`${W}: an item is "front | back | note"`); continue; } DRILL.push({ k: `${g}${rev ? 'r' : ''}:${p[q]}`, g, q: p[q], s, a: p[a], n: p[2] || '', from: [...new Set(P.map(y => y[a]))].filter(y => y !== p[a]).sort((m, n) => near(p[a], n) - near(p[a], m)).slice(0, 7), ...(rev ? { rev: 1 } : {}) }); } };
  add(0, 1, ask); if (back) add(1, 0, back, true);
});
if (!has('about.md')) err('about.md is missing'); else T.about = read('about.md').trim();
for (const k of ['title', 'short', 'description']) if (isMath(T[k])) err(`topic.json: no formulas in "${k}"`);

// ---------- question quality ----------
const all = [...LESSONS.flatMap(l => l.q.map(q => ({ q: q[0], a: q[1], w: l.id }))), ...TESTS.flatMap(e => e.questions.filter(q => !q.n).map(q => ({ q: q.q, a: q.a, w: e.id })))], dup = {};
for (const x of all) { const k = x.q.toLowerCase().replace(/[^\w\uE000]+/g, ' '); if (dup[k]) err(`the same question is in ${dup[k]} and ${x.w}: ${noMath(x.q).slice(0, 70)}`); dup[k] = x.w; }
for (const [name, L] of [['quiz and test questions', all], ['case choices', CASES.flatMap(c => c.steps.map(s => ({ a: s.a.map(y => y.a) })))]]) { const n = L.filter(x => x.a[0].length > Math.max(...x.a.slice(1).map(y => y.length)) * 1.15).length, p = n / (L.length || 1) * 100; if (L.length > 11 && p > 35) err(`${name}: the right answer is clearly the longest in ${Math.round(p)}% of them, which gives it away. Trim right answers or fill out wrong ones until it's under 35%`); }

// ---------- saved progress must survive updates ----------
let old = null; try { old = new Function(execFileSync('git', ['-C', ROOT, 'show', `HEAD:${slug}/js/data.js`], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }) + ';return {LESSONS,APP_VERSION,HASH}')(); } catch { }
if (old && !renumber) for (const l of old.LESSONS) { const n = LESSONS.find(x => x.id === l.id); if (!n) err(`lesson ${l.id} was published and is gone. Keep its file name, or the person loses that progress`); else if (n.q.length < l.q.length) err(`lessons/${l.id}.md: had ${l.q.length} questions when published, now ${n.q.length}. Only add new ones at the end`); else if (l.q.filter((q, i) => n.q[i][0] !== q[0] && n.q.some(y => y[0] === q[0])).length) err(`lessons/${l.id}.md: published questions changed places. Put them back in order and add new ones at the end`); }

const D = LESSONS.reduce((a, l) => a + l.terms.length, 0);
console.log(`${T.title}: ${LESSONS.length} lessons, ${D} cards, ${LESSONS.reduce((a, l) => a + l.q.length, 0)} questions, ${TESTS.length} tests (${TESTS.reduce((a, e) => a + e.questions.length, 0)} questions), ${CASES.length} cases, ${SORTS.length} sorts, ${DRILL.length} drill items, ${TASKS.length} tasks, ${LESSONS.reduce((a, l) => a + l.v.length, 0)} videos`);
if (warns.length) console.log('Worth a look:\n' + warns.map(w => '  · ' + w).join('\n'));
if (errs.length && !draft) fail();
if (errs.length) console.log(`DRAFT, not ready to publish. ${errs.length} problem(s) left:\n` + errs.map(e => '  ✗ ' + e).join('\n'));

// ---------- colors and icon ----------
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v * (1 - t) + hex(b)[i] * t).toString(16).padStart(2, '0')).join('');
const lum = c => { const [r, g, b] = hex(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
if (!/^#[0-9a-f]{6}$/i.test(T.color)) { err('topic.json: "color" is like "#ffd21f"'); fail(); }
if ((lum(T.color) + .05) / (lum('#17140a') + .05) < 7) { err(`topic.json: color ${T.color} is too dark for the black text on it. Pick a brighter one`); fail(); }
if (!ICON[T.icon]) { err(`topic.json: no icon "${T.icon}". Use one of: ${Object.keys(ICON).join(', ')}`); fail(); }
const tint = `:root{--y:${T.color};--ye:${mix(T.color, '#000000', .15)};--yl:light-dark(${mix(T.color, '#ffffff', .68)},${mix(T.color, '#15140f', .74)})}@supports not (color:light-dark(red,red)){:root{--yl:${mix(T.color, '#ffffff', .68)}}}\n`;

// ---------- write the app ----------
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
for (const f of ['app.js', 'games.js', 'fig.js', 'update.js']) fs.copyFileSync(path.join(ENG, f), path.join(OUT, 'js', f));
fs.writeFileSync(path.join(OUT, 'style.css'), tint + fs.readFileSync(path.join(ENG, 'style.css'), 'utf8'));
for (const n of [180, 192, 512]) fs.writeFileSync(path.join(OUT, `icon-${n}.png`), require('./icon.js')(ICON[T.icon], T.color, n));
const { areas, title, short, description, color, exam, goal, tip, aboutTitle, aboutSub, about, links, checked, credit, game, drill } = T, used = JSON.stringify([LESSONS, TESTS, TASKS, CASES, SORTS, DRILL, about]);
const data = Object.entries({ TOPIC: { slug, title, short, areas, exam, goal, tip, aboutTitle, aboutSub, about, links, checked, credit, game, drill }, LESSONS, TESTS, TASKS, CASES, SORTS, DRILL, MATH: Object.fromEntries(Object.entries(MATH).filter(([k]) => used.includes(k))) }).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n');
const E = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="${T.lang || 'en'}"><head><meta charset="utf-8">
<title>${E(short)}</title><meta name="description" content="${E(description)}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="${color}">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${E(short)}"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><link rel="stylesheet" href="style.css"></head>
<body><main id="app" tabindex="-1"></main><nav id="nav" aria-label="Main"></nav><div id="toast" role="status"></div>
${['data', 'fig', 'update', 'games', 'app'].map(f => `<script src="js/${f}.js"></script>`).join('')}
</body></html>
`);
fs.writeFileSync(path.join(OUT, 'app.webmanifest'), JSON.stringify({ name: title, short_name: short, start_url: './', scope: './', display: 'standalone', background_color: color, theme_color: color, icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }));
const SHIP = ['index.html', 'style.css', 'js/data.js', 'js/fig.js', 'js/update.js', 'js/games.js', 'js/app.js', 'app.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const sum = crypto.createHash('sha256').update(data); for (const f of SHIP) if (f !== 'js/data.js') sum.update(fs.readFileSync(path.join(OUT, f)));
const HASH = sum.digest('hex').slice(0, 10), version = !old ? '1' : old.HASH === HASH ? old.APP_VERSION : String(+old.APP_VERSION + 1);
fs.writeFileSync(path.join(OUT, 'js/data.js'), `// Made by tools/build.js from topics/${slug}. Don't edit this file.\nconst APP_VERSION = '${version}', HASH = '${HASH}';\n${data}\n`);
fs.writeFileSync(path.join(OUT, 'sw.js'), `// Keeps the whole app on the phone. VERSION changes with every release.
const APP='study:${slug}:',VERSION=APP+'${version}-${HASH}',FILES=${JSON.stringify(['./', ...SHIP])};
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v=${HASH}',{cache:'reload'});if(!r.ok)throw Error(f);await c.put(f,r)}))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(APP)&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);

// ---------- home page ----------
const apps = fs.readdirSync(path.join(ROOT, 'topics')).filter(s => fs.existsSync(path.join(ROOT, s, 'index.html'))).map(s => ({ s: s + '/', ...JSON.parse(fs.readFileSync(path.join(ROOT, 'topics', s, 'topic.json'), 'utf8')) })).filter(a => !a.hidden);
const more = path.join(ROOT, 'topics', 'elsewhere.json'); if (fs.existsSync(more)) apps.push(...JSON.parse(fs.readFileSync(more, 'utf8')));
fs.writeFileSync(path.join(ROOT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Study apps</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>:root{color-scheme:light dark}body{margin:0 auto;max-width:640px;padding:max(28px,env(safe-area-inset-top)) 20px 40px;font:17px/1.5 -apple-system,system-ui,"Segoe UI",sans-serif;background:light-dark(#fff,#15140f);color:light-dark(#17140a,#f6f2e4)}h1{font-size:32px;line-height:1.15;margin:0 0 6px}p{margin:0 0 20px;color:light-dark(#635d4c,#b5ae9a)}a{display:flex;gap:14px;align-items:center;padding:14px 0;border-top:1px solid light-dark(#e6e1d2,#38352a);color:inherit;text-decoration:none}img{width:60px;height:60px;border-radius:14px;flex:none}b{display:block;font-size:19px;line-height:1.3}small{font-size:15px;line-height:1.4;display:block;color:light-dark(#635d4c,#b5ae9a)}</style></head>
<body><h1>Study apps</h1><p>Open one, tap Share, then Add to Home Screen. After that it works offline.</p>
${apps.map(a => `<a href="${E(a.s)}"><img src="${E(a.s)}icon-180.png" alt=""><span><b>${E(a.title)}</b><small>${E(a.description)}</small></span></a>`).join('\n')}
</body></html>
`);
console.log(`Built /${slug}/ version ${version}${old ? '' : ' (first release)'}`);
