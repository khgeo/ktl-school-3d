// Procedural 3D model of Hun Sen Kampong Tralach High School.
// Units are metres. x = along the campus axis, z = across it, y = up.
// Origin = UTM 48N (EPSG:32648) E 468848.90, N 1318890.55; campus x axis points 16 degrees south of east.
import * as THREE from 'three';

export const GEO = { E: 468848.895, N: 1318890.55, rot: 16 };
export const EXT = { x0: -262, z0: -150, w: 560, h: 300 };
export const toUTM = (x, z) => {
  const t = GEO.rot * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return [GEO.E + c * x - s * z, GEO.N - (s * x + c * z)];
};
const SCHOOL_KM = 'វិទ្យាល័យ ហ៊ុន សែន កំពង់ត្រឡាច';
const DONOR = 'អំណោយ សម្តេចតេជោ ហ៊ុន សែន និង សម្តេចកិត្តិព្រឹទ្ធបណ្ឌិត ប៊ុន រ៉ានី';
const SCHOOL_EN = 'HUN SEN KAMPONG TRALACH HIGH SCHOOL';

// rot: degrees clockwise in plan. front: 1 = faces +z, -1 = faces -z
export const BUILDINGS = [
  { id: 'main', type: 'block', km: 'អគារ E (ខាងជើង)', en: 'Building E (north)', x: -33.9, z: -91.6, w: 57.5, d: 13.2, rot: 2.6, front: 1, n: 3, gable: true, sign: true, edit: true },
  { id: 'ne', type: 'block', km: 'អគារសិក្សា (ឦសាន)', en: 'Classroom block (north-east)', x: 155.2, z: -111.9, w: 53.6, d: 14.2, rot: 0.4, front: 1, n: 3, gable: true, edit: true },
  { id: 'se', type: 'block', km: 'អគារសិក្សា (អាគ្នេយ៍)', en: 'Classroom block (south-east)', x: 136.6, z: 79, w: 53.8, d: 12.8, rot: -4, front: -1, n: 3, gable: true, edit: true },
  { id: 's', type: 'block', km: 'អគារសិក្សា (ខាងត្បូង)', en: 'Classroom block (south)', x: -36.3, z: 82.6, w: 57, d: 11.4, rot: -4, front: -1, n: 3, gable: true, edit: true },
  { id: 'sw', type: 'block', km: 'អគារសិក្សា (និរតី)', en: 'Classroom block (south-west)', x: -144.3, z: 88.3, w: 54.6, d: 11.6, rot: -3.6, front: -1, n: 2, gable: true, old: true, wall: 'cream', edit: true },
  { id: 'on', type: 'block', km: 'អគារដំបូលក្បឿងទឹកក្រូច (ខាងជើង)', en: 'Orange-tile block (north)', x: 22.4, z: -90.8, w: 41, d: 10.8, rot: 2, front: 1, n: 1, roof: 'orange', wall: 'cream', edit: true },
  { id: 'os', type: 'block', km: 'អគារដំបូលក្បឿងទឹកក្រូច (ខាងត្បូង)', en: 'Orange-tile block (south)', x: 14, z: 78.2, w: 41, d: 10.4, rot: -4.2, front: -1, n: 1, roof: 'orange', wall: 'cream', edit: true },
  { id: 'ma', type: 'block', km: 'អគារដំបូលស័ង្កសីខៀវ', en: 'Teal-roof block', x: -145.2, z: -97.4, w: 41, d: 11, rot: 2, front: 1, n: 1, roof: 'teal', wall: 'cream', edit: true },
  { id: 'mb', type: 'block', km: 'អគារដំបូលស័ង្កសីស', en: 'White-roof block', x: -90, z: -95.4, w: 41.3, d: 11, rot: 2, front: 1, n: 1, roof: 'mint', wall: 'cream', edit: true },
  { id: 'we', type: 'hall', km: 'អគារដំបូលស (ខាងកើត)', en: 'White-roof hall (east)', x: 58.5, z: -60, w: 31, d: 10.5, rot: 91, front: 1, n: 1, roof: 'mint', porch: true, edit: true },
  { id: 'admin', type: 'admin', km: 'ទីចាត់ការ (អគារ A)', en: 'Office (Building A)', x: -5.9, z: -8.2, w: 27, d: 11, rot: 92, front: 1, n: 1 },
  { id: 'lib', type: 'lib', km: 'ទីចាត់ការចាស់', en: 'Old office', x: -15, z: -34.6, w: 17, d: 11, rot: 90.5, front: -1, n: 1 },
  { id: 'red', type: 'pavilion', open: true, km: 'រោងសម្រាក', en: 'Open rest pavilion', x: -13.3, z: 11.7, w: 16.6, d: 10.4, rot: 1.5, front: 1, roof: 'redmetal', hip: true, h: 3.4 },
  { id: 'can', type: 'shed', km: 'កន្លែងផ្ញើកង់-ម៉ូតូ', en: 'Bicycle and motorbike parking', x: -201.4, z: 68.6, w: 24, d: 18, rot: 87.5, front: 1, roof: 'redmetal', open: true, h: 4.2 },
  { id: 'gr', type: 'shed', km: 'អាហារដ្ឋាន', en: 'Canteen', x: -88, z: 95, w: 47, d: 14, rot: -3.5, front: -1, roof: 'grey', h: 3.4 },
  { id: 'fut', type: 'shed', km: 'បន្ទប់ទីលានហ្វូតសាល់', en: 'Futsal clubhouse', x: -192.5, z: -26, w: 12, d: 7, rot: 1, front: -1, roof: 'blue', h: 3 },
  { id: 't1', type: 'wc', lean: true, x: 2.8, z: .8, w: 6, d: 3.6, rot: 91, front: 1, roof: 'redmetal', h: 2.6 },
  { id: 't2', type: 'wc', km: 'បន្ទប់ទឹក', en: 'Toilets', x: 3.5, z: 12.3, w: 9.6, d: 5, rot: 91, front: 1, roof: 'redmetal', hip: true, h: 2.8 },
  { id: 'gd', type: 'shed', x: -197.3, z: -8.6, w: 3.6, d: 3.4, rot: 0, front: 1, roof: 'blue', h: 2.7 },
  { id: 'gate', type: 'gate', km: 'ក្លោងទ្វារ', en: 'Main gate', x: -216.6, z: -16.2, w: 14, d: 2.6, rot: 92, front: 1, n: 1 },
];
export const PLACES = [
  { id: 'stadium', km: 'ទីលានកីឡា', en: 'Sports field', x: 131, z: -21, h: 3 },
  { id: 'futsal', km: 'ទីលានបាល់ទាត់ស្តង់ដារ', en: 'Standard football pitch (turf)', x: -191, z: -60, h: 7 },
  { id: 'pond', km: 'ស្រះទឹក', en: 'Pond', x: 230, z: -20, h: 2 },
  { id: 'round', km: 'បង្គោលទង់ជាតិ', en: 'National flagpole', x: -66.5, z: -9.5, h: 9 },
  { id: 'court', km: 'ទីលានបាល់បោះ', en: 'Concrete court', x: -143, z: 15, h: 4 },
];

/* ---------- small seeded random ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- canvas textures ---------- */
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const tile = (base, dark, light) => cv(256, 256, (g, w, h) => {
  // 2 m x 2 m of roof tile: 8 columns x 6 courses
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const cw = w / 8, ch = h / 6;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
    const x = c * cw, y = r * ch, v = rnd();
    g.globalAlpha = .28 * v; g.fillStyle = v > .5 ? light : dark; g.fillRect(x, y, cw, ch);
    g.globalAlpha = 1; const l = g.createLinearGradient(x, 0, x + cw, 0);
    l.addColorStop(0, 'rgba(0,0,0,.34)'); l.addColorStop(.35, 'rgba(255,255,255,.10)'); l.addColorStop(1, 'rgba(0,0,0,.12)');
    g.fillStyle = l; g.fillRect(x, y, cw, ch);
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x, y + ch - 4, cw, 4);
  }
});
const ribs = (base) => cv(128, 128, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(i * 16, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(i * 16 + 3, 0, 3, h); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,40,20,${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 20, 3); }
});
const windowTex = (lit) => cv(256, 192, (g, w, h) => {
  g.fillStyle = lit ? '#000' : '#f4f6f8'; g.fillRect(0, 0, w, h);
  const n = 4, pw = (w - 16) / n;
  for (let i = 0; i < n; i++) {
    const x = 8 + i * pw, l = g.createLinearGradient(0, 0, 0, h);
    if (lit) { l.addColorStop(0, '#ffdf9a'); l.addColorStop(1, '#c98f45'); } else { l.addColorStop(0, '#2b3540'); l.addColorStop(1, '#55626d'); }
    g.fillStyle = l; g.fillRect(x + 3, 10, pw - 6, h - 20);
    if (!lit) { g.fillStyle = 'rgba(205,215,220,.55)'; if (i % 3 == 1) g.fillRect(x + 3, 10, pw * .55, h - 20); }
    g.strokeStyle = lit ? '#2a1c08' : '#20262c'; g.lineWidth = 2;
    for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x + k * pw / 6, 10); g.lineTo(x + k * pw / 6, h - 10); g.stroke(); }
    g.beginPath(); g.moveTo(x, h * .5); g.lineTo(x + pw, h * .5); g.stroke();
  }
});
const doorTex = () => cv(160, 256, (g, w, h) => {
  g.fillStyle = '#f2f4f6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9d0d8'; g.fillRect(8, 8, w - 16, h - 8);
  for (const x of [10, 82]) {
    g.fillStyle = '#eef1f4'; g.fillRect(x, 10, 68, h - 10);
    g.strokeStyle = '#a9b3bd'; g.lineWidth = 3; g.strokeRect(x + 8, 22, 52, 92); g.strokeRect(x + 8, 128, 52, 110);
    g.fillStyle = '#44525e'; g.fillRect(x + 12, 26, 44, 84);
  }
});
const louvre = () => cv(256, 64, (g, w, h) => {
  g.fillStyle = '#fbfcfd'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) { g.fillStyle = '#4a545e'; g.fillRect(8 + i * 124, 7 + k * 14, 116, 7); g.fillStyle = '#aab3bc'; g.fillRect(8 + i * 124, 7 + k * 14, 116, 2); }
});
const railTex = () => cv(256, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#fafcfe'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 16, w, 10); g.fillRect(0, 34, w, 7);
  for (let i = 0; i < 16; i++) g.fillRect(i * 16 + 4, 0, 6, h);
});
const signTex = (lines, o = {}) => cv(1024, o.h || 128, (g, w, h) => {
  g.fillStyle = o.bg || '#14202b'; g.fillRect(0, 0, w, h); g.strokeStyle = o.line || '#e9eef2'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, f, size, y, col] of lines) {
    let s = size; do { g.font = `${s}px ${f}`; s -= 2; } while (g.measureText(t).width > w - 70 && s > 10);
    g.fillStyle = col; g.fillText(t, w / 2, y * h);
  }
});
const emblem = () => cv(256, 256, (g) => {
  g.translate(128, 128); const C = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  C(126, '#123f5c'); C(118, '#f3c33b'); g.save(); g.beginPath(); g.rect(0, -128, 128, 256); g.clip(); C(118, '#1b8a66'); g.restore(); C(84, '#f5f8f6');
  g.fillStyle = '#123f5c'; // open book
  g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(-32, -46, -60, -28); g.lineTo(-60, 34); g.quadraticCurveTo(-32, 18, 0, 42); g.quadraticCurveTo(32, 18, 60, 34); g.lineTo(60, -28); g.quadraticCurveTo(32, -46, 0, -22); g.fill();
  g.strokeStyle = '#f5f8f6'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 40); g.stroke();
});
const flagTex = () => cv(300, 192, (g, w, h) => {
  g.fillStyle = '#032ea1'; g.fillRect(0, 0, w, h); g.fillStyle = '#e00025'; g.fillRect(0, h / 4, w, h / 2); g.fillStyle = '#fff';
  g.fillRect(95, 124, 110, 10); g.fillRect(103, 112, 94, 10);
  for (const [x, t, b] of [[112, 86, 10], [150, 62, 14], [188, 86, 10]]) { g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x + b, 95, x + b, 112); g.lineTo(x - b, 112); g.quadraticCurveTo(x - b, 95, x, t); g.fill(); }
});
const letter = t => cv(64, 64, (g) => { g.fillStyle = '#e2e5ea'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2f5d9b'; g.font = '700 54px "Kantumruy Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 35); });
const leafTex = () => cv(256, 256, (g, w) => {
  g.clearRect(0, 0, w, w);
  for (let i = 0; i < 620; i++) {
    const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 112, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, v = 130 + rnd() * 125 | 0;
    g.fillStyle = `rgb(${v},${v},${v * .86 | 0})`; g.save(); g.translate(x, y); g.rotate(rnd() * 6.28); g.beginPath(); g.ellipse(0, 0, 7.5 + rnd() * 4, 3 + rnd() * 1.8, 0, 0, 7); g.fill(); g.restore();
  }
});
const frondTex = () => cv(256, 96, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.lineWidth = 4;
  for (let i = 0; i < 46; i++) { const x = 6 + i * 5, l = 44 * Math.sin(Math.min(1, (i + 5) / 22) * 1.57) * (1 - i / 62), v = 170 + rnd() * 80 | 0; g.strokeStyle = `rgb(${v},${v},${v * .8 | 0})`; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 18, 48 + s * l); g.stroke(); } }
  g.strokeStyle = '#e8e4b8'; g.beginPath(); g.moveTo(0, 48); g.lineTo(248, 48); g.stroke();
});

