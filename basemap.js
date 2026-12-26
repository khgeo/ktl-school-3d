// Satellite base map around the campus: Esri World Imagery (no key).
import * as THREE from 'three';
const lonX = (lon, z) => (lon + 180) / 360 * 2 ** z, latY = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
const xLon = (x, z) => x / 2 ** z * 360 - 180, yLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) * 180 / Math.PI;
const LEVELS = [{ z: 16, n: 10 }, { z: 18, n: 10 }];

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer';
const tileUrl = (z, x, y) => `${ESRI}/tile/${z}/${y}/${x}`;

// Date, resolution and source of the Esri image at the school (Citations layer of the same service). null = Esri gives none.
export async function imageryInfo([lon, lat]) {
  const d = .004, q = new URLSearchParams({ f: 'json', geometry: `${lon},${lat}`, geometryType: 'esriGeometryPoint', sr: 4326, layers: 'all', tolerance: 1, mapExtent: [lon - d, lat - d, lon + d, lat + d].join(), imageDisplay: '1200,1200,96', returnGeometry: 'false' });
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await (await fetch(`${ESRI}/identify?${q}`, { signal: c.signal })).json(), out = [];
    for (const { attributes: A = {} } of r.results || []) {
      const get = re => { for (const k in A) if (re.test(k) && A[k] != null && !/^(null)?$/i.test(String(A[k]).trim())) return String(A[k]).trim(); };
      const raw = get(/^(src_)?date/i), res = parseFloat(get(/^(src_)?res(olution)?\b|^src_res/i)); let date = raw?.match(/^(\d{4})-?(\d\d)-?(\d\d)$/)?.slice(1) || null;
      if (!date && raw) { const n = /^\d{11,}$/.test(raw) ? new Date(+raw) : /\d{4}/.test(raw) ? new Date(raw) : null; if (n && !isNaN(n)) date = [n.getFullYear(), String(n.getMonth() + 1).padStart(2, '0'), String(n.getDate()).padStart(2, '0')].map(String); }
      if (date) out.push({ date, res: res > 0 ? res : null, src: get(/^source_info|^nice_desc/i) || get(/^source|^nice_name|^desc/i) || '' });
    }
    out.sort((a, b) => (a.res ?? 99) - (b.res ?? 99) || b.date.join('').localeCompare(a.date.join(''))); return out[0] || null;
  } catch { return null; } finally { clearTimeout(t); }
}
const img = u => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = u; });

export async function loadSatellite(loc, aniso) {
  const G = new THREE.Group(); G.name = 'satellite'; const [lo0, la0] = loc.ll0; let got = 0, all = 0;
  const toCampus = (lon, lat) => { const u = lon - lo0, v = lat - la0, q = [1, u, v, u * u, u * v, v * v]; return loc.fit.map(f => f.reduce((s, c, i) => s + c * q[i], 0)); };
  await Promise.all(LEVELS.map(async ({ z, n }, li) => {
    const X = Math.round(lonX(lo0, z)) - n / 2, Y = Math.round(latY(la0, z)) - n / 2, c = document.createElement('canvas'); c.width = c.height = n * 256; const g = c.getContext('2d'); g.fillStyle = '#7f8a5a'; g.fillRect(0, 0, c.width, c.height);
    await Promise.all(Array.from({ length: n * n }, async (_, k) => { const i = k % n, j = k / n | 0; all++; try { g.drawImage(await img(tileUrl(z, X + i, Y + j)), i * 256, j * 256, 256, 256); got++; } catch { } }));
    const S = 12, p = [], u = [], ix = [], N = []; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const [x, zz] = toCampus(xLon(X + i / S * n, z), yLat(Y + j / S * n, z)); p.push(x, -.06, zz); N.push(0, 1, 0); u.push(i / S, 1 - j / S); if (i && j) { const a = j * (S + 1) + i; ix.push(a - S - 2, a - 1, a, a - S - 2, a, a - S - 1); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); b.setIndex(ix);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const m = new THREE.Mesh(b, new THREE.MeshStandardMaterial({ map: t, roughness: 1, depthWrite: false })); m.renderOrder = -5 + li; m.receiveShadow = true; m.frustumCulled = false; G.add(m);
  }));
  if (got < all * .5) throw new Error('tiles'); return { group: G };
}
export const freeSatellite = G => G.traverse(o => { if (o.isMesh) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } });
