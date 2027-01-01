// Diagram kit: icons and small drawing functions. Everything is drawn in code, so it works offline and follows light or dark mode.
const ICON = {
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7 8-7s8 2 8 7"/>',
users:'<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-4.500 3-6 7-6s7 1.500 7 6M16 4.500a3.500 3.500 0 0 1 0 7M18 14c2.500.5 4 2.500 4 6"/>',
admin:'<circle cx="10" cy="7.500" r="3.500"/><path d="M3 20c0-4.500 3-6.500 7-6.500M17.500 12l4 1.500v3c0 2.500-2 4-4 5-2-1-4-2.500-4-5v-3z"/>',
hacker:'<path d="M5 9h14l-1.500-5h-11zM3 9h18"/><circle cx="8.500" cy="13" r="2"/><circle cx="15.500" cy="13" r="2"/><path d="M10.500 13h3M6 21c0-2.500 2-4 6-4s6 1.500 6 4"/>',
laptop:'<rect x="5" y="5" width="14" height="10" rx="1.500"/><path d="M2 19h20"/>',
phone:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
server:'<rect x="4" y="3.500" width="16" height="7" rx="1.500"/><rect x="4" y="13.500" width="16" height="7" rx="1.500"/><path d="M8 7h.1M8 17h.1M12 7h4M12 17h4"/>',
db:'<ellipse cx="12" cy="5.500" rx="7.500" ry="3"/><path d="M4.500 5.500v13c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3v-13M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>',
cloud:'<path d="M7 19a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 9.500a4.800 4.800 0 0 1-.5 9.500z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z"/>',
lock:'<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500M12 14.500v2"/>',
unlock:'<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7a4 4 0 0 1 7.500-2"/>',
key:'<circle cx="7.500" cy="15.500" r="4"/><path d="m10.500 12.500 9-9M16 7l3 3"/>',
shield:'<path d="M12 3l8 3v5.500c0 5-3.500 8-8 9.500-4.500-1.500-8-4.500-8-9.500V6z"/>',
wall:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9.700h18M3 14.300h18M9 5v4.700M15 5v4.700M12 9.700v4.600M6 9.700v4.600M18 9.700v4.600M9 14.300V19M15 14.300V19"/>',
eye:'<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM4 4l16 16"/>',
hash:'<path d="M9 4 7 20M17 4l-2 16M4 9h16M4 15h16"/>',
pen:'<path d="m4 20 1-5L16 4l4 4L9 19zM13 7l4 4"/>',
cert:'<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M7 8h7M7 11h4"/><circle cx="16" cy="15" r="3"/><path d="m14.500 17.500-1 4 2.500-1.500 2.500 1.500-1-4"/>',
file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
folder:'<path d="M3 6h6l2 2.500h10V19H3z"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.500 7 8.500 6 8.500-6"/>',
chat:'<path d="M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5"/>',
call:'<path d="M5 3.500h4l1.500 5-2.500 2a13 13 0 0 0 5.500 5.500l2-2.500 5 1.500v4c0 1-1 1.500-2 1.500C11 20 4 13 3.500 5.500c0-1 .5-2 1.500-2z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
cal:'<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10.500 21h3"/>',
bug:'<rect x="8" y="8" width="8" height="12" rx="4"/><path d="M9 8a3 3 0 0 1 6 0M12 12v8M8 12H4M8 16H4.500M16 12h4M16 16h3.500M9 5 7.500 3M15 5l1.500-2"/>',
worm:'<path d="M3 17c0-4 4-4 4 0s4 4 4 0 4-4 4 0 5 3 5-2V9"/><circle cx="20" cy="7" r="2"/>',
skull:'<path d="M5 11a7 7 0 0 1 14 0c0 2.500-1 4-2.500 5v3.500h-9V16C6 15 5 13.500 5 11z"/><circle cx="9.500" cy="11.500" r="1.200"/><circle cx="14.500" cy="11.500" r="1.200"/><path d="M11 19.500V17M13 19.500V17"/>',
bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
flame:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 .5 1.500 1 2 2 2.500C10.500 8.500 11 5.500 12 3z"/>',
water:'<path d="M12 3.500c3 4 6 7 6 10.500a6 6 0 0 1-12 0c0-3.500 3-6.500 6-10.500z"/>',
fix:'<path d="M14.500 6.500a4.500 4.500 0 0 0-5.800 5.700L3.500 17.500l3 3 5.300-5.200a4.500 4.500 0 0 0 5.700-5.800l-2.800 2.800-3-.8-.7-3z"/>',
gear:'<circle cx="12" cy="12" r="3.500"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4M5.300 5.300l2.800 2.800M15.900 15.900l2.800 2.800M18.700 5.300l-2.800 2.800M8.100 15.900l-2.800 2.800"/>',
ok:'<path d="m5 13 4.500 4.500L19 7"/>',
no:'<path d="M6 6l12 12M18 6 6 18"/>',
ban:'<circle cx="12" cy="12" r="9"/><path d="M5.700 5.700l12.600 12.600"/>',
warn:'<path d="M12 4 2.500 20h19zM12 10v5M12 17.500v.1"/>',
sign:'<rect x="4" y="3" width="16" height="10" rx="1.500"/><path d="M12 13v8M8 7h8M8 10h5"/>',
camera:'<rect x="2.500" y="7" width="13" height="10" rx="2"/><path d="m15.500 11 6-3v8l-6-3"/>',
fence:'<path d="M4 21V7l2-3 2 3v14M10 21V7l2-3 2 3v14M16 21V7l2-3 2 3v14M2 11h20M2 16h20"/>',
door:'<path d="M6 21V3h12v18M3 21h18M14.500 12v.1"/>',
badge:'<rect x="5" y="6" width="14" height="15" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M8.500 18c.5-2 6.500-2 7 0M10 6V3h4v3"/>',
chip:'<rect x="6" y="6" width="12" height="12" rx="1.500"/><rect x="10" y="10" width="4" height="4"/><path d="M9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3"/>',
box:'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
layers:'<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>',
code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
search:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
scale:'<path d="M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z"/>',
money:'<circle cx="12" cy="12" r="9"/><path d="M15 8.500c-.5-1-1.500-1.500-3-1.500-2 0-3 1-3 2.300C9 12.500 15 11 15 14.500c0 1.500-1.200 2.500-3 2.500-1.600 0-2.700-.6-3.200-1.700M12 5v14"/>',
building:'<path d="M5 21V3h14v18M3 21h18M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-5h4v5"/>',
factory:'<path d="M3 21V10l6 4v-4l6 4V4h5v17zM7 17.500h2M12 17.500h2"/>',
wifi:'<path d="M2.500 9a14 14 0 0 1 19 0M6 12.700a9 9 0 0 1 12 0M9.300 16.300a4 4 0 0 1 5.400 0M12 19.500v.1"/>',
usb:'<rect x="8" y="9" width="8" height="12" rx="1.500"/><path d="M9.500 9V3h5v6M11 5.500h.1M13 5.500h.1"/>',
printer:'<path d="M7 8V3h10v5M7 17H3.500V8h17v9H17M7 14h10v7H7z"/>',
router:'<rect x="3" y="13" width="18" height="7" rx="1.500"/><path d="M7 16.500h.1M11 16.500h.1M17 13V5M13.500 7a5 5 0 0 1 7 0"/>',
split:'<path d="M3 12h6M9 12l6-7h6M9 12h12M9 12l6 7h6M18 2.500 21 5l-3 2.500M18 16.500l3 2.500-3 2.500"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
clip:'<path d="M9 5H5v16h14V5h-4M9 3h6v4H9zM8.500 12h7M8.500 16h5"/>',
chart:'<path d="M4 4v16h17M8 16v-4M12.500 16V8M17 16v-6"/>',
flag:'<path d="M5 21V4h13l-3 4.500 3 4.500H5"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
hand:'<path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V5.500a1.500 1.500 0 0 1 3 0V12V8.500a1.500 1.500 0 0 1 3 0V15c0 4-2.500 6-6 6-4 0-5-2-9-8 1-1.500 2.500-1 3-.5z"/>',
ai:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v1.500M15 13v1.500M2 13v3M22 13v3"/><circle cx="12" cy="3.500" r="1"/>',
heart:'<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z"/>',
truck:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>',
battery:'<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M22 11v3M7 11v3M11 11v3"/>',
loop:'<path d="M20 7v5h-5M4 17v-5h5M19 12a7.500 7.500 0 0 0-13.500-4M5 12a7.500 7.500 0 0 0 13.500 4"/>',
undo:'<path d="M8 4 3.500 8.500 8 13M4 8.500h10a6 6 0 0 1 0 12H9"/>',
copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H4v13h4"/>',
link:'<path d="M10 14a4 4 0 0 0 6 0l3.500-3.500a4 4 0 0 0-6-6L12 6M14 10a4 4 0 0 0-6 0L4.500 13.500a4 4 0 0 0 6 6L12 18"/>',
pin:'<path d="M12 21.500c-4.500-5-7-8.500-7-12a7 7 0 0 1 14 0c0 3.500-2.500 7-7 12z"/><circle cx="12" cy="9.500" r="2.500"/>',
trash:'<path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 21h10l1-14.500M10 11v6M14 11v6"/>',
mask:'<path d="M3 7c5 2 13 2 18 0 0 6-2 10-5.500 10-2 0-2-2-3.500-2s-1.500 2-3.500 2C5 17 3 13 3 7zM7 11h3M14 11h3"/>',
hook:'<path d="M15 3v11a5 5 0 0 1-10 0v-2l3.500 3M15 3h.1"/><circle cx="15" cy="4" r="1.500"/>',
qr:'<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2M20 14v2M14 20h2M18.500 18.500H20V20"/>',
bomb:'<circle cx="10" cy="14.500" r="6.500"/><path d="m14.500 9.500 2-2M16.500 7.500c1-2.500 3-2.500 4-1M19 2.500v1M21.500 9h.1"/>',
gift:'<rect x="4" y="11" width="16" height="10"/><path d="M3 7h18v4H3zM12 7v14M12 7C9 7 7 5.500 8 4s3.500 0 4 3c.5-3 3-4.500 4-3s-1 3-4 3z"/>',
star:'<path d="m12 3 2.700 6 6.300.700-4.700 4.300 1.300 6.500L12 17.200 6.400 20.500 7.700 14 3 9.700 9.300 9z"/>',
book:'<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>',
deal:'<path d="M2 8l4-2 6 2 6-2 4 2v8l-4 1M2 8v8l3 1 5 4 3-1 5-3M12 8l-3 4 2 1.500 3-2 4 4"/>',
card:'<rect x="2.500" y="5" width="19" height="14" rx="2"/><path d="M2.500 10h19M6 15h4"/>',
finger:'<path d="M6 19c1-2 1.500-4 1.500-7a4.500 4.500 0 0 1 9 0c0 2.500-.2 4.500-.7 6.500M12 12c0 4-.5 6.500-1.800 9M4 15c.3-1 .5-2 .5-3a7.500 7.500 0 0 1 15 0c0 1.500 0 3-.2 4"/>',
arrowup:'<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>',
arrowdown:'<path d="M12 4v15M5.500 12.500 12 19l6.500-6.500"/>',
swap:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
q:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500c0-3.300 5-3.300 5 0 0 2-2.500 2-2.500 4.500M12 17v.1"/>',
img:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.500"/><path d="m4 18 5.500-5 3.500 3 3-2.500 4.500 4"/>',
play:'<path d="M8 5v14l11-7z"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>', equal:'<path d="M5 9h14M5 15h14"/>', divide:'<path d="M5 12h14M12 6v.1M12 18v.1"/>', curve:'<path d="M4 4v16h16M6 17c6 0 8-4 13-12"/>', wave:'<path d="M2 12c2.500-9 5-9 7.500 0s5 9 7.500 0 3.500-6 5-5"/>', angle:'<path d="M19 5 5 19h15M11 13a8 8 0 0 1 2 6"/>', ruler:'<path d="M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2"/>', flask:'<path d="M10 3v6L4.500 19a1.500 1.500 0 0 0 1.500 2h12a1.500 1.500 0 0 0 1.500-2L14 9V3M8.500 3h7M7.500 15h9"/>', atom:'<circle cx="12" cy="12" r="1.500"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>', leaf:'<path d="M5 20C4 9 10 4 20 4c0 10-5 16-13 14M5 20c2-5 5-8 9-10"/>', crown:'<path d="M4 18 3 7l5 4 4-6 4 6 5-4-1 11zM4 21h16"/>', sword:'<path d="M20 3v4L9 18l-3-3L17 4zM4 14l6 6M7 17l-4 4"/>', ship:'<path d="M3 14h18l-3 6H6zM12 14V3l7 8h-7M12 5l-6 6h6"/>', temple:'<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18"/>', scroll:'<path d="M7 4h12v13a3 3 0 0 1-3 3H6a2 2 0 0 1-2-3h9v1a2 2 0 0 0 3 2M7 4v13M10 8h6M10 12h6"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', moon:'<path d="M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z"/>', music:'<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', brain:'<path d="M12 5a3 3 0 0 0-5.500 1A3.500 3.500 0 0 0 4 12a3.500 3.500 0 0 0 3 6 3 3 0 0 0 5 1zM12 5a3 3 0 0 1 5.500 1A3.500 3.500 0 0 1 20 12a3.500 3.500 0 0 1-3 6 3 3 0 0 1-5 1z"/>',
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || (console.error('no icon ' + n), '')}</svg>`;
const fe = s => (typeof unmath === 'function' ? unmath : String)(String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));
const fplain = s => String(s).replace(/\*\*/g, '');
// Tones: g good, r bad, b info, y highlight, n neutral.
const fig = (cap, inner) => `<figure class="fig">${inner}${cap ? `<figcaption>${fe(cap)}</figcaption>` : ''}</figure>`;
const fsvg = (h, cap, inner, top = 0) => fig(cap, `<svg class="dg" viewBox="0 ${top} 340 ${h - top}" role="img" aria-label="${String(fplain(cap)).replace(/\uE000\w+\uE001/g, 'formula').replace(/[&<>"]/g, '')}">${inner}</svg>`);
const wrap = (s, n) => { const o = ['']; for (const w of String(s).split(' ')) { const l = o[o.length - 1]; if (l && (l + ' ' + w).length > n) o.push(w); else o[o.length - 1] = l ? l + ' ' + w : w; } return o; };
const txt = (x, y, lines, cls = '', anchor = 'middle') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? 15 : 0}">${fe(l)}</tspan>`).join('')}</text>`;
function arrow(x1, y1, x2, y2, tone = 'n', o = '') {
  const a = Math.atan2(y2 - y1, x2 - x1), ex = x2 - 7 * Math.cos(a), ey = y2 - 7 * Math.sin(a), head = (x, y, a) => `<polygon class="h ${tone}" points="${[[0, 0], [-10, -5.500], [-10, 5.500]].map(([u, v]) => (x + u * Math.cos(a) - v * Math.sin(a)).toFixed(1) + ',' + (y + u * Math.sin(a) + v * Math.cos(a)).toFixed(1)).join(' ')}"/>`;
  const two = o.includes('2'), line = o.includes('-'), sx = two ? x1 + 7 * Math.cos(a) : x1, sy = two ? y1 + 7 * Math.sin(a) : y1, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<path class="l ${tone}${o.includes('.') ? ' dash' : ''}" d="M${sx.toFixed(1)} ${sy.toFixed(1)}L${(line ? x2 : ex).toFixed(1)} ${(line ? y2 : ey).toFixed(1)}"/>${line ? '' : head(x2, y2, a)}${two ? head(x1, y1, a + Math.PI) : ''}${o.includes('x') ? `<circle class="xb" cx="${mx}" cy="${my}" r="9"/><path class="xm" d="M${mx - 4} ${my - 4}l8 8M${mx + 4} ${my - 4}l-8 8"/>` : ''}`;
}
const node = (x, y, ic, tone = 'n') => `<rect class="nd ${tone}" x="${x - 22}" y="${y - 22}" width="44" height="44" rx="12"/><g class="ni ${tone}" transform="translate(${x - 13} ${y - 13}) scale(1.083)" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${ICON[ic] || (console.error('no icon ' + ic), '')}</g>`;
const F = {
  // steps: [icon, title, detail, tone]
  steps: (cap, a) => fig(cap, `<ol class="fs">${a.map(([i, t, d, k]) => `<li><span class="fi ${k || 'y'}">${ico(i)}</span><span><b>${fe(t)}</b>${d ? `<small>${fe(d)}</small>` : ''}</span></li>`).join('')}</ol>`),
  // vs: panels side by side [icon, title, tone, [lines]]; a line starting + or - gets a tick or cross. arrow=true joins them.
  vs: (cap, a, arrow) => fig(cap, `<div class="fv${arrow ? ' ar' : ''} c${a.length}">${a.map(([i, t, k, L]) => `<div class="${k}"><span class="fi ${k}">${ico(i)}</span><b>${fe(t)}</b>${(L || []).map(l => { const m = l.match(/^([+-]) (.*)/); return `<small class="${m ? (m[1] === '+' ? 'p' : 'm') : ''}">${m ? ico(m[1] === '+' ? 'ok' : 'no') : ''}<span>${fe(m ? m[2] : l)}</span></small>`; }).join('')}</div>`).join('')}</div>`),
  // mat: column heads, rows [label, ...cells]; a cell may be 'tone:text'
  mat: (cap, cols, rows) => fig(cap, `<table class="fm${cols.length > 3 ? ' w' : ''}"><thead><tr>${cols.map(c => `<th scope="col">${fe(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => { const m = String(c).match(/^([grbyn]):(.*)$/); return i ? `<td class="${m ? m[1] : ''}">${fe(m ? m[2] : c)}</td>` : `<th scope="row">${fe(c)}</th>`; }).join('')}</tr>`).join('')}</tbody></table>`),
  // doc: a mock screen, lines [text, note, tone]
  doc: (cap, title, a, mono) => fig(cap, `<div class="fd${mono ? ' mono' : ''}"><div class="ft">${fe(title)}</div>${a.map(([t, n, k]) => `<div class="fl ${n ? k || 'y' : ''}"><span>${fe(t)}</span>${n ? `<small>${fe(n)}</small>` : ''}</div>`).join('')}</div>`),
  // rings: nested layers from outside in [label, tone]
  rings: (cap, a) => fig(cap, `<div class="fr">${a.reduceRight((h, [l, k]) => `<div class="${k || 'n'}"><b>${fe(l)}</b>${h}</div>`, '')}</div>`),
  // stack: layers top to bottom [label, tone, note]
  stack: (cap, a) => fig(cap, `<div class="fk">${a.map(([l, k, n]) => `<div class="${k || 'n'}"><b>${fe(l)}</b>${n ? `<small>${fe(n)}</small>` : ''}</div>`).join('')}</div>`),
  // bars: [label, percent, shown value, tone]
  bars: (cap, a) => fig(cap, `<div class="fb">${a.map(([l, p, v, k]) => `<div><span>${fe(l)}</span><span class="tr"><i class="${k || 'y'}" style="width:${p}%"></i></span><b>${fe(v)}</b></div>`).join('')}</div>`),
  // seq: actors [icon, name, tone]; messages [from, to, text, tone, options] or [at, null, note, tone]
  seq(cap, A, M) {
    const n = A.length, X = A.map((_, i) => n === 2 ? [52, 288][i] : n === 3 ? [42, 170, 298][i] : [36, 125, 214, 303][i]); let y = 84, s = '';
    for (const [f, t, m, k, o] of M) {
      if (t === null) { const L = wrap(m, 24), w = Math.max(...L.map(l => l.length)) * 7 + 16, cx = Math.min(338 - w / 2, Math.max(2 + w / 2, X[f])); s += `<rect class="nt ${k || 'y'}" x="${cx - w / 2}" y="${y - 2}" width="${w}" height="${L.length * 15 + 10}" rx="8"/>` + txt(cx, y + 14, L, 'on' + (k || 'y')); y += L.length * 15 + 20; }
      else { const d = Math.abs(t - f), L = wrap(m, n === 2 ? 30 : d > 1 ? 32 : n === 3 ? 17 : 12), up = t > f ? 1 : -1; s += txt((X[f] + X[t]) / 2, y + 12, L, 'halo'); y += L.length * 15 + 6; s += arrow(X[f] + 3 * up, y, X[t] - 3 * up, y, k || 'n', o); y += 14; }
    }
    return fsvg(y + 4, cap, X.map(x => `<path class="life" d="M${x} 66V${y}"/>`).join('') + s + A.map(([i, l, k], j) => node(X[j], 24, i, k) + txt(X[j], 61, [l], 'b halo')).join(''));
  },
  // net: nodes {id:[x,y,icon,label,tone]}, links [a,b,label,tone,options], zones [x,y,w,h,label,tone]
  net(cap, N, L, Z = []) {
    const W = id => wrap(N[id][3], N[id][5] || 13), B = id => { const [x, y] = N[id]; return [x - 25, y - 25, x + 25, y + 25 + (N[id][3] ? W(id).length * 15 + 2 : 0)]; };
    const clip = (id, tx, ty) => { const [x, y] = N[id], b = B(id), dx = tx - x, dy = ty - y; const t = Math.min(dx > 0 ? (b[2] - x) / dx : dx < 0 ? (b[0] - x) / dx : 9, dy > 0 ? (b[3] - y) / dy : dy < 0 ? (b[1] - y) / dy : 9); return [x + dx * t, y + dy * t]; };
    Z = Z.map(z => { z = [...z]; for (const id in N) { const [x, y] = N[id]; if (x > z[0] && x < z[0] + z[2] && y > z[1] && y < z[1] + z[3]) z[3] = Math.max(z[3], B(id)[3] + 5 - z[1]); } return z; });
    const h = Math.max(...Object.keys(N).map(id => B(id)[3]), ...Z.map(z => z[1] + z[3])) + 3;
    const top = Math.max(0, Math.min(...Object.values(N).map(v => v[1] - 41), ...Z.map(z => z[1] - 2)));
    return fsvg(h, cap, Z.map(([x, y, w, hh, l, k]) => `<rect class="zn ${k || 'n'}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="14"/>` + txt(x + 10, y + 17, [l], 'zl ' + (k || 'n'), 'start')).join('') +
      L.map(([a, b, l, k, o]) => { const p = clip(a, N[b][0], N[b][1]), q = clip(b, N[a][0], N[a][1]), dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, x = (o || '').includes('x'); const T = l ? wrap(l, dy < 12 ? Math.max(8, Math.floor(dx / 6.300)) : 18) : []; return arrow(...p, ...q, k, o) + (l ? dy < 12 ? txt(mx, my - (x ? 14 : 8) - (T.length - 1) * 15, T, 'halo') : dx < 12 ? txt(mx + (x ? 14 : 9), my + 4 - (T.length - 1) * 7, T, 'halo', 'start') : txt(mx, my + 4 - (T.length - 1) * 7, T, 'halo') : ''); }).join('') +
      Object.keys(N).map(id => { const [x, y, i, , k] = N[id]; return node(x, y, i, k) + (N[id][3] ? txt(x, y + 38, W(id), 'b halo') : ''); }).join(''), top);
  },
  // line: a timeline. marks [x 0-100, icon, label, tone], spans [from, to, label, tone]
  line(cap, M, S) {
    const X = p => 30 + p * 2.800; return fsvg(108 + S.length * 44, cap, `<path class="l n" d="M8 74H332"/>` + M.map(([p, i, l, k]) => `<path class="life" d="M${X(p)} 74V${96 + S.length * 44}"/>` + node(X(p), 42, i, k) + txt(X(p), 13, [l], 'b')).join('') + S.map(([a, b, l, k], j) => `<rect class="nt ${k}" x="${X(a) + 2}" y="${92 + j * 44}" width="${X(b) - X(a) - 4}" height="34" rx="9"/>` + txt((X(a) + X(b)) / 2, 114 + j * 44, [l], 'on' + k)).join(''));
  },
  // plot: a graph. o = {x:[from,to], y:[from,to], xl, yl, ticks:[[x,label]..], yticks:[[y,label]..]}; curves [points, tone, label, labelX, labelY, dashed];
  // marks [x, y, label, tone, side] (side l, r, t or b; tone o is a hollow dot); shade [points, tone]. The build turns formulas like "x^2" into points.
  plot(cap, o, curves = [], marks = [], shade = []) {
    const L = 34, W = 296, T = 10, H = 210, px = x => L + (x - o.x[0]) / (o.x[1] - o.x[0]) * W, py = y => T + H - (y - o.y[0]) / (o.y[1] - o.y[0]) * H, f = n => n.toFixed(1);
    const ax = Math.min(Math.max(px(0), L), L + W), ay = Math.min(Math.max(py(0), T), T + H), id = 'c' + Math.random().toString(36).slice(2, 8);
    const path = P => P.map(seg => seg.map(([x, y], i) => (i ? 'L' : 'M') + f(px(x)) + ' ' + f(py(y))).join('')).join('');
    const tone = k => ({ g: 'var(--ok)', r: 'var(--bad)', b: 'var(--blue)', y: 'var(--ye)' })[k] || 'var(--nb)', soft = k => ({ g: 'var(--okbg)', r: 'var(--badbg)', b: 'var(--bl)' })[k] || 'var(--yl)';
    const put = { r: [10, 4, 'start'], l: [-10, 4, 'end'], t: [0, -12, 'middle'], b: [0, 22, 'middle'] };
    return fsvg(T + H + 26, cap, `<clipPath id="${id}"><rect x="${L}" y="${T}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${shade.map(([P, k]) => `<path d="${path(P)}Z" style="fill:${soft(k)}"/>`).join('')}</g>` +
      arrow(L - 4, ay, L + W + 6, ay) + arrow(ax, T + H + 4, ax, T - 6) + (o.ticks || []).map(([x, l]) => `<path class="l n" d="M${f(px(x))} ${f(ay - 4)}v8"/>` + txt(px(x), ay + 19, [l ?? x], 'halo')).join('') + (o.yticks || []).map(([y, l]) => `<path class="l n" d="M${f(ax - 4)} ${f(py(y))}h8"/>` + txt(ax - 8, py(y) + 4, [l ?? y], 'halo', 'end')).join('') +
      txt(L + W + 4, ay - 10, [o.xl ?? 'x'], 'b halo', 'end') + txt(ax + 12, T + 6, [o.yl ?? 'y'], 'b halo', 'start') +
      `<g clip-path="url(#${id})">${curves.map(([P, k, , , , d]) => `<path d="${path(P)}" style="fill:none;stroke:${tone(k)};stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round${d ? ';stroke-dasharray:7 7' : ''}"/>`).join('')}</g>` +
      curves.map(([, , l, x, y]) => l ? txt(px(x), py(y), [l], 'b halo') : '').join('') + marks.map(([x, y, l, k, s]) => { const [dx, dy, a] = put[s || 'r']; return `<circle cx="${f(px(x))}" cy="${f(py(y))}" r="6" style="${k === 'o' ? 'fill:var(--card);stroke:var(--ink);stroke-width:2.5' : `fill:${tone(k)};stroke:var(--card);stroke-width:2`}"/>` + (l ? txt(px(x) + dx, py(y) + dy, [l], 'b halo', a) : ''); }).join(''));
  },
  // draw: your own SVG in a 340-wide box, for anything the other figures can't show. Use the classes in style.css so dark mode works.
  draw: (cap, h, inner) => fsvg(h, cap, inner),
  // ring: a cycle of up to 6 steps [icon, label, tone]
  ring(cap, a, mid) {
    const R = 106, c = [170, 142], P = a.map((_, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / a.length; return [c[0] + R * 1.150 * Math.cos(t), c[1] + R * Math.sin(t)]; });
    return fsvg(Math.max(...P.map((p, i) => p[1] + 25 + wrap(a[i][1], 13).length * 15)) + 6, cap, P.map((p, i) => { const q = P[(i + 1) % a.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], g1 = u[1] > .3 ? 46 : 34, g2 = u[1] < -.3 ? 46 : 32; return d > g1 + g2 + 12 ? arrow(p[0] + u[0] * g1, p[1] + u[1] * g1, q[0] - u[0] * g2, q[1] - u[1] * g2, 'n') : ''; }).join('') + a.map(([i, l, k], j) => node(P[j][0], P[j][1], i, k || 'y') + txt(P[j][0], P[j][1] + 38, wrap(l, 13), 'b halo')).join('') + (mid ? txt(c[0], c[1] - 2, wrap(mid, 14), 'b') : ''));
  },
};