export async function makeMaterials(base = '') {
  try { await Promise.race([Promise.all([document.fonts.load('60px Moul', SCHOOL_KM), document.fonts.load('60px "Kantumruy Pro"', SCHOOL_EN)]), new Promise(r => setTimeout(r, 4000))]); } catch { }
  const ground = await new THREE.TextureLoader().loadAsync(base + 'ground.jpg');
  ground.colorSpace = THREE.SRGBColorSpace; ground.anisotropy = 8; ground.userData.mimeType = 'image/jpeg'; ground.flipY = false;
  const M = (name, o) => { const m = new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }); m.name = name; return m; };
  const two = { side: THREE.DoubleSide }, cut = { alphaTest: .45, side: THREE.DoubleSide };
  const R = (n, c, o) => M(n, { map: tex(c, { rep: 1 }), ...two, ...o });
  const foliage = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; return m; }; // same light on both sides of a leaf
  return {
    ground: M('ground', { map: ground, roughness: 1 }), groofs: M('neighbour_roofs', { map: ground, ...two }),
    wall: M('wall', { color: '#e2e5ea' }), cream: M('wall_cream', { color: '#ecd6a0' }), dado: M('wall_base', { color: '#b98476' }), ochre: M('wall_ochre', { color: '#e3b067' }), peach: M('fence_peach', { color: '#eea27c' }), shut: M('shutter_blue', { map: tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#24408f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let k = 0; k < 13; k++) { g.fillStyle = '#4c69b8'; g.fillRect(8 + i * 60, 8 + k * 9, 50, 4); g.fillStyle = '#152a66'; g.fillRect(8 + i * 60, 13 + k * 9, 50, 2); } })) }), gold: M('statue_gold', { color: '#b8923a', roughness: .38, metalness: .45 }), stone: M('statue_stone', { color: '#6d6248', roughness: .6 }), skin: M('statue_skin', { color: '#f1dccb' }), jean: M('statue_blue', { color: '#3a6ea5' }), tank: M('water_tank_blue', { color: '#2238b8', roughness: .4 }), lblue: M('tower_blue', { color: '#8fb9d6' }), gpost: M('net_post_green', { color: '#2f8a3c' }), btile: R('roof_brown_tile', tile('#8a5f50', '#553528', '#ad8270')),
    board: M('info_board', { map: tex(cv(256, 160, (g, w, h) => { g.fillStyle = '#f4f7fa'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c4fa3'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#e9eff8'; g.fillRect(60, 22, 136, 14); for (let k = 0; k < 5; k++) g.fillRect(28, 52 + k * 18, 200 - k * 13, 7); })) }), ixora: M('hedge_flower', { map: tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#3c5a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgb(${55 + rnd() * 60 | 0},${85 + rnd() * 70 | 0},${25 + rnd() * 30 | 0})`; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 5, 2 + rnd() * 3); } for (let i = 0; i < 170; i++) { g.fillStyle = rnd() < .5 ? '#d8452e' : '#e8793f'; g.fillRect(rnd() * w, rnd() * h, 4, 3); } }), { rep: 1 }), roughness: 1 }),
    letE: M('letter_E', { map: tex(letter('E')) }), letA: M('letter_A', { map: tex(letter('A')) }), arch: M('sign_old_office', { map: tex(signTex([['ទីចាត់ការ', 'Moul', 120, .54, '#d9c25a']], { h: 220, bg: '#a9bcc4', line: '#a9bcc4' })) }), white: M('white', { color: '#f6f7f8' }), dark: M('dark', { color: '#39424b' }),
    gwall: M('gate_wall', { color: '#eceae4' }), floor: M('floor', { color: '#b9b3a8' }), hw: M('house_wall', { color: '#cfc6b8' }),
    tile: R('roof_red_tile', tile('#b5483f', '#7c2822', '#d5695c')), old: R('roof_old_tile', tile('#a8534a', '#5e2f2a', '#c57a6c')), orange: R('roof_orange_tile', tile('#cf6236', '#8c3818', '#f08d58')),
    teal: R('roof_teal', ribs('#9fc9c8')), mint: R('roof_white', ribs('#dfe9e6')), redmetal: R('roof_red_metal', ribs('#b04244')), blue: R('roof_blue', ribs('#2f4f93')), grey: R('roof_grey', ribs('#b3b1aa')), brown: R('roof_brown', ribs('#6d4a42')),
    shade: M('shade_net', { color: '#26282b', transparent: true, opacity: .86, ...two }),
    win: M('window', { map: tex(windowTex()), emissiveMap: tex(windowTex(1)), emissive: '#ffffff', emissiveIntensity: 0, roughness: .4 }),
    door: M('door', { map: tex(doorTex()) }), louv: M('louvre', { map: tex(louvre()) }), rail: M('railing', { map: tex(railTex(), { rep: 1 }), ...cut }),
    sign: M('sign_main', { map: tex(signTex([[DONOR, 'Moul', 52, .52, '#26364a']], { bg: '#f3f5f7', line: '#cfd6dc' })), roughness: .5 }),
    gsign: M('sign_gate', { map: tex(signTex([[SCHOOL_KM, 'Moul', 76, .34, '#f0c95a'], [SCHOOL_EN, '"Kantumruy Pro"', 46, .74, '#f0c95a']], { h: 200, bg: '#15181b', line: '#8b8f92' })), roughness: .5 }),
    osign: M('sign_office', { map: tex(signTex([['ទីចាត់ការ', 'Moul', 84, .37, '#f0c95a'], [DONOR, 'Moul', 34, .66, '#f0c95a'], ['ព.ស. ២៥៦៦                                            គ.ស. ២០២២', '"Kantumruy Pro"', 30, .85, '#f0c95a']], { h: 230, bg: '#2a3138', line: '#ffffff' })), roughness: .5 }),
    signN: M('sign_to_kampong_chhnang', { map: tex(signTex([['↑  ក្រុងកំពង់ឆ្នាំង  38 km', '"Kantumruy Pro"', 104, .3, '#ffffff'], ['Kampong Chhnang', '"Kantumruy Pro"', 84, .72, '#ffffff']], { h: 340, bg: '#1550a0', line: '#ffffff' })), roughness: .5 }),
    signS: M('sign_to_phnom_penh', { map: tex(signTex([['↑  ភ្នំពេញ  52 km', '"Kantumruy Pro"', 120, .3, '#ffffff'], ['Phnom Penh', '"Kantumruy Pro"', 96, .72, '#ffffff']], { h: 340, bg: '#1550a0', line: '#ffffff' })), roughness: .5 }),
    plaq: M('plaque', { map: tex(signTex([['សូមស្វាគមន៍', 'Moul', 120, .52, '#ffe9a0']], { h: 230, bg: '#b3262c', line: '#f0c95a' })) }),
    emb: M('emblem', { map: tex(emblem()), alphaTest: .5 }), flag: M('flag', { map: tex(flagTex()), ...two }),
    leaf: foliage(M('leaf', { map: tex(leafTex()), ...cut, alphaTest: .5, roughness: .9 })), frond: foliage(M('frond', { map: tex(frondTex()), ...cut })), bark: M('bark', { color: '#6f5a45' }),
    hedge: M('hedge', { map: tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#35511f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgb(${50 + rnd() * 60 | 0},${80 + rnd() * 70 | 0},${25 + rnd() * 30 | 0})`; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 5, 2 + rnd() * 3); } }), { rep: 1 }), roughness: 1 }), kerbY: M('kerb_yellow', { color: '#d9a92b' }), kerbB: M('kerb_black', { color: '#2b2b2b' }),
    metal: M('metal', { color: '#dfe4e8', roughness: .45 }), net: M('fence', { color: '#8fa39a', transparent: true, opacity: .22, ...two, depthWrite: false }),
    water: M('water', { color: '#7f908c', roughness: .3 }), soil: M('soil', { color: '#8d7355', roughness: 1 }), around: M('around', { color: '#8d9a62', roughness: 1 }), brick: M('terrace', { color: '#c9a899' }),
    orangeP: M('orange_paint', { color: '#e08347' }),
  };
}

/* ---------- geometry collector: polygons merged per material ---------- */
class Col {
  constructor() { this.m = new Map(); }
  b(k) { let a = this.m.get(k); if (!a) this.m.set(k, a = { p: [], n: [], u: [] }); return a; }
  poly(k, pts, uv) {
    const a = this.b(k), P = pts, e1 = [0, 1, 2].map(i => P[1][i] - P[0][i]), e2 = [0, 1, 2].map(i => P[2][i] - P[0][i]);
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const L = Math.hypot(...n) || 1; n = n.map(v => v / L);
    for (let i = 1; i < P.length - 1; i++) for (const j of [0, i, i + 1]) { a.p.push(...P[j]); a.n.push(...n); a.u.push(...(uv ? uv[j] : [0, 0])); }
  }
  box(k, x, y, z, w, h, d) { // x,z centre; y base
    const a = x - w / 2, b = x + w / 2, c = y, e = y + h, f = z - d / 2, g = z + d / 2, U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    this.poly(k, [[a, c, g], [b, c, g], [b, e, g], [a, e, g]], U); this.poly(k, [[b, c, f], [a, c, f], [a, e, f], [b, e, f]], U);
    this.poly(k, [[b, c, g], [b, c, f], [b, e, f], [b, e, g]], U); this.poly(k, [[a, c, f], [a, c, g], [a, e, g], [a, e, f]], U);
    this.poly(k, [[a, e, g], [b, e, g], [b, e, f], [a, e, f]], U); if (y > .02) this.poly(k, [[a, c, f], [b, c, f], [b, c, g], [a, c, g]], U);
  }
  // upright picture plane. s: 'f' faces +z, 'b' -z, 'r' +x, 'l' -x
  pane(k, s, x, y, z, w, h, ru = 1) {
    const q = w / 2, U = [[0, 0], [ru, 0], [ru, 1], [0, 1]];
    const c = { f: [[x - q, z], [x + q, z]], b: [[x + q, z], [x - q, z]], r: [[x, z + q], [x, z - q]], l: [[x, z - q], [x, z + q]] }[s];
    this.poly(k, [[c[0][0], y, c[0][1]], [c[1][0], y, c[1][1]], [c[1][0], y + h, c[1][1]], [c[0][0], y + h, c[0][1]]], U);
  }
  // roof slope: bottom edge a->b, top edge d<-c ; texture 2 m repeat, courses along the slope
  slope(k, a, b, c, d) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...e), ex = e.map(v => v / L), pts = d ? [a, b, c, d] : [a, b, c];
    this.poly(k, pts, pts.map(p => { const v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], u = v[0] * ex[0] + v[1] * ex[1] + v[2] * ex[2]; return [u / 2, Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - u * u)) / 2]; }));
  }
  gable(k, x, z, w, d, y, h, wallK, inset = .8) { // ridge along x
    const a = x - w / 2, b = x + w / 2, f = z - d / 2, g = z + d / 2, t = y + h;
    this.slope(k, [a, y, g], [b, y, g], [b, t, z], [a, t, z]); this.slope(k, [b, y, f], [a, y, f], [a, t, z], [b, t, z]);
    if (wallK) for (const [X, s] of [[a + inset, -1], [b - inset, 1]]) { const p = [[X, y, z + s * d / 2 * .99], [X, y, z - s * d / 2 * .99], [X, t - .05, z]]; this.poly(wallK, p); }
    this.box('white', x, y - .16, g - .06, w, .22, .12); this.box('white', x, y - .16, f + .06, w, .22, .12); // fascia
  }
  hip(k, x, z, w, d, y, h) {
    const a = x - w / 2, b = x + w / 2, f = z - d / 2, g = z + d / 2, t = y + h, r = Math.max(.01, (Math.max(w, d) - Math.min(w, d)) / 2);
    const p = w >= d ? [x - r, t, z] : [x, t, z + r], q = w >= d ? [x + r, t, z] : [x, t, z - r];
    if (w >= d) { this.slope(k, [a, y, g], [b, y, g], q, p); this.slope(k, [b, y, f], [a, y, f], p, q); this.slope(k, [b, y, g], [b, y, f], q); this.slope(k, [a, y, f], [a, y, g], p); }
    else { this.slope(k, [b, y, g], [b, y, f], q, p); this.slope(k, [a, y, f], [a, y, g], p, q); this.slope(k, [a, y, g], [b, y, g], p); this.slope(k, [b, y, f], [a, y, f], q); }
    this.box('white', x, y - .16, g - .06, w, .2, .12); this.box('white', x, y - .16, f + .06, w, .2, .12); this.box('white', a + .06, y - .16, z, .12, .2, d); this.box('white', b - .06, y - .16, z, .12, .2, d);
    return [p, q];
  }
  horn(x, y, z, dx, dz, s = 1) { // white naga finial curving outwards
    let prev = null; const sx = -dz, sz = dx;
    for (let i = 0; i <= 7; i++) {
      const t = i / 7, o = s * (.15 + .75 * Math.sin(t * 2.3)), yy = y + s * 1.75 * t, r = s * .17 * (1 - t) + .012, c = [x + dx * o, yy, z + dz * o];
      const ring = [[r, 0], [0, r], [-r, 0], [0, -r]].map(([p, q]) => [c[0] + dx * p + sx * q, yy, c[2] + dz * p + sz * q]);
      if (prev) for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; this.poly('white', [prev[j], prev[k], ring[k], ring[j]]); this.poly('white', [prev[k], prev[j], ring[j], ring[k]]); }
      prev = ring;
    }
  }
  surf(k, f, nu, nv) { // smooth surface f(u, v) with u, v in 0..1
    const a = this.b(k), e = 1e-3, N = (u, v) => { const p = f(u, Math.min(1 - e, Math.max(e, v))), q = f(u + e, Math.min(1 - e, Math.max(e, v))), r = f(u, Math.min(1 - e, Math.max(e, v)) + e), x = q.map((c, i) => c - p[i]), y = r.map((c, i) => c - p[i]), n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], l = Math.hypot(...n) || 1; return n.map(c => c / l); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const [x, y] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const u = (i + x) / nu, v = (j + y) / nv; a.p.push(...f(u, v)); a.n.push(...N(u, v)); a.u.push(u, v); }
  }
  ball(k, x, y, z, rx, ry = rx, rz = rx, n = 12) { this.surf(k, (u, v) => { const t = u * 6.28318, q = v * Math.PI; return [x + Math.cos(t) * Math.sin(q) * rx, y - Math.cos(q) * ry, z + Math.sin(t) * Math.sin(q) * rz]; }, n, n >> 1); }
  limb(k, p, q, r1, r2 = r1, n = 9) { // tapered rod from p to q
    const d = q.map((c, i) => c - p[i]), l = Math.hypot(...d), w = d.map(c => c / l), s = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let a = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]]; const m = Math.hypot(...a); a = a.map(c => c / m); const b = [w[1] * a[2] - w[2] * a[1], w[2] * a[0] - w[0] * a[2], w[0] * a[1] - w[1] * a[0]];
    this.surf(k, (u, v) => { const t = -u * 6.28318, R = r1 + (r2 - r1) * v; return [0, 1, 2].map(i => p[i] + d[i] * v + (a[i] * Math.cos(t) + b[i] * Math.sin(t)) * R); }, n, 1); this.ball(k, ...p, r1, r1, r1, 8); this.ball(k, ...q, r2, r2, r2, 8);
  }
  turn(k, x, y, z, P, n = 20) { // lathe: P = [[radius, height], ...] from bottom to top
    for (let i = 0; i < P.length - 1; i++) { const [a, h] = P[i], [b, g] = P[i + 1]; this.surf(k, (u, v) => { const t = u * 6.28318, R = a + (b - a) * v; return [x + Math.cos(t) * R, y + h + (g - h) * v, z + Math.sin(t) * R]; }, n, 1); }
  }
  spire(x, y, z, s = 1) { this.turn('white', x, y, z, [[.2 * s, 0], [.2 * s, .12 * s], [.11 * s, .2 * s], [.16 * s, .34 * s], [.08 * s, .48 * s], [.11 * s, .62 * s], [.05 * s, .8 * s], [.012, 1.9 * s]], 8); }
  group(M, name) {
    const g = new THREE.Group(); g.name = name;
    for (const [k, a] of this.m) {
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(a.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(a.n, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(a.u, 2));
      const m = new THREE.Mesh(b, M[k]); m.name = name + '_' + k; m.castShadow = !['net', 'emb', 'win', 'door', 'louv'].includes(k); m.receiveShadow = true; g.add(m);
    }
    return g;
  }
}

