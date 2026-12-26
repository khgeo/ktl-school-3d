// Satellite base map around the campus: Esri World Imagery, or Google through its official Map Tiles API (own key).
import * as THREE from 'three';
const lonX = (lon, z) => (lon + 180) / 360 * 2 ** z, latY = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
const xLon = (x, z) => x / 2 ** z * 360 - 180, yLat = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) * 180 / Math.PI;
const LEVELS = [{ z: 16, n: 10 }, { z: 18, n: 10 }];

async function source(kind, key, loc) {
  if (kind == 'esri') return { url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`, credit: 'Powered by Esri. Esri, Maxar, Earthstar Geographics, and the GIS User Community' };
  const post = await fetch(`https://tile.googleapis.com/v1/createSession?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mapType: 'satellite', language: 'en-US', region: 'KH' }) });
  if (!post.ok) throw new Error('key'); const { session } = await post.json(); let credit = '';
  try { const [lo, la] = loc.ll0, v = await fetch(`https://tile.googleapis.com/tile/v1/viewport?session=${session}&key=${encodeURIComponent(key)}&zoom=18&north=${la + .005}&south=${la - .005}&east=${lo + .005}&west=${lo - .005}`); credit = (await v.json()).copyright || ''; } catch { }
  return { url: (z, x, y) => `https://tile.googleapis.com/v1/2dtiles/${z}/${x}/${y}?session=${session}&key=${encodeURIComponent(key)}`, credit: ('Google Maps ' + credit).trim() };
}
const img = u => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = u; });

export async function loadSatellite(kind, key, loc, aniso) {
  const src = await source(kind, key, loc), G = new THREE.Group(); G.name = 'satellite'; const [lo0, la0] = loc.ll0; let got = 0, all = 0;
  const toCampus = (lon, lat) => { const u = lon - lo0, v = lat - la0, q = [1, u, v, u * u, u * v, v * v]; return loc.fit.map(f => f.reduce((s, c, i) => s + c * q[i], 0)); };
  await Promise.all(LEVELS.map(async ({ z, n }, li) => {
    const X = Math.round(lonX(lo0, z)) - n / 2, Y = Math.round(latY(la0, z)) - n / 2, c = document.createElement('canvas'); c.width = c.height = n * 256; const g = c.getContext('2d'); g.fillStyle = '#7f8a5a'; g.fillRect(0, 0, c.width, c.height);
    await Promise.all(Array.from({ length: n * n }, async (_, k) => { const i = k % n, j = k / n | 0; all++; try { g.drawImage(await img(src.url(z, X + i, Y + j)), i * 256, j * 256, 256, 256); got++; } catch { } }));
    const S = 12, p = [], u = [], ix = [], N = []; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const [x, zz] = toCampus(xLon(X + i / S * n, z), yLat(Y + j / S * n, z)); p.push(x, -.06, zz); N.push(0, 1, 0); u.push(i / S, 1 - j / S); if (i && j) { const a = j * (S + 1) + i; ix.push(a - S - 2, a - 1, a, a - S - 2, a, a - S - 1); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); b.setIndex(ix);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const m = new THREE.Mesh(b, new THREE.MeshStandardMaterial({ map: t, roughness: 1, depthWrite: false })); m.renderOrder = -5 + li; m.receiveShadow = true; m.frustumCulled = false; G.add(m);
  }));
  if (got < all * .5) throw new Error('tiles'); return { group: G, credit: src.credit };
}
export const freeSatellite = G => G.traverse(o => { if (o.isMesh) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } });
