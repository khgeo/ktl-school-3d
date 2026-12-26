// 3D location map: Phnom Penh, the school and Kampong Chhnang town. 1 unit = 1 km, x = UTM east, z = south, origin = the school.
import * as THREE from 'three';
const H = .1, kh = n => String(n).replace(/\d/g, c => '០១២៣៤៥៦៧៨៩'[c]);
export async function makeLocation(loc, M, aniso, base = '') {
  const S = new THREE.Scene(); S.background = new THREE.Color('#cfe0ea'); S.fog = new THREE.Fog('#cfe0ea', 230, 520);
  const sun = new THREE.DirectionalLight('#fff3dc', 1.7); sun.position.set(-30, 60, 25); S.add(new THREE.HemisphereLight('#ffffff', '#b9a98a', 1.5), sun);
  const [x0, z0, w, h] = loc.ext, t = await new THREE.TextureLoader().loadAsync(base + 'location.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  const mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }), top = new THREE.MeshBasicMaterial({ map: t }), side = mat('#a98f66');
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 1.6, h), [side, side, top, side, side, side]); slab.position.set(x0 + w / 2, -.8, z0 + h / 2); S.add(slab);
  // district edge as a low translucent wall
  const wall = (ring, y, c, o) => { const p = [], ix = []; ring.forEach(([x, z], i) => { p.push(x, 0, z, x, y, z); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }))); };
  loc.district.forEach(r => wall(r, .7, '#e07b1f', .45));
  // routes as raised ribbons
  const ribbon = (P, W, y, c) => { const p = [], ix = []; P.forEach(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; p.push(x - dz / l * W, y, z + dx / l * W, x + dz / l * W, y, z - dx / l * W); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))); };
  const R = { pp: { P: loc.pp, c: '#c2185b' }, kc: { P: loc.kc, c: '#1f5fa8' } };
  for (const r of Object.values(R)) { ribbon(r.P, .27, H * .6, '#ffffff'); ribbon(r.P, .17, H, r.c); let d = 0; r.L = [0]; for (let i = 1; i < r.P.length; i++) r.L.push(d += Math.hypot(r.P[i][0] - r.P[i - 1][0], r.P[i][1] - r.P[i - 1][1])); r.len = d; }
  const at = (r, f) => { const d = Math.max(0, Math.min(1, f)) * r.len; let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++; const a = r.P[i - 1], b = r.P[i], k = (d - r.L[i - 1]) / ((r.L[i] - r.L[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const box = (w, h, d, m, x, y, z, P = S) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); P.add(o); return o; };
  // towns as blocks (symbolic, not real buildings)
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, tw = ['#e9e4d8', '#d9dfe4', '#f3efe6', '#cfd6dc'].map(c => mat(c)), rf = mat('#b5483f');
  const town = ([x, z], n, r, hh) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * r, k = 1 - q / r, W = .22 + rnd() * .22, y = .12 + rnd() * hh * (.25 + k), X = x + Math.cos(a) * q + .5, Z = z + Math.sin(a) * q + .5; box(W, y, W, tw[i % 4], X, 0, Z); if (y < .3) { const o = new THREE.Mesh(new THREE.ConeGeometry(W * .8, .14, 4), rf); o.rotation.y = .785; o.position.set(X, y + .07, Z); S.add(o); } } };
  town(loc.PP, 190, 4.2, 1.9); town(loc.KC, 46, 1.6, .5);
  // school: symbolic block with red roof, larger than life, under a pin
  const g = new THREE.Group(), red = mat('#b5483f'), wh = mat('#eef1f4'), dk = mat('#53606c'); g.position.set(.9, 0, 0); box(2.6, .62, .62, wh, 0, 0, 0, g); for (let i = 0; i < 9; i++) for (const y of [.1, .37]) box(.16, .14, .02, dk, -1.12 + i * .28, y, .315, g);
  const prism = (w, h, d) => { const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]), e = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); e.translate(0, 0, -w / 2); return e; };
  const rfm = new THREE.Mesh(prism(2.8, .34, .86), red); rfm.rotation.y = Math.PI / 2; rfm.position.y = .62; g.add(rfm); const gb = new THREE.Mesh(prism(.5, .34, .8), red); gb.position.set(0, .62, .25); g.add(gb); S.add(g);
  const pin = new THREE.Group(), pr = mat('#c8241c', { roughness: .35 }), bl = new THREE.Mesh(new THREE.SphereGeometry(.72, 24, 16), pr), cn = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.7, 24), pr), dot = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), mat('#fff')); bl.position.y = 2.1; cn.rotation.x = Math.PI; cn.position.y = .95; dot.position.set(0, 2.1, .52); pin.add(bl, cn, dot); S.add(pin);
  for (const [x, z] of [loc.PP, loc.KC, ...loc.places.map(p => p.p)]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .16, 20), mat('#fff')); o.position.set(x, .1, z); const q = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .1, 20), mat('#1c2833')); q.position.set(x, .06, z); S.add(o, q); }
  // vehicles
  const car = c => { const o = new THREE.Group(), b = mat(c, { roughness: .4 }), k = mat('#22303c'); box(.34, .16, .8, b, 0, .06, 0, o); box(.3, .15, .42, k, 0, .22, -.04, o); box(.31, .03, .4, b, 0, .37, -.04, o); for (const x of [-.16, .16]) for (const z of [-.25, .25]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .06, 12), k); w.rotation.z = Math.PI / 2; w.position.set(x, .09, z); o.add(w); } S.add(o); return o; };
  R.pp.car = car('#f2b233'); R.kc.car = car('#e8edf2');
  const place = (r, f) => { const [x, z] = at(r, f), [a, b] = at(r, Math.min(1, f + .012)), o = r.car; o.position.set(x, H, z); if (Math.hypot(a - x, b - z) > .01) o.rotation.y = Math.atan2(a - x, b - z); };
  place(R.pp, .3); place(R.kc, .3);
  const d = loc.dist.map(v => Math.round(v)), mid = (r, f) => { const p = at(r, f); return { x: p[0], z: p[1], h: 1.1 }; };
  const labels = [{ km: 'វិទ្យាល័យ ហ៊ុន សែន កំពង់ត្រឡាច', en: 'Hun Sen Kampong Tralach High School', x: 0, z: 0, h: 3.4, c: '#a8241c' }, { km: 'ភ្នំពេញ', en: 'Phnom Penh', x: loc.PP[0], z: loc.PP[1], h: 3 }, { km: 'ក្រុងកំពង់ឆ្នាំង', en: 'Kampong Chhnang town', x: loc.KC[0], z: loc.KC[1], h: 1.5 },
    { km: `${kh(d[0])} គ.ម`, en: `${d[0]} km`, ...mid(R.pp, .5), c: R.pp.c }, { km: `${kh(d[1])} គ.ម`, en: `${d[1]} km`, ...mid(R.kc, .5), c: R.kc.c }, ...loc.places.map(p => ({ km: p.km, en: p.en, x: p.p[0], z: p.p[1], h: .8 }))];
  return { scene: S, R, at, place, labels };
}