/* ---------- building types (front = +z) ---------- */
const FH = 3.6;
const T = {
  block(c, b) {
    const n = b.n, W = b.w - 1.6, D = b.d - 1.8, nb = Math.round(W / 4.15), bw = W / nb, F = D / 2, B = -D / 2, ver = 2.3, wall = b.wall || 'wall', y0 = .45, top = y0 + n * FH, full = n > 1;
    c.box('floor', 0, 0, .3, W + .8, y0, D + 1.4); c.box('floor', 0, 0, F + 1.25, bw * 2, y0 / 2, .8);
    const bx = i => -W / 2 + bw * (i + .5), enc = i => full && (i == 0 || i == nb - 1);
    c.box(wall, 0, y0, (B + F - ver) / 2, W, n * FH, D - ver); // rooms
    if (full) for (const i of [0, nb - 1]) c.box(wall, bx(i), y0, F - ver / 2, bw, n * FH, ver);
    for (let f = 0; f < n; f++) {
      const y = y0 + f * FH;
      c.box('white', 0, y + FH - .2, .1, W + .5, .24, D + .5);
      if (f) c.box('floor', 0, y + .03, F - ver / 2, W - .2, .04, ver);
      for (let i = 0; i <= nb; i++) c.box(wall, -W / 2 + i * bw + (i == 0 ? .2 : i == nb ? -.2 : 0), y, F - .2, .38, FH - .2, .42);
      for (let i = 0; i < nb; i++) {
        const x = bx(i), zr = F - ver + .03;
        c.pane('louv', 'b', x, y + 2.68, B - .03, bw * .72, .5); c.pane('win', 'b', x, y + .95, B - .03, bw * .62, 1.55);
        if (enc(i)) { c.pane('louv', 'f', x, y + 2.68, F + .04, bw * .72, .5); c.pane('louv', 'f', x, y + .9, F + .04, bw * .72, .8); c.pane('louv', 'f', x, y + 1.7, F + .04, bw * .72, .8); continue; }
        c.box(wall, x, y + 2.62, F - .2, bw - .3, .78, .2); c.pane('louv', 'f', x, y + 2.76, F - .08, bw * .74, .48);
        c.pane('louv', 'f', x, y + 2.68, zr, bw * .6, .42);
        if (i % 3 == 1) { c.pane('door', 'f', x - bw * .22, y + .03, zr, 1.35, 2.35); c.pane('win', 'f', x + bw * .22, y + .95, zr, 1.5, 1.45); } else c.pane('win', 'f', x, y + .95, zr, bw * .66, 1.5);
        if (full) { if (f || i != nb >> 1) { { c.pane('rail', 'f', x, y, F - .12, bw - .36, 1.02, 3); c.box('white', x, y + 1, F - .12, bw - .3, .07, .1); } } }
      }
      for (const [s, X] of [['r', W / 2 + .03], ['l', -W / 2 - .03]]) if (full) { for (const z of [B + D * .25, B + D * .6]) c.pane('louv', s, X, y + 2.68, z, 1.7, .48); }
    }
    if (wall == 'cream') { const g = F - ver; c.box('dado', 0, y0, g + .02, W + .04, 1.05, .04); c.box('dado', 0, y0, B - .02, W + .04, 1.05, .04); for (const q of [-1, 1]) c.box('dado', q * (W / 2 + .02), y0, full ? 0 : (B + g) / 2, .04, 1.05, full ? D : D - ver); }
    const pitch = full ? .5 : .46, rh = b.d / 2 * pitch, R = b.roof || (b.old ? 'old' : 'tile'), ry = top + .02;
    c.box('white', 0, top - .04, 0, b.w - .5, .1, b.d - .3);
    c.gable(R, 0, 0, b.w, b.d, ry, rh, wall, .8);
    c.box(['teal', 'mint'].includes(R) ? 'white' : R, 0, ry + rh - .06, 0, b.w, .14, .3);
    for (const s of [-1, 1]) for (const q of [-1, 1]) { const x = s * b.w / 2; // white barge boards
      c.poly('white', q * s > 0 ? [[x, ry - .25, q * b.d / 2], [x, ry + rh - .25, 0], [x, ry + rh + .08, 0], [x, ry + .08, q * b.d / 2]].reverse() : [[x, ry - .25, q * b.d / 2], [x, ry + rh - .25, 0], [x, ry + rh + .08, 0], [x, ry + .08, q * b.d / 2]]); }
    if (full) for (const s of [-1, 1]) { c.horn(s * (b.w / 2 - .1), ry + rh, 0, s, 0); c.pane('emb', s > 0 ? 'r' : 'l', s * (b.w / 2 - .75), ry + rh * .22, 0, 1.6, 1.6); }
    if (b.gable) {
      const gw = bw * 2.05, gh = rh * 1.0, zf = b.d / 2 + .25, zi = zf - .55, zb = 0, o = .35;
      c.slope(R, [gw / 2 + o, ry, zf], [gw / 2 + o, ry, zb], [0, ry + gh, zb], [0, ry + gh, zf]); c.slope(R, [-gw / 2 - o, ry, zb], [-gw / 2 - o, ry, zf], [0, ry + gh, zf], [0, ry + gh, zb]);
      c.poly('white', [[-gw / 2, ry - .1, zi], [gw / 2, ry - .1, zi], [0, ry + gh - .1, zi]]); c.pane('emb', 'f', 0, ry + gh * .2, zi + .04, 1.7, 1.7);
      for (const s of [-1, 1]) c.poly(R, s > 0 ? [[gw / 2 + o, ry - .22, zf], [gw / 2 + o, ry + .05, zf], [0, ry + gh + .05, zf], [0, ry + gh - .25, zf]] : [[-gw / 2 - o, ry + .05, zf], [-gw / 2 - o, ry - .22, zf], [0, ry + gh - .25, zf], [0, ry + gh + .05, zf]]);
      c.spire(0, ry + gh - .05, zf - .2, 1.05);
      if (b.sign) { c.box('white', 0, top - .98, F + .05, bw * 2.1, .92, .12); c.pane('letE', 'f', -bw * .5, y0 + 2.72, F + .04, .5, .5); c.pane('sign', 'f', 0, top - .94, F + .13, bw * 2.05, .84); }
    }
    return top + rh;
  },
  hall(c, b) {
    const W = b.w - 1, D = b.d - 1, y0 = .4, H = b.n * FH, nb = 7, bw = W / nb; c.box('floor', 0, 0, 0, W + 1.4, y0, D + 1.4); c.box('white', 0, y0, 0, W, H, D);
    for (let f = 0; f < b.n; f++) for (let i = 0; i < nb; i++) for (const [s, z] of [['f', D / 2 + .03], ['b', -D / 2 - .03]]) { const x = -W / 2 + bw * (i + .5); c.pane('win', s, x, y0 + f * FH + .95, z, 2.4, 1.6); c.pane('louv', s, x, y0 + f * FH + 2.75, z, 2.4, .42); }
    const rh = b.d * .2, y = y0 + H; c.gable(b.roof, 0, 0, b.w, b.d, y, rh, 'white', .5);
    // porch, on +z
    const pz = D / 2, w = 5.6, dz = 3.4; c.box('floor', 0, 0, pz + dz / 2, w, y0, dz); for (const s of [-1, 1]) c.box('white', s * 2.4, y0, pz + dz - .4, .35, 3.2, .35);
    c.slope(b.roof, [w / 2, y0 + 3.2, pz + dz], [w / 2, y0 + 3.2, 0], [0, y0 + 4.3, 0], [0, y0 + 4.3, pz + dz]); c.slope(b.roof, [-w / 2, y0 + 3.2, 0], [-w / 2, y0 + 3.2, pz + dz], [0, y0 + 4.3, pz + dz], [0, y0 + 4.3, 0]);
    c.poly('white', [[-w / 2, y0 + 3.2, pz + dz - .15], [w / 2, y0 + 3.2, pz + dz - .15], [0, y0 + 4.25, pz + dz - .15]]); c.pane('door', 'f', 0, y0, pz + .05, 1.8, 2.6);
    return y + rh;
  },
  admin(c, b) { // two hipped wings joined by a lower ridge, recessed portico with sign (as in the photo)
    const H = 3.9, y0 = .35, ww = 10, L = b.w - 1.2, D = 9.8; c.box('floor', 0, 0, .3, L + 1.2, y0, D + 2);
    for (const s of [-1, 1]) {
      const x = s * (L / 2 - ww / 2 + .2); c.box('wall', x, y0, 0, ww - .4, H, D);
      for (const q of [-1, 1]) { for (const f of ['f', 'b']) { const z = (f == 'f' ? 1 : -1) * (D / 2 + .06); c.box('white', x + q * 2.4, y0 + 1, z, 2.5, 1.75, .1); c.pane('win', f, x + q * 2.4, y0 + 1.1, z + (f == 'f' ? .06 : -.06), 2.3, 1.55); } }
      const X = x + s * (ww / 2 - .14); for (const z of [-2.4, 2.4]) c.pane('win', s > 0 ? 'r' : 'l', X, y0 + 1.1, z, 2.2, 1.55);
      const [p] = c.hip('tile', s * (L / 2 - ww / 2 + .1), 0, ww + 1.2, 11.2, y0 + H + .05, 3.1); for (const q of [-.5, .5]) c.spire(p[0] + q, p[1] - .12, p[2], .62);
    }
    c.box('wall', 0, y0, -1.4, L - 2 * ww + .8, H, D - 2.9); c.pane('door', 'f', 0, y0, D / 2 - 2.8, 1.7, 2.6); for (const s of [-1, 1]) c.pane('win', 'f', s * 2, y0 + 1.1, D / 2 - 2.8, 1.5, 1.5);
    c.gable('tile', 0, 0, L - 9, 9.6, y0 + H + .05, 2.5); const gap = L - 2 * ww + 1.6;
    c.box('white', 0, y0 + 3.15, D / 2 + .3, gap + .6, .35, 2.6); for (const s of [-1, 1]) c.box('white', s * (gap / 2 - .6), y0, D / 2 + 1.2, .4, 3.2, .4);
    c.box('white', 0, y0 + 3.5, D / 2 + 1.2, 4.7, 1.12, .15); c.pane('osign', 'f', 0, y0 + 3.55, D / 2 + 1.29, 4.6, 1.02); c.pane('letA', 'f', -1.25, y0 + 2.6, D / 2 - 2.78, .4, .4); for (const q of [-1, 1]) { c.pane('rail', 'f', q * (gap / 4 + .55), y0, D / 2 + 1.3, gap / 2 - 1.5, .95, 1); c.box('metal', q * 1.1, .1, D / 2 + 2.1, .05, 1, 1.4); } c.box('floor', 0, 0, D / 2 + 2, 3.4, y0 / 2, 1);
    return y0 + H + 3.1;
  },
  lib(c, b) { // old office: hipped head to the north, gabled tail to the south; porch with arched sign faces east (-z)
    const y0 = .45, H = 3.8; c.box('floor', 0, 0, 0, 17, y0, 10.4); c.box('cream', 3.6, y0, 0, 9, H, 9.4); c.box('cream', -4.6, y0, .9, 7.4, H, 6);
    for (const x of [1.6, 5.6]) for (const [s, z] of [['f', 4.75], ['b', -4.75]]) { c.pane('shut', s, x, y0 + .85, z, 1.7, 1.75); c.box('white', x, y0 + 2.62, z, 2, .16, .2); c.pane('louv', s, x, y0 + 3.05, z, 2.3, .5); }
    for (const z of [-2.4, 2.4]) { c.pane('shut', 'r', 8.15, y0 + .85, z, 1.7, 1.75); c.pane('louv', 'r', 8.15, y0 + 3.05, z, 2.3, .5); }
    for (const x of [-6.6, -2.6]) c.pane('shut', 'f', x, y0 + .85, 3.95, 1.7, 1.75); c.pane('shut', 'b', -3, y0, -2.15, 1.7, 2.5); c.pane('shut', 'b', -6, y0 + .85, -2.15, 1.7, 1.75); for (const x of [-6, -3]) c.pane('louv', 'b', x, y0 + 2.95, -2.15, 2.2, .5); c.pane('shut', 'l', -8.35, y0, .9, 1.7, 2.5);
    for (const x of [-8, -4.6, -1.3]) c.box('cream', x, y0, -4.6, .38, 3.2, .38); c.box('lblue', -4.6, y0 + 3.2, -4.6, 7.4, .5, .45);
    { const n = 14, W = 4.2, z = -4.86, A = []; for (let i = 0; i <= n; i++) { const t = i / n, x = -4.6 + W / 2 - t * W; A.push([x, y0 + 3.7 + .95 * Math.sin(Math.PI * t) ** .6, z]); } for (let i = 0; i < n; i++) { const p = A[i], q = A[i + 1], L = [p[0], y0 + 3.2, z], M_ = [q[0], y0 + 3.2, z], U = v => [(v[0] + 4.6 + W / 2) / W, (v[1] - y0 - 3.2) / 1.45], P = [L, M_, q, p]; c.poly('arch', P, P.map(U)); c.poly('lblue', P.map(v => [v[0], v[1], z + .3]).reverse()); c.poly('lblue', [p, q, [q[0], q[1], z + .3], [p[0], p[1], z + .3]]); } }
    c.gable('tile', -3.6, 0, 10, 9.6, y0 + H, 2.6, 'cream', .6); c.hip('tile', 3.6, 0, 10.2, 11, y0 + H, 3.4); for (const k of [1, 2]) c.box('floor', -3, 0, -5.2 - k * .3, 2.4, y0 * (3 - k) / 3, .35);
    c.box('brick', -12.6, 0, 0, 8.4, .3, 8.8); for (let i = 0; i < 9; i++) c.box(i % 2 ? 'kerbY' : 'kerbB', -16.4 + i * .93, 0, 4.5, .93, .42, .2), c.box(i % 2 ? 'kerbY' : 'kerbB', -16.4 + i * .93, 0, -4.5, .93, .42, .2), c.box(i % 2 ? 'kerbB' : 'kerbY', -16.9, 0, -4 + i, .2, .42, 1);
    for (const a of c.m.values()) for (let i = 0; i < a.p.length; i += 9) { // the plan above is drawn with the porch at -z: mirror it to the front
      for (let j = 2; j < 9; j += 3) { a.p[i + j] *= -1; a.n[i + j] *= -1; } for (const A of [a.p, a.n]) for (let j = 0; j < 3; j++) [A[i + 3 + j], A[i + 6 + j]] = [A[i + 6 + j], A[i + 3 + j]]; const k = i / 9 * 6; for (let j = 0; j < 2; j++) [a.u[k + 2 + j], a.u[k + 4 + j]] = [a.u[k + 4 + j], a.u[k + 2 + j]]; }
    return y0 + H + 3.4;
  },
  pavilion(c, b) { // raised open hall: concrete columns, hipped metal roof, yellow-black steps at both ends, benches
    const y0 = .75, H = 4.1, W = b.w - 1.6, D = b.d - 1.4; c.box('floor', 0, 0, 0, W, y0, D);
    for (let i = 0; i < Math.round(W); i++) for (const q of [-1, 1]) c.box(i % 2 ? 'kerbY' : 'kerbB', -W / 2 + .5 + i * W / Math.round(W), 0, q * (D / 2 + .02), W / Math.round(W), y0 + .02, .06);
    for (const q of [-1, 1]) for (let k = 1; k <= 3; k++) for (let j = 0; j < 7; j++) c.box((j + k) % 2 ? 'kerbY' : 'kerbB', q * (W / 2 + k * .32 - .16), 0, -D / 2 + (j + .5) * D / 7, .32, y0 * (4 - k) / 4, D / 7);
    for (let i = 0; i <= 3; i++) for (const q of [-1, 1]) c.box('floor', -W / 2 + .3 + i * (W - .6) / 3, y0, q * (D / 2 - .3), .3, H - y0, .3);
    for (let i = 0; i < 4; i++) for (const z of [-2, 2]) { const x = -W / 2 + 2.2 + i * (W - 4.4) / 3; c.box('redmetal', x, y0 + .42, z, 1.6, .08, .45); c.box('redmetal', x, y0 + .5, z + Math.sign(z) * .22, 1.6, .5, .07); for (const q of [-.6, .6]) c.box('floor', x + q, y0, z, .12, .42, .4); }
    c.hip('redmetal', 0, 0, b.w, b.d, H, 2.3); return H + 2.3;
  },
  wc(c, b) { // toilets: small white one with a lean-to roof, larger ochre one with a hipped roof and light panels
    const W = b.w - .9, D = b.d - .9, H = b.h; c.box('floor', 0, 0, .2, b.w, .3, b.d);
    if (b.lean) { c.box('white', 0, .3, 0, W, H - .4, D); for (const i of [-1, 0, 1]) { c.pane('door', 'f', i * W / 3, .3, D / 2 + .03, .75, 1.9); c.pane('louv', 'f', i * W / 3, 2, D / 2 + .03, 1.2, .3); } for (const q of ['l', 'r']) c.pane('louv', q, (q == 'l' ? -1 : 1) * (W / 2 + .03), 1.6, 0, 1.3, .5); const z = b.d / 2, y = H - .1; c.slope('redmetal', [-b.w / 2, y - .1, z + .3], [b.w / 2, y - .1, z + .3], [b.w / 2, y + .9, 0], [-b.w / 2, y + .9, 0]); c.slope('redmetal', [b.w / 2, y, -z], [-b.w / 2, y, -z], [-b.w / 2, y + .9, 0], [b.w / 2, y + .9, 0]); for (const q of [-1, 1]) { const P = [[q * W / 2, y - .1, D / 2], [q * W / 2, y - .1, -D / 2], [q * W / 2, y + .2, -D / 2], [q * W / 2, y + .86, 0], [q * W / 2, y + .22, D / 2]]; c.poly('white', q > 0 ? P : P.reverse()); c.box('white', 0, y - .1, q * (D / 2 - .06), W, .3, .12); } return y + .9; }
    c.box('ochre', 0, .3, 0, W, H - .3, D); c.box('white', 0, .3, 0, W + .04, .3, D + .04); for (let i = 0; i < 4; i++) for (const [q, z] of [['f', D / 2 + .03], ['b', -D / 2 - .03]]) { const x = -W / 2 + W / 4 * (i + .5); for (let k = 0; k < 4; k++) c.pane('louv', q, x, 1 + k * .38, z, 1.5, .38); } c.pane('door', 'l', -W / 2 - .03, .3, 0, 1, 2.1);
    const rh = b.d * .26, y = z => H + rh * (1 - Math.abs(z) / (b.d / 2)) + .03; c.hip('redmetal', 0, 0, b.w, b.d, H, rh); for (const x of [-1.9, 0, 1.9]) for (const q of [-1, 1]) { const P = [[x - .35, y(1.5), q * 1.5], [x + .35, y(1.5), q * 1.5], [x + .35, y(.8), q * .8], [x - .35, y(.8), q * .8]]; c.poly('mint', q > 0 ? P : P.reverse()); } return H + rh;
  },
  shed(c, b) {
    const H = b.h, W = b.w - .9, D = b.d - .9; c.box('floor', 0, 0, 0, b.w, .2, b.d);
    if (b.open) { for (let i = 0; i <= 5; i++) for (const s of [-1, 0, 1]) c.box('metal', -W / 2 + i * W / 5, .2, s * D / 2, .22, H - .2 + (s ? 0 : b.d * .16), .22); // parked motorbikes and bicycles, in rows
      const bar = (k, x, y1, z1, y2, z2, t) => { const a = t / 2; for (const X of [x - a, x + a]) c.poly(k, [[X, y1 - a, z1], [X, y2 - a, z2], [X, y2 + a, z2], [X, y1 + a, z1]]), c.poly(k, [[X, y1 + a, z1], [X, y2 + a, z2], [X, y2 - a, z2], [X, y1 - a, z1]]); c.poly(k, [[x - a, y1 + a, z1], [x + a, y1 + a, z1], [x + a, y2 + a, z2], [x - a, y2 + a, z2]]); };
      const wheel = (x, z, R) => { for (let i = 0; i < 10; i++) { const p = i / 10 * 6.2832, q = (i + 1) / 10 * 6.2832; for (const X of [x - .04, x + .04]) { const P = [[X, .2 + R + Math.sin(p) * R, z + Math.cos(p) * R], [X, .2 + R + Math.sin(q) * R, z + Math.cos(q) * R], [X, .2 + R + Math.sin(q) * R * .68, z + Math.cos(q) * R * .68], [X, .2 + R + Math.sin(p) * R * .68, z + Math.cos(p) * R * .68]]; c.poly('dark', P); c.poly('dark', [...P].reverse()); } } };
      const cols = ['redmetal', 'blue', 'dark', 'white', 'dark']; let n = 0;
      for (const z of [-D * .36, -D * .13, D * .13, D * .36]) for (let x = -W / 2 + 1; x < W / 2 - .8; x += .95, n++) { if (n * 7 % 11 == 3) continue; const k = cols[n * 3 % 5];
        if (n % 4 == 1) { wheel(x, z - .52, .33); wheel(x, z + .52, .33); bar(k, x, .56, z - .52, .98, z - .2, .05); bar(k, x, .95, z - .2, 1.05, z + .38, .05); bar(k, x, .53, z + .52, 1.22, z + .34, .05); c.box('dark', x, 1.0, z - .22, .13, .06, .26); c.box('metal', x, 1.2, z + .34, .5, .04, .05); }
        else { wheel(x, z - .6, .29); wheel(x, z + .6, .29); c.box(k, x, .55, z - .22, .26, .3, .85); c.box('dark', x, .85, z - .28, .24, .1, .75); bar(k, x, .52, z + .6, 1.14, z + .42, .16); c.box(k, x, .5, z + .3, .3, .16, .32); c.box('dark', x, 1.16, z + .42, .62, .05, .06); } } }
    else { c.box('cream', 0, .2, 0, W, H - .2, D); const n = Math.max(1, Math.floor(W / 4)); for (let i = 0; i < n; i++) { const x = -W / 2 + W / n * (i + .5); if (i == n >> 1) c.pane('door', 'f', x, .2, D / 2 + .03, 1.2, 2.2); else c.pane('win', 'f', x, 1.1, D / 2 + .03, 1.8, 1.2); c.pane('win', 'b', x, 1.1, -D / 2 - .03, 1.8, 1.2); } }
    const rh = Math.min(b.w, b.d) * (b.hip ? .24 : .17); b.hip ? c.hip(b.roof, 0, 0, b.w, b.d, H, rh) : c.gable(b.roof, 0, 0, b.w, b.d, H, rh, b.open ? null : 'cream', .45); return H + rh;
  },
  gate(c, b) {
    const p = (x, w, h, d = 1.7) => { c.box('gwall', x, 0, 0, w, h, d); c.box('peach', x, 0, 0, w + .16, .75, d + .16); };
    for (const s of [-1, 1]) {
      p(s * 3.55, 2.1, 6.1, 1.9); p(s * 6.35, 1.1, 5.2); c.box('gwall', s * 5.2, 4.25, 0, 1.4, .95, 1.5); c.box('white', s * 5.6, 5.1, 0, 2.8, .18, 2.1); c.gable('tile', s * 5.7, 0, 2.9, 2.5, 5.3, 1.25, 'white', .1);
      c.box('white', s * 3.55, 1.2, 1.0, 1.25, 1.5, .1); c.pane('win', 'f', s * 3.55, 1.28, 1.06, 1.1, 1.34); c.pane('win', 'b', s * 3.55, 1.28, -.98, 1.1, 1.34);
      c.pane('board', 'f', s * 6.35, 1.7, .88, .85, 1.25); c.pane('board', 'f', s * 3.55, 3.1, .98, 1.15, .8); c.box('dark', s * 3.55, 5.15, 1, .35, .25, .12); c.pane('rail', 'f', s * 5.2, .1, 0, 1.4, 2.6, 1);
      c.horn(s * 7.1, 6.5, 0, s, 0, .55); c.horn(s * 4.8, 7.6, 0, s, 0, .6);
    }
    c.box('gwall', 0, 4.75, 0, 5.1, 1.35, 1.5); c.box('white', 0, 6.05, 0, 9.4, .22, 2.4); c.gable('tile', 0, 0, 9.7, 2.8, 6.3, 1.4, 'white', .1);
    c.box('dark', 0, 4.85, .78, 5, 1.05, .1); c.pane('gsign', 'f', 0, 4.88, .84, 4.95, .98);
    c.box('metal', -2.45, .15, 0, .06, 2.7, .06); c.pane('rail', 'l', -2.4, .1, -2.6, 5, 2.4, 3); c.pane('rail', 'l', 2.45, .1, -2.6, 5, 2.4, 3); // open gate leaves
    return 7.7;
  },
};
export async function sharpGround(G, M, aniso, base = '') { // 7 cm per pixel
  for (const i of [0, 1]) { const t = await new THREE.TextureLoader().loadAsync(`${base}ground-hi-${i}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = aniso; t.repeat.set(2, 1); t.offset.set(-i, 0); const o = G.getObjectByName('orthophoto_ground_' + i); o.material = M.ground.clone(); o.material.map = t; }
}
export function makeBuilding(b, M) {
  const c = new Col(), h = T[b.type](c, b), g = c.group(M, b.id); b.top = h;
  g.position.set(b.x, .03, b.z); g.rotation.y = -b.rot * Math.PI / 180 + (b.front < 0 ? Math.PI : 0); g.userData = { id: b.id, name: b.en || b.id, storeys: b.n || 1, width_m: b.w, depth_m: b.d };
  return g;
}

/* ---------- grounds: pitches, pond, garden, walls, houses ---------- */
export function makeGrounds(M, data) {
  const G = new THREE.Group(); G.name = 'grounds'; const { x0, z0, w, h } = EXT;
  const uvOf = (x, z) => [(x - x0) / w, (z - z0) / h];
  for (const i of [0, 1]) { // two halves, so a sharper photo can be swapped in on computers
    const pl = new THREE.PlaneGeometry(w / 2, h); pl.rotateX(-Math.PI / 2); pl.translate(x0 + w * (.25 + i / 2), 0, z0 + h / 2);
    const p = pl.attributes.position, u = pl.attributes.uv; for (let j = 0; j < p.count; j++) u.setXY(j, ...uvOf(p.getX(j), p.getZ(j)));
    const gm = new THREE.Mesh(pl, M.ground); gm.name = 'orthophoto_ground_' + i; gm.receiveShadow = true; G.add(gm);
  }
  const c = new Col(), L = (k, x1, z1, x2, z2, y, H, t) => { // wall / hedge / line along a segment
    const dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), nx = -dz / l * t / 2, nz = dx / l * t / 2, e = y + H;
    const a = [x1 + nx, z1 + nz], b = [x2 + nx, z2 + nz], d = [x1 - nx, z1 - nz], f = [x2 - nx, z2 - nz], q = (p, r) => c.poly(k, [[p[0], y, p[1]], [r[0], y, r[1]], [r[0], e, r[1]], [p[0], e, p[1]]], [[0, 0], [l / 2, 0], [l / 2, 1], [0, 1]]);
    q(a, b); q(f, d); q(b, f); q(d, a); c.poly(k, [[a[0], e, a[1]], [b[0], e, b[1]], [f[0], e, f[1]], [d[0], e, d[1]]]);
  };
  const path = (k, P, y, H, t) => P.slice(1).forEach((p, i) => L(k, ...P[i], ...p, y, H, t));
  // pond
  c.poly('water', [[277, .05, -106], [205.5, .05, -102.5], [200, .05, -45], [193, .05, 15], [188.5, .05, 66], [262, .05, 67], [270, .05, 10]]);
  // football pitch kerb, goals, fence
  path('white', [[96, -77.4], [170.5, -74.4], [165.4, 36], [91.6, 33.6], [96, -77.4]], 0, .28, .35);
  const goal = (x, z, W, H, s, a = 0) => { for (const q of [-1, 1]) c.box('metal', x + q * W / 2, 0, z, .12, H, .12), L('metal', x + q * W / 2, z, x + q * W / 2, z - s * 1.6, 0, .08, .08); c.box('metal', x, H - .1, z, W, .12, .12); c.poly('net', [[x - W / 2, H, z], [x + W / 2, H, z], [x + W / 2, 0, z - s * 1.6], [x - W / 2, 0, z - s * 1.6]]); };
  goal(133, -73, 7.3, 2.44, 1); goal(128.3, 32.5, 7.3, 2.44, -1); goal(-190.5, -89, 5, 2.1, 1); goal(-192.4, -31.8, 5, 2.1, -1); goal(42.5, -39.5, 7.3, 2.44, 1); goal(43.5, 61.5, 7.3, 2.44, -1);
  const fence = (P, H, K = 'metal') => P.slice(1).forEach((p, i) => { const q = P[i], l = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.ceil(l / 5); L('net', ...q, ...p, .05, H, .02); L('metal', ...q, ...p, H, .06, .06); for (let j = 0; j <= n; j++) c.box(K, q[0] + (p[0] - q[0]) * j / n, 0, q[1] + (p[1] - q[1]) * j / n, K == 'metal' ? .09 : .2, H, K == 'metal' ? .09 : .2); });
  fence([[-210.4, -91], [-170, -89.6], [-171.6, -30], [-212.2, -30.6], [-210.4, -91]], 6, 'gpost');
  fence([[91.5, -83], [173.5, -79.6], [168.5, 40.5], [76.5, 38.6], [79.5, -40]], 1.6);
  for (const [x, z] of [[-211, -60], [-171, -60], [-211, -90], [-171, -89], [-172, -31], [-212, -31]]) { c.box('metal', x, 0, z, .18, 9, .18); c.box('dark', x, 8.7, z, .9, .5, .3); }
  // basketball hoops on the concrete courts
  const hoop = (x, z, s) => { c.box('metal', x, 0, z - s * 1.2, .22, 3.2, .22); c.box('metal', x, 3.1, z - s * .6, .14, .14, 1.4); c.box('white', x, 2.9, z, 1.8, 1.05, .06); c.box('orangeP', x, 3.05, z + s * .3, .46, .04, .5); };
  hoop(-143.2, 1.4, 1); hoop(-143.2, 28.7, -1); c.box('floor', -143.1, 0, 15, 15.6, .09, 29.2); c.box('floor', -106.8, 0, 15.6, 8.6, .09, 28);
  L('white', -150.3, 1, -135.9, 1, .09, .012, .08); L('white', -150.3, 29, -135.9, 29, .09, .012, .08); L('white', -150.3, 1, -150.3, 29, .09, .012, .08); L('white', -135.9, 1, -135.9, 29, .09, .012, .08); L('white', -150.3, 15, -135.9, 15, .09, .012, .08);
  // boundary walls
  // front fence: peach posts and rails with white slats
  const pf = P => P.slice(1).forEach((p, i) => { const q = P[i], l = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.max(1, Math.round(l / 3.2)), at = t => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; L('peach', ...q, ...p, 0, .28, .26); L('peach', ...q, ...p, 1.12, .2, .24);
    for (let j = 0; j <= n; j++) { const [x, z] = at(j / n); c.box('peach', x, 0, z, .36, 1.45, .36); const e = .2, y = 1.45, T = [x, y + .16, z]; for (const [a, b] of [[[-e, e], [e, e]], [[e, e], [e, -e]], [[e, -e], [-e, -e]], [[-e, -e], [-e, e]]]) c.poly('peach', [[x + a[0], y, z + a[1]], [x + b[0], y, z + b[1]], T]); }
    const m = Math.round(l / .27); for (let j = 0; j < m; j++) { const [x, z] = at((j + .5) / m), a = [x - .05, z - .07], b = [x + .05, z + .07]; c.poly('white', [[x - .05, .28, z - .07], [x - .05, .28, z + .07], [x - .05, 1.12, z + .07], [x - .05, 1.12, z - .07]]); c.poly('white', [[x + .05, .28, z + .07], [x + .05, .28, z - .07], [x + .05, 1.12, z - .07], [x + .05, 1.12, z + .07]]); } });
  pf([[-218.6, -122], [-216.4, -22.9]]); pf([[-216.8, -9.5], [-219.1, 1], [-220.5, 104]]);
  for (const z of [-22, -10.6]) { c.box('peach', -225.4, 0, z, 5.4, .3, 1.7); c.box('hedge', -225.4, .3, z, 4.6, .65, .9); } // planters in front of the gate path('gwall', [[-60, -103.5], [-4.5, -101]], 0, 1.7, .2);
  // hedges beside the roads and in the central garden
  const H = P => path('hedge', P, 0, .75, .9);
  H([[-160, -17.8], [-120, -16.2], [-80, -14.6]]); H([[-158, -8.6], [-120, -7.6], [-80, -6.2]]); H([[-167, -20.5], [-164.7, -80]]); H([[-161, -21], [-158.8, -84]]); H([[-168.6, -8], [-169.6, 46]]); H([[-162, -7], [-163.4, 44]]); H([[-170.6, 55], [-172, 78]]);
  { const H = P => path('ixora', P, 0, .8, .9); H([[-62, -83.8], [-41.6, -83.2]]); H([[-27.6, -82.3], [-7, -81.2]]); H([[-65, 73.6], [-46.5, 71.8], [-42, 62]]); H([[-32.5, 62], [-28, 70.4], [-9, 69.2]]); }
  const HF = P => path('ixora', P, 0, .8, .9);
  HF([[-74, -19], [-74, -28.6], [-68.6, -29], [-68.4, -34.2]]); HF([[-60.6, -33.8], [-60.4, -29], [-55, -29], [-54.6, -15]]); HF([[-75.4, -2], [-75.4, 8.6], [-70, 9.4], [-70, 14.8], [-62.6, 15.2], [-62.4, 10], [-56.4, 9.4], [-56.2, -3.4], [-41, -3.6]]); HF([[-53.6, -14.6], [-41.5, -14.2]]);
  H([[-30, -16], [-15, -16.6]]); H([[-30, -3.4], [-16.4, -3.8], [-16.4, 0]]);
  // striped kerb helper
  const kerb = (x1, z1, x2, z2, W = .3, Y = .25) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, z2 - z1) / 1.1)); for (let i = 0; i < n; i++) L(i % 2 ? 'kerbY' : 'kerbB', x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n, x1 + (x2 - x1) * (i + 1) / n, z1 + (z2 - z1) * (i + 1) / n, 0, Y, W); };
  kerb(-65.2, -28.5, -65.4, -20); kerb(-66.6, 1, -66.6, 9); kerb(-40.2, -17, -40, -52); kerb(-31, -20, -30.4, -78); kerb(-40, 0, -40.4, 48); kerb(-32, 0, -32.6, 30); kerb(-62, 18.8, -40.4, 19.8); kerb(-62, 21, -40.4, 22);
  const ring = (x, z, r, k, Y, t, n = 28) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; L(Array.isArray(k) ? k[i % 2] : k, x + Math.cos(b) * r, z + Math.sin(b) * r, x + Math.cos(a) * r, z + Math.sin(a) * r, 0, Y, t); } };
  ring(-66.5, -9.5, 3.4, ['kerbY', 'kerbB'], .3, .3); for (const [x, z] of [[-165, -13.8]]) { ring(x, z, 1, ['kerbY', 'kerbB'], .35, .45, 16); c.box('white', x, 0, z, .5, 1.5, .5); c.box('orangeP', x, 1.5, z, .8, .3, .8); }
  // national flagpole: tiered gold ornament, round hedge with steps north and south, seated gold statue facing the gate
  const FX = -66.1, FZ = -9.5; for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * 6.2832; if (Math.abs(Math.cos(a)) > .2) { L('hedge', FX + Math.cos(a + .16) * 2.75, FZ + Math.sin(a + .16) * 2.75, FX + Math.cos(a - .16) * 2.75, FZ + Math.sin(a - .16) * 2.75, 0, .75, 1.1); L('hedge', FX + Math.cos(a + .16) * 1.95, FZ + Math.sin(a + .16) * 1.95, FX + Math.cos(a - .16) * 1.95, FZ + Math.sin(a - .16) * 1.95, 0, 1.05, .8); } }
  for (const q of [-1, 1]) for (let k = 0; k < 3; k++) c.box(k % 2 ? 'kerbB' : 'kerbY', FX, 0, FZ + q * (1.6 + k * .5), .95, .6 - k * .2, .5);
  c.box('white', FX, 0, FZ, 2.5, .7, 2.5); c.box('floor', FX, .7, FZ, 1.7, .25, 1.7); for (let k = 0; k < 7; k++) { const R = .82 - k * .1; c.turn('gold', FX, .95 + k * .36, FZ, [[R * .72, 0], [R, .08], [R * 1.02, .2], [R * .6, .36]], 18); } c.box('metal', FX, 3.4, FZ, .11, 8.4, .11); c.box('metal', FX, 11.4, FZ, 1.1, .05, .05);
  { const x = -70.2, z = FZ; c.box('kerbB', x, 0, z, 1.7, .3, 2.2); for (const q of [-1, 1]) c.box('kerbY', x - .4, .3, z + q * .85, .8, .3, .4); c.box('brick', x, .3, z, 1.1, 1.3, 1.1); c.pane('white', 'l', x - .57, .6, z, .8, .7); c.box('gold', x, 1.6, z, 1.2, .14, 1.2);
    c.ball('gold', x - .05, 1.95, z, .42, .2, .55); c.limb('gold', [x + .05, 2, z], [x + .05, 2.5, z], .24, .27); c.ball('gold', x + .03, 2.88, z, .17, .21, .17); c.ball('gold', x + .05, 3.08, z, .09, .1, .09); for (const q of [-1, 1]) { c.limb('gold', [x + .05, 2.55, z + q * .27], [x - .05, 2.2, z + q * .4], .08, .07); c.limb('gold', [x - .05, 2.2, z + q * .4], [x - .3, 2.12, z + q * .06], .07, .06); } }
  // round pedestals at the north and south junctions
  const ped = (x, z, R, y) => { for (let k = 0; k < 3; k++) c.turn(k % 2 ? 'kerbB' : 'kerbY', x, k * y / 3, z, [[R * (1 - k * .24), 0], [R * (1 - k * .24), y / 3], [R * (1 - (k + 1) * .24), y / 3]], 28); c.turn('kerbY', x, y, z, [[R * .3, 0], [.01, .01]], 28); };
  // horseman statue, facing north
  { const x = -36.6, z = 66.8, y = 1.35, g = 'gold', B = (a, b, d) => [x + a, y + b, z + d]; ped(x, z, 1.65, y); c.turn('kerbY', x, y - .02, z, [[.85, 0], [.85, .02], [.01, .03]], 20);
    c.surf(g, (u, v) => { const t = u * 6.28318, q = v * Math.PI, R = .46 + .05 * Math.cos(q * 2); return [x + Math.cos(t) * Math.sin(q) * R * .9, y + 1.42 - (.5 - v) * -.35 + Math.sin(t) * Math.sin(q) * R, z + .85 - v * 1.75]; }, 16, 12);
    c.limb(g, B(0, 1.68, -.62), B(0, 2.42, -1.1), .33, .2); c.limb(g, B(0, 2.42, -1.1), B(0, 2.2, -1.62), .19, .11); for (const q of [-1, 1]) c.limb(g, B(q * .08, 2.52, -1.02), B(q * .1, 2.75, -1.04), .05, .015); for (let k = 0; k < 5; k++) c.ball(g, x, y + 1.95 + k * .15, z - .62 - k * .09, .05, .14, .1, 8);
    for (const q of [-1, 1]) { c.limb(g, B(q * .24, 1.15, .6), B(q * .27, .62, .85), .18, .09); c.limb(g, B(q * .27, .62, .85), B(q * .27, .05, .7), .09, .08); } c.limb(g, B(.2, 1.3, -.65), B(.22, .72, -.82), .15, .08); c.limb(g, B(.22, .72, -.82), B(.22, .05, -.78), .08, .07); c.limb(g, B(-.2, 1.35, -.68), B(-.22, 1.2, -1.2), .15, .08); c.limb(g, B(-.22, 1.2, -1.2), B(-.22, .75, -1.12), .08, .07); c.limb(g, B(0, 1.5, .85), B(0, 1.15, 1.2), .1, .13); c.limb(g, B(0, 1.15, 1.2), B(0, .5, 1.22), .13, .04);
    c.limb(g, B(0, 1.95, .02), B(0, 2.7, .02), .24, .27); c.limb(g, B(0, 2.72, .02), B(0, 2.88, 0), .1, .09); c.ball(g, x, y + 3.03, z - .01, .16, .19, .17); c.turn(g, x, y + 3.12, z, [[.36, 0], [.34, .04], [.17, .07], [.14, .2], [.01, .3]], 16); for (const q of [-1, 1]) { c.limb(g, B(q * .2, 1.92, -.05), B(q * .5, 1.5, -.35), .15, .11); c.limb(g, B(q * .5, 1.5, -.35), B(q * .47, .95, -.15), .1, .08); c.limb(g, B(q * .3, 2.62, 0), B(q * .38, 2.35, -.3), .09, .07); c.limb(g, B(q * .38, 2.35, -.3), B(q * .1, 2.35, -.62), .07, .06); } c.limb(g, B(-.16, 2.2, .3), B(.1, 3.35, .28), .035, .03); }
  // stone statue at the north junction (in front of Building E), facing south
  { const x = -34.2, z = -80, y = 1.2, g = 'stone'; ped(x, z, 1.3, y); c.turn(g, x, y, z, [[.5, 0], [.55, .1], [.42, .25]], 16); c.ball(g, x, y + .4, z + .05, .55, .22, .42); c.limb(g, [x, y + .4, z], [x, y + .98, z], .27, .33); c.ball(g, x, y + 1.38, z, .22, .27, .22); c.turn(g, x, y + 1.55, z, [[.25, 0], [.22, .16], [.13, .28], [.1, .42], [.01, .5]], 14); for (const q of [-1, 1]) { c.limb(g, [x + q * .32, y + 1, z], [x + q * .45, y + .62, z + .1], .1, .08); c.limb(g, [x + q * .45, y + .62, z + .1], [x + q * .2, y + .48, z + .38], .08, .07); c.ball(g, x + q * .19, y + 1.38, z, .1, .2, .12); } }
  // statue of a girl reading, on a yellow and black pedestal (position estimated from a photo)
  { const x = -27.4, z = -75.4, g = (a, b, d) => [x + d, b + 1.95, z + a]; c.box('kerbB', x, 0, z, 1.5, 1.05, 3.1); c.box('kerbY', x, 1.05, z, 1.75, .16, 3.35); c.box('kerbB', x, 1.21, z, 1.6, .08, 3.2); c.box('kerbY', x, 1.29, z, 1.95, .3, 3.55); c.box('kerbY', x, 1.59, z, 1.3, .32, 2.3);
    c.limb('white', g(.72, .2, 0), g(.62, .92, 0), .27, .2); c.ball('skin', x, 3.2, z + .58, .17, .21, .18); c.ball('dark', x, 3.27, z + .65, .19, .2, .19); c.limb('dark', g(.82, 1.3, 0), g(.9, .92, 0), .08, .03); for (const q of [-1, 1]) { c.limb('jean', g(.6, .17, q * .14), g(.0, .5, q * .16), .17, .13); c.limb('jean', g(.0, .5, q * .16), g(-.55, .12, q * .15), .13, .09); c.limb('dark', g(-.62, .08, q * .15), g(-.78, .26, q * .15), .08, .06); c.limb('white', g(.62, .85, q * .22), g(.35, .55, q * .3), .09, .08); c.limb('white', g(.35, .55, q * .3), g(.05, .78, q * .14), .08, .06); } for (const q of [-1, 1]) c.poly('white', q > 0 ? [g(.12, .82, 0), g(-.12, .74, 0), g(-.12, .82, .3), g(.12, .9, .3)] : [g(.12, .9, -.3), g(-.12, .82, -.3), g(-.12, .74, 0), g(.12, .82, 0)]), c.poly('white', q > 0 ? [g(.12, .9, .3), g(-.12, .82, .3), g(-.12, .74, 0), g(.12, .82, 0)] : [g(.12, .82, 0), g(-.12, .74, 0), g(-.12, .82, -.3), g(.12, .9, -.3)]); }
  // ochre water tower behind the toilets, and the twin blue tanks west of the south-west block
  { const x = 7.5, z = 11.7; for (const a of [-1, 1]) for (const b of [-1, 1]) c.box('ochre', x + a * 1, 0, z + b * 1.45, .3, 4.3, .3); c.box('floor', x, 0, z, 2.4, 1.1, 3.4); c.box('ochre', x, 4.3, z, 2.4, 2.1, 3.3); }
  { const x = -179.8, z = 80.4; c.box('lblue', x, 0, z, 2.2, 1, 1.5); for (const a of [-1, 1]) c.box('lblue', x + a * .85, 1, z, .34, 2.5, 1.1); c.box('lblue', x, 1.7, z, 1.6, .4, .9); c.box('lblue', x, 3.5, z, 3.2, .16, 2); for (const a of [-1, 1]) { c.turn('tank', x + a * .72, 3.66, z, [[.66, 0], [.68, .3], [.66, .32], [.68, .8], [.66, .82], [.68, 1.3], [.6, 1.5], [.22, 1.66], [.2, 1.76], [.01, 1.78]], 22); } c.box('lblue', x - .3, 0, z + .8, .06, 5.6, .06); }
  // information boards in the garden
  for (const [x, z] of [[-53.5, -17.5], [-49, -17.5], [-54, -1.5], [-49, -1.6], [-44, -1.7], [-45, -17.5]]) { for (const q of [-.8, .8]) c.box('metal', x, 0, z + q, .07, 2.3, .07); c.box('white', x, 1.1, z, .06, 1.2, 2); c.pane('board', 'l', x - .05, 1.12, z, 1.9, 1.15); c.pane('board', 'r', x + .05, 1.12, z, 1.9, 1.15); }
  { const n = 8, X = i => -66 + i * .38, Z = i => -9.5 + Math.sin(i * .95) * .13; for (let i = 0; i < n; i++) c.poly('flag', [[X(i), 9.3, Z(i)], [X(i + 1), 9.3, Z(i + 1)], [X(i + 1), 11.2, Z(i + 1)], [X(i), 11.2, Z(i)]], [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]]); }
  // open pavilions (sala)
  const sala = (x, z, w, d, k, H = 2.7, t = .3) => { c.box('floor', x, 0, z, w - .4, .3, d - .4); for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 6; i++) c.box(k == 'btile' ? i % 2 ? 'kerbY' : 'kerbB' : 'white', x + a * (w / 2 - .6), .3 + i * H / 6, z + b * (d / 2 - .6), .28, H / 6, .28); c.hip(k, x, z, w, d, H + .3, Math.min(w, d) * t); };
  sala(-51.5, -67, 6, 6, 'btile', 2.9, .42); sala(-24, -47.5, 6, 5.4, 'btile', 2.7, .4); sala(-51, 8, 6.4, 6.2, 'btile', 3, .45); c.box('redmetal', -51, .3, 8, 1.4, .75, 1.4); for (const [a, b] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) c.box('redmetal', -51 + a, .3, 8 + b, .6, .45, .6); sala(-155.5, 63.5, 6.2, 4.8, 'blue'); sala(-79.5, -25.5, 2.6, 2.6, 'brown', 2, .4); sala(-81.6, 4.8, 2.6, 2.6, 'brown', 2, .4);
  // orange-roof shrine with a second roof tier
  const shrine = (x, z, w, d, s) => { c.box('gwall', x, 0, z, w, .7 * s, d); for (const a of [-1, -.33, .33, 1]) for (const b of [-1, 1]) c.box('gwall', x + a * (w / 2 - .5), .7 * s, z + b * (d / 2 - .5), .28 * s, 2.8 * s, .28 * s); const y = 3.5 * s; c.gable('orange', x, z, w + .8, d + .6, y, d * .32, 'gwall', .5); c.gable('orange', x, z, w * .62, d * .7, y + d * .26, d * .34, 'gwall', .25); for (const q of [-1, 1]) c.horn(x + q * w * .3, y + d * .6, z, q, 0, .6 * s), c.horn(x + q * (w / 2 + .3), y + d * .32, z, q, 0, .6 * s); };
  shrine(-66, 19.3, 6.6, 4.4, 1); shrine(-54, 30.5, 4, 1.9, .7);
  // shade-net bicycle parking near the gate
  for (const [x, z, w, d] of [[-209.4, 11.6, 10.4, 17.2], [-208.6, 24, 9.4, 7.4], [-209.8, 34, 11, 11.6], [-209.8, 47.6, 11, 15], [-190.6, 67, 3.6, 23]]) { c.box('shade', x, 2.7, z, w, .05, d); for (let i = 0; i <= Math.round(d / 4); i++) for (const s of [-1, 1]) c.box('metal', x + s * (w / 2 - .2), 0, z - d / 2 + .2 + i * (d - .4) / Math.round(d / 4), .1, 2.7, .1); }
  // solar lamps
  for (const [x, z] of [[-196.5, -15.2], [-41.5, -25], [-29.5, 24], [-30, -62], [-41.6, 40], [-100, -18.5], [-130, -7], [-41.8, -58], [70, -84], [100, 70]]) { c.box('metal', x, 0, z, .14, 6, .14); c.box('dark', x, 5.8, z, 1.3, .06, .8); c.box('dark', x, 5.35, z + .45, .5, .2, .3); }
  // neighbouring houses: roof keeps its real colours from the orthophoto
  const hc = ['#d8cdb9', '#c9d3d6', '#e3d9c2', '#bfb4a6', '#d6c1a4'];
  data.houses.forEach(([x, z, w, d, an], i) => {
    const t = an * Math.PI / 180, C = Math.cos(t), S = Math.sin(t), H = w * d > 150 ? 4.4 : i % 4 == 0 ? 5.6 : 3.1, rh = d * .17, P = (u, v, y) => [x + C * u - S * v, y, z + S * u + C * v], q = (u, v) => uvOf(x + C * u - S * v, z + S * u + C * v), a = w / 2, b = d / 2;
    const W = [[-a, -b], [a, -b], [a, b], [-a, b]].map(p => p.map(v => v - Math.sign(v) * .35));
    for (let j = 0; j < 4; j++) { const p = W[(j + 1) % 4], r = W[j]; c.poly('hw', [P(...p, 0), P(...r, 0), P(...r, H), P(...p, H)]); const l = Math.hypot(p[0] - r[0], p[1] - r[1]), n = Math.floor(l / 3.4); for (let k = 0; k < n; k++) for (let fl = 0; fl < (H > 5 ? 2 : 1); fl++) { const m = (k + .5) / n, e = .75 / l, A = f => { const s = m + f * e, o = 1.006; return [(p[0] + (r[0] - p[0]) * s) * o, (p[1] + (r[1] - p[1]) * s) * o]; }, y = .9 + fl * 2.7; c.poly('win', [P(...A(-1), y), P(...A(1), y), P(...A(1), y + 1.1), P(...A(-1), y + 1.1)], [[0, 0], [1, 0], [1, 1], [0, 1]]); } }
    c.poly('groofs', [P(-a, b, H), P(a, b, H), P(a, 0, H + rh), P(-a, 0, H + rh)], [q(-a, b), q(a, b), q(a, 0), q(-a, 0)]); c.poly('groofs', [P(a, -b, H), P(-a, -b, H), P(-a, 0, H + rh), P(a, 0, H + rh)], [q(a, -b), q(-a, -b), q(-a, 0), q(a, 0)]);
    for (const s of [-1, 1]) { const A = [P(s * (a - .36), b * .94, H), P(s * (a - .36), -b * .94, H), P(s * (a - .36), 0, H + rh * .95)]; c.poly('hw', s > 0 ? A : [A[1], A[0], A[2]]); }
  });
  // direction signs on National Road 5 (distances by road, see location-data.json)
  for (const [x, z, s, k] of [[-231.5, -30, 1, 'signN'], [-248.6, 14, -1, 'signS']]) { for (const q of [-1.6, 1.6]) c.box('metal', x + q, 0, z, .16, 4.7, .16); c.box('metal', x, 2.9, z + s * .12, 5.6, 1.9, .06); c.pane(k, s > 0 ? 'f' : 'b', x, 2.92, z + s * .17, 5.5, 1.84); }
  const g = c.group(M, 'site'); G.add(g);
  // edge of the model block
  const sk = new Col(), y = -7, x1 = x0 + w, z1 = z0 + h; for (const [p, q] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) sk.poly('soil', [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], 0, q[1]], [p[0], 0, p[1]]]);
  G.add(sk.group(M, 'edge')); return G;
}

/* ---------- trees ---------- */
function crownGeo(cards, flat = .72) {
  const p = [], n = [], u = [], ix = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3();
  for (let i = 0; i < cards; i++) {
    const th = rnd() * 6.283, cy = -.55 + 1.5 * rnd(), rr = Math.sqrt(Math.max(.05, 1 - Math.min(1, cy * cy))), r = .5 + .28 * rnd();
    v.set(Math.cos(th) * rr, cy, Math.sin(th) * rr).multiplyScalar(r); const N = v.clone().normalize(); up.set(rnd() - .5, rnd() - .5, rnd() - .5).add(N.clone().multiplyScalar(.7)).normalize();
    a.set(rnd() - .5, rnd() - .5, rnd() - .5).cross(up).normalize(); b.crossVectors(up, a); if (a.clone().cross(b).dot(N) < 0) a.negate(); const s = .32 + .16 * rnd(), k = p.length / 3;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(v.x + (a.x * x + b.x * y) * s, .62 + (v.y + (a.y * x + b.y * y) * s) * flat * .55, v.z + (a.z * x + b.z * y) * s); n.push(N.x, N.y * .8 + .45, N.z); u.push((x + 1) / 2, (y + 1) / 2); }
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return geo(p, n, u, ix);
}
const geo = (p, n, u, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.normalizeNormals(); return g; };
function palmGeo() {
  const p = [], n = [], u = [], ix = [];
  for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + rnd() * .3, l = .85 + rnd() * .2, dr = .05 + rnd() * .3, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j <= 5; j++) { const t = j / 5, r = t * l, y = 1 + (.12 * Math.sin(t * 2.4) - dr * t * t) * .9, w = .17; for (const q of [-1, 1]) { p.push(c * r - s * w * q, y - .02, s * r + c * w * q); n.push(c * .3, 1, s * .3); u.push(t, (q + 1) / 2); } if (j) { const k = p.length / 3; ix.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2); } } }
  return geo(p, n, u, ix);
}
export function makeTrees(M, data, lod = 1) {
  seed = 99; const G = new THREE.Group(); G.name = 'trees';
  const hit = (x, z, r) => Math.hypot(x + 27.4, z + 75.4) < 2.6 || BUILDINGS.some(b => { const t = -b.rot * Math.PI / 180, dx = x - b.x, dz = z - b.z, u = dx * Math.cos(t) - dz * Math.sin(t), v = dx * Math.sin(t) + dz * Math.cos(t); return Math.abs(u) < b.w / 2 + r && Math.abs(v) < b.d / 2 + r; });
  const sets = [[], [], [], []]; // tree A, tree B, bush, palm
  for (const [x, z, r, R, g, b] of data.trees) {
    if (hit(x, z, r < 3 ? .8 : .2)) continue;
    const out = z < -112 || z > 105 || x > 282, e = { x, z, r, c: new THREE.Color().setRGB(R / 255, g / 255, b / 255, THREE.SRGBColorSpace) };
    if (out && rnd() < .22) { e.h = 7 + rnd() * 6; e.r = 3.4 + rnd(); sets[3].push(e); } else if (r < 1.9) { e.h = 1.3 + r * .7 + rnd() * .8; sets[2].push(e); } else { e.h = Math.min(15, 3.2 + r * 1.35 + rnd() * 1.6); sets[rnd() < .5 ? 0 : 1].push(e); }
  }
  sets[3].push({ x: -19.5, z: 19, r: 4, h: 8, c: new THREE.Color('#5d7a35') });
  const trunk = (top, w) => { const g = new THREE.CylinderGeometry(w * .55, w, top, 7, 1, true); g.translate(0, top / 2, 0); return g; };
  const defs = [[crownGeo(96 * lod | 0), trunk(.6, .06)], [crownGeo(80 * lod | 0, .95), trunk(.6, .05)], [crownGeo(34 * lod | 0, 1.35), null], [palmGeo(), trunk(1, .035)]];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  sets.forEach((S, i) => {
    const [cg, tg] = defs[i], add = (g, mat, tint) => { const I = new THREE.InstancedMesh(g, mat, S.length); I.name = ['tree_a', 'tree_b', 'bush', 'palm'][i] + (tint ? '_leaves' : '_trunk'); let k = 0; for (const e of S) { q.setFromAxisAngle(Y, (e.x * 7.3 + e.z * 3.1) % 6.28); m.compose(new THREE.Vector3(e.x, i == 2 ? -e.h * .22 : 0, e.z), q, new THREE.Vector3(tint ? e.r : i == 3 ? 5 : Math.min(e.r, 6), e.h, tint ? e.r : i == 3 ? 5 : Math.min(e.r, 6))); I.setMatrixAt(k, m); if (tint) { col.copy(e.c).multiplyScalar(1.55).lerp(new THREE.Color('#6f9440'), .35); I.setColorAt(k, col); } k++; } I.castShadow = true; I.receiveShadow = !tint; I.frustumCulled = false; G.add(I); };
    add(cg, i == 3 ? M.frond : M.leaf, true); if (tg) add(tg, M.bark, false);
  });
  return G;
}
