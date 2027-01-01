#!/usr/bin/env node
// Looks up every video in a topic on YouTube and prints its real title and channel, so that you can see that each one exists, can be
// opened and matches the lesson. Usage: node tools/videos.js <slug>, or node tools/videos.js <id> <id> … to try ids before using them.
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const a = process.argv.slice(2), dir = path.join(__dirname, '..', 'topics', a[0] || '-', 'lessons'), L = [];
if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).sort()) { const s = fs.readFileSync(path.join(dir, f), 'utf8').split(/^=== videos\s*$/m)[1]; if (s) for (const r of s.split(/^===/m)[0].trim().split('\n').filter(Boolean)) { const [t, id, by] = r.split(' | ').map(x => x.trim()); L.push({ f, t, id, by }); } }
else for (const id of a) L.push({ f: '', t: '', id, by: '' });
const one = v => new Promise(ok => execFile('curl', ['-sS', '-m', '20', '-w', '\n%{http_code}', 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v.id)], (e, out = '') => { const i = out.lastIndexOf('\n'), code = out.slice(i + 1); let j = null; try { j = JSON.parse(out.slice(0, i)); } catch { } ok(j ? `ok   ${v.f} ${v.id}  "${j.title}" by ${j.author_name}${v.t ? `\n       listed as "${v.t}" by ${v.by}` : ''}` : `BAD  ${v.f} ${v.id}  ${v.t} (answer ${code || e})`); }));
(async () => { let bad = 0; for (let i = 0; i < L.length; i += 8) for (const r of await Promise.all(L.slice(i, i + 8).map(one))) { console.log(r); if (r.startsWith('BAD')) bad++; } console.log(`${L.length} videos, ${bad} to replace`); process.exit(bad ? 1 : 0); })();
