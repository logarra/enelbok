// Santra sahne motoru: her kare kodla çizilir (three.js + HTML yazı katmanı).
//
// Kurallar (hafiza/belirlenim.md, hafiza/kod-disi-gorsel-yok.md):
// - Sahneler zamanla sürülür: kare(t) her şeyi t'den hesaplar, önceki kareye bakmaz.
//   Böylece önizleme ile son render aynı çıkar, kare atlamak mümkündür.
// - Rastgelelik sadece tohumlu (rastgele(tohum)). Math.random yasak.
// - Dışarıdan görsel, fotoğraf, logo yok. Renkler ve yazılar sadece STIL'den.

import * as THREE from 'three';

// marka/renkler.md, marka/yazi.md
export const STIL = {
  renk: {
    gece: '#0b0f14', cim1: '#0f4a2a', cim2: '#13592f', tebesir: '#f4f1ea',
    projektor: '#ffd23f', kart: '#e63946', duman: '#8a94a0', tribun: '#161c24',
    A: '#f4f1ea', B: '#ffd23f',
  },
  font: {
    baslik: '"Barlow Condensed", "Arial Narrow", sans-serif',
    govde: 'Barlow, Arial, sans-serif',
  },
  saha: { boy: 105, en: 68 },
};

// ---------- zaman yardımcıları (marka/hareket.md) ----------
export const sinir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ara = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : sinir((t - a) / (b - a)));
export const lerp = (a, b, s) => a + (b - a) * s;
export const yumusak = s => (s < 0.5 ? 4 * s * s * s : 1 - (-2 * s + 2) ** 3 / 2);
export const cikis = s => 1 - (1 - s) ** 3;
export function rastgele(tohum = 1) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Saha koordinatı (metre, sol alt köşe 0,0; x hücum yönü) → dünya koordinatı.
export const dunya = (x, y, h = 0) => new THREE.Vector3(x - 52.5, h, y - 34);

// ---------- yazı katmanı ----------
const CSS = `
.sm-kap{position:relative;overflow:hidden;background:${STIL.renk.gece}}
.sm-kap canvas{position:absolute;inset:0;display:block}
.sm-kat{position:absolute;inset:0;pointer-events:none;color:${STIL.renk.tebesir};font-family:${STIL.font.govde}}
.sm-kat *{box-sizing:border-box}
.sm-b{font-family:${STIL.font.baslik};font-weight:800;line-height:.92;letter-spacing:-.01em}
.sm-g{font-family:${STIL.font.govde};font-weight:600}
.sm-y{position:absolute;white-space:nowrap}
.sm-kaynak{position:absolute;right:calc(var(--u)*56px);bottom:calc(var(--u)*56px);max-width:44%;
  background:${STIL.renk.gece};border-left:calc(var(--u)*8px) solid ${STIL.renk.projektor};
  padding:calc(var(--u)*14px) calc(var(--u)*22px);font:600 calc(var(--u)*30px)/1.25 ${STIL.font.govde};color:${STIL.renk.tebesir}}
.sm-kaynak b{display:block;font:700 calc(var(--u)*22px)/1.2 ${STIL.font.baslik};color:${STIL.renk.projektor}}
.sm-alt{position:absolute;left:50%;bottom:calc(var(--u)*150px);transform:translateX(-50%);max-width:80%;text-align:center;
  font:600 calc(var(--u)*50px)/1.2 ${STIL.font.govde};color:${STIL.renk.tebesir};
  text-shadow:0 0 calc(var(--u)*6px) ${STIL.renk.gece},0 0 calc(var(--u)*14px) ${STIL.renk.gece}}
.sm-dikey .sm-kaynak{right:auto;left:6%;bottom:auto;top:15%;max-width:78%}
.sm-dikey .sm-alt{bottom:24%;max-width:76%;font-size:calc(var(--u)*56px)}
`;
function cssEkle() {
  if (document.getElementById('sm-css')) return;
  const s = document.createElement('style');
  s.id = 'sm-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

// Yazı tipleri yüklenmeden kare çizilmez (hafiza/hata-2026-12-font-yuklenmeden.md).
export async function fontlariBekle() {
  const gerek = [['Barlow Condensed', '800'], ['Barlow Condensed', '700'], ['Barlow', '600']];
  await Promise.all(gerek.map(([a, w]) => document.fonts.load(`${w} 64px "${a}"`, 'ĞğŞşİıÖöÇçÜü0123')));
  await document.fonts.ready;
  const yuklu = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '') + ' ' + f.weight);
  const eksik = gerek.filter(([a, w]) => !yuklu.some(y => y.startsWith(a + ' ') && y.endsWith(w))).map(x => x.join(' '));
  if (eksik.length) throw new Error('Yazı tipi yüklenmedi: ' + eksik.join(', '));
}

// Canvas dokusuna yazı (forma numarası, etiket). Font yüklenmiş olmalı.
export function yaziDokusu(metin, { boy = 256, en = boy, renk = STIL.renk.gece, zemin = null, font = `800 ${boy * 0.72}px ${STIL.font.baslik}` } = {}) {
  const c = document.createElement('canvas');
  c.width = en; c.height = boy;
  const g = c.getContext('2d');
  if (zemin) { g.fillStyle = zemin; g.fillRect(0, 0, en, boy); }
  g.fillStyle = renk; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(metin), en / 2, boy * 0.54);
  const d = new THREE.CanvasTexture(c);
  d.colorSpace = THREE.SRGBColorSpace;
  d.anisotropy = 4;
  return d;
}

// ---------- ortak yapı taşları ----------
function sahaDokusu() {
  const olcek = 20, kenar = 6;
  const W = (105 + 2 * kenar) * olcek, H = (68 + 2 * kenar) * olcek;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = STIL.renk.cim1; g.fillRect(0, 0, W, H);
  g.fillStyle = STIL.renk.cim2;
  for (let i = 0; i < 14; i += 2) g.fillRect((kenar + i * 7.5) * olcek, 0, 7.5 * olcek, H);
  const p = (x, y) => [(x + kenar) * olcek, (y + kenar) * olcek];
  g.strokeStyle = STIL.renk.tebesir; g.lineWidth = 0.14 * olcek; g.fillStyle = STIL.renk.tebesir;
  const dik = (x1, y1, x2, y2) => { const [a, b] = p(x1, y1), [c2, d] = p(x2, y2); g.strokeRect(a, b, c2 - a, d - b); };
  const cizgi = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(...p(x1, y1)); g.lineTo(...p(x2, y2)); g.stroke(); };
  const yay = (x, y, r, a1, a2) => { g.beginPath(); g.arc(...p(x, y), r * olcek, a1, a2); g.stroke(); };
  const nokta = (x, y) => { g.beginPath(); g.arc(...p(x, y), 0.25 * olcek, 0, Math.PI * 2); g.fill(); };
  dik(0, 0, 105, 68); cizgi(52.5, 0, 52.5, 68); yay(52.5, 34, 9.15, 0, Math.PI * 2); nokta(52.5, 34);
  for (const [x0, yon] of [[0, 1], [105, -1]]) {
    dik(Math.min(x0, x0 + yon * 16.5), 13.84, Math.max(x0, x0 + yon * 16.5), 54.16);
    dik(Math.min(x0, x0 + yon * 5.5), 24.84, Math.max(x0, x0 + yon * 5.5), 43.16);
    nokta(x0 + yon * 11, 34);
    const a = Math.acos(5.5 / 9.15);
    yon > 0 ? yay(11, 34, 9.15, -a, a) : yay(94, 34, 9.15, Math.PI - a, Math.PI + a);
  }
  for (const [x, y] of [[0, 0], [105, 0], [0, 68], [105, 68]]) yay(x, y, 1, 0, Math.PI * 2);
  const d = new THREE.CanvasTexture(c);
  d.colorSpace = THREE.SRGBColorSpace;
  d.anisotropy = 8;
  return { doku: d, w: 105 + 2 * kenar, h: 68 + 2 * kenar };
}

function parilti() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,246,214,1)'); r.addColorStop(0.25, 'rgba(255,230,160,.45)'); r.addColorStop(1, 'rgba(255,230,160,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Gece maçı sahası: çim, çizgiler, kaleler, isterse tribün ve projektörler (marka/sahne-stili.md).
export function sahaKur(ctx, { stadyum = true } = {}) {
  const { sahne3 } = ctx;
  const grup = new THREE.Group();
  const { doku, w, h } = sahaDokusu();
  const cim = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: doku }));
  cim.rotation.x = -Math.PI / 2;
  grup.add(cim);
  const beyaz = new THREE.MeshLambertMaterial({ color: STIL.renk.tebesir });
  const ag = new THREE.LineBasicMaterial({ color: STIL.renk.duman, transparent: true, opacity: 0.55 });
  for (const x of [0, 105]) {
    const k = new THREE.Group();
    const direk = (y, yuk, yatay) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, yatay ? 7.32 : yuk, 10), beyaz);
      if (yatay) { m.rotation.x = Math.PI / 2; m.position.copy(dunya(x, 34, 2.44)); } else m.position.copy(dunya(x, y, yuk / 2));
      k.add(m);
    };
    direk(30.34, 2.44); direk(37.66, 2.44); direk(0, 0, true);
    const d = x === 0 ? -2 : 2;
    const kutu = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(Math.abs(d), 2.44, 7.32)), ag);
    kutu.position.copy(dunya(x + d / 2, 34, 1.22));
    k.add(kutu);
    grup.add(k);
  }
  if (stadyum) {
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(260, 200), new THREE.MeshLambertMaterial({ color: '#0d1218' }));
    zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.02;
    grup.add(zemin);
    const tribunMat = new THREE.MeshLambertMaterial({ color: STIL.renk.tribun });
    const kenarMat = new THREE.MeshLambertMaterial({ color: '#232b36' });
    const tribun = (x, z, en, derin, ry) => {
      const t = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(en, 1.6, derin / 6), i % 2 ? tribunMat : kenarMat);
        b.position.set(0, 0.8 + i * 1.6, i * derin / 6);
        t.add(b);
      }
      t.position.set(x, 0, z); t.rotation.y = ry;
      grup.add(t);
    };
    tribun(0, -44, 120, 24, Math.PI); tribun(0, 44, 120, 24, 0);
    tribun(-66, 0, 76, 20, -Math.PI / 2); tribun(66, 0, 76, 20, Math.PI / 2);
    const isik = parilti();
    for (const [x, z] of [[-62, -46], [62, -46], [-62, 46], [62, 46]]) {
      const kule = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 34, 8), kenarMat);
      kule.position.set(x, 17, z);
      grup.add(kule);
      const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: isik, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      p.position.set(x, 35, z); p.scale.set(22, 22, 1);
      grup.add(p);
    }
  }
  sahne3.add(grup);
  sahne3.add(new THREE.HemisphereLight('#dfe8f2', '#0b0f14', 1.6));
  const g = new THREE.DirectionalLight('#fff6e0', 1.4);
  g.position.set(-30, 60, 25);
  sahne3.add(g);
  return grup;
}

// Oyuncu piyonu: yüz, fotoğraf, logo yok; sadece renk ve numara (hafiza/oyuncu-gosterimi.md).
// bicim 'disk': üstten kamerada okunur yassı pul (taktik tahtası).
export function piyonKur(ctx, { takim = 'A', no = '', renk, bicim = 'piyon' } = {}) {
  const r = renk || STIL.renk[takim] || STIL.renk.A;
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: r });
  const koyuYazi = new THREE.Color(r).getHSL({}).l > 0.55;
  if (bicim === 'disk') {
    const pul = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.5, 40), mat);
    pul.position.y = 0.25;
    g.add(pul);
    if (no !== '') {
      const y = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: yaziDokusu(no, { renk: koyuYazi ? STIL.renk.gece : STIL.renk.tebesir }), transparent: true }));
      y.rotation.x = -Math.PI / 2; y.position.y = 0.52;
      g.add(y);
    }
    return g;
  }
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 2.4, 24), mat);
  govde.position.y = 1.2;
  const bas = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 14), mat);
  bas.position.y = 2.95;
  const golge = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.y = 0.03;
  g.add(govde, bas, golge);
  if (no !== '') {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: yaziDokusu(no, { renk: koyuYazi ? STIL.renk.gece : STIL.renk.tebesir }), depthTest: false, transparent: true }));
    s.position.y = 4.7; s.scale.set(2.4, 2.4, 1);
    g.add(s);
  }
  return g;
}

function topDokusu() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = STIL.renk.tebesir; g.fillRect(0, 0, 512, 256);
  g.fillStyle = STIL.renk.gece;
  const rnd = rastgele(7);
  for (let i = 0; i < 12; i++) {
    const x = (i % 6) * 86 + 40 + rnd() * 10, y = i < 6 ? 70 : 186;
    g.beginPath();
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26 * 0.8); }
    g.fill();
  }
  const d = new THREE.CanvasTexture(c);
  d.colorSpace = THREE.SRGBColorSpace;
  return d;
}

export function topKur() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 20), new THREE.MeshLambertMaterial({ map: topDokusu() }));
  top.position.y = 0.7;
  const golge = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.4, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.y = 0.03;
  g.add(top, golge);
  g.userData = { top, golge };
  return g;
}

// [[x,y,h?], ...] noktalarından düzgün bir 3B eğri.
export function egri(yol, yukseklik = 0) {
  const n = yol.map(p => dunya(p[0], p[1], p[2] ?? yukseklik));
  if (n.length === 1) n.push(n[0].clone().add(new THREE.Vector3(0.01, 0, 0)));
  return new THREE.CatmullRomCurve3(n, false, 'centripetal');
}

// İlerleyerek çizilen ok (pas, koşu). s: 0..1
export function okKur(ctx, yol, { renk = STIL.renk.projektor, kalinlik = 0.28, yukseklik = 0.15 } = {}) {
  const e = egri(yol, yukseklik);
  const geo = new THREE.TubeGeometry(e, 64, kalinlik, 8, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk }));
  const ucGeo = new THREE.ConeGeometry(kalinlik * 3, kalinlik * 6, 12);
  ucGeo.rotateX(Math.PI / 2);
  const uc = new THREE.Mesh(ucGeo, new THREE.MeshBasicMaterial({ color: renk }));
  const g = new THREE.Group();
  g.add(m, uc);
  const toplam = geo.index.count;
  g.userData.ilerle = s => {
    s = sinir(s);
    geo.setDrawRange(0, Math.floor(toplam * s / 6) * 6);
    g.visible = s > 0;
    const p = e.getPointAt(Math.max(s, 0.001)), d = e.getTangentAt(Math.max(s, 0.001));
    uc.position.copy(p);
    uc.lookAt(p.clone().add(d));
  };
  g.userData.ilerle(0);
  return g;
}

// Kamera anahtar kareleri: [{t, tip, hedef:[x,y], mesafe}] (hafiza/kamera-kurallari.md)
// Dikey kadrajda (9:16) yatay görüş daralır: kamera geri çekilir, üstten bakışta saha döner
// (A aşağıdan yukarı hücum eder; yön kuralı aynı, sadece kadraj döner).
let dikeyKadraj = false;
const KAMERA = {
  yayin: (h, m) => [new THREE.Vector3(h.x, 44 * m, h.z + 78 * m), h],
  ust: (h, m) => [new THREE.Vector3(h.x, 118 * m, h.z + 0.01), h],
  'kale-arkasi': (h, m) => [new THREE.Vector3(h.x + 34 * m, 13 * m, h.z), h],
  yakin: (h, m) => [new THREE.Vector3(h.x - 6 * m, 9 * m, h.z + 16 * m), h],
  alcak: (h, m) => [new THREE.Vector3(h.x - 14 * m, 3.2 * m, h.z + 12 * m), h.clone().setY(1.2)],
};
export function kameraYolu(liste, varsayilan = { tip: 'yayin', hedef: [52.5, 34], mesafe: 1 }) {
  // Bir anahtarın t'si kameranın o açıya doğru yola çıktığı an; geçiş `sure` sn (varsayılan 2, en çok 2,5).
  const k = (liste && liste.length ? liste : [varsayilan]).map(x => {
    const tip = KAMERA[x.tip] ? x.tip : 'yayin';
    const h = x.hedef || varsayilan.hedef;
    const geri = dikeyKadraj ? (tip === 'ust' ? 1.5 : 1.7) : 1;
    const [poz, bak] = KAMERA[tip](dunya(h[0], h[1]), (x.mesafe ?? 1) * geri);
    const yukari = tip !== 'ust' ? new THREE.Vector3(0, 1, 0) : dikeyKadraj ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, -1);
    return { t: x.t ?? 0, poz, bak, yukari, sure: sinir(x.sure ?? 2, 1, 2.5) };
  }).sort((a, b) => a.t - b.t);
  const yukari = new THREE.Vector3(), bak = new THREE.Vector3();
  return (kamera, t) => {
    let i = 0;
    while (i < k.length - 1 && t >= k[i + 1].t) i++;
    const b = k[i], a = k[Math.max(0, i - 1)];
    const s = a === b ? 1 : yumusak(ara(t, b.t, b.t + b.sure));
    kamera.position.lerpVectors(a.poz, b.poz, s);
    kamera.up.copy(yukari.lerpVectors(a.yukari, b.yukari, s).normalize());
    kamera.lookAt(bak.lerpVectors(a.bak, b.bak, s));
  };
}

// 3B noktayı ekran yüzdesine çevirir; yazıları sahnedeki nesnelerin üstüne koymak için.
export function ekranda(ctx, v) {
  const p = v.clone().project(ctx.kamera);
  return { x: (p.x + 1) / 2 * 100, y: (1 - p.y) / 2 * 100, gorunur: p.z < 1 };
}

// Yazı katmanına eleman ekler. Metin her zaman textContent ile (JSON'dan gelir).
export function yazi(ctx, metin, sinif = 'sm-b', stil = {}) {
  const e = document.createElement('div');
  e.className = 'sm-y ' + sinif;
  e.textContent = metin ?? '';
  Object.assign(e.style, stil);
  ctx.kat.appendChild(e);
  return e;
}
export const px = (ctx, n) => `calc(var(--u) * ${n}px)`;

// ---------- motor ----------
function temizle(nesne) {
  nesne.traverse(o => {
    o.geometry?.dispose();
    const m = o.material;
    for (const x of Array.isArray(m) ? m : m ? [m] : []) { x.map?.dispose(); x.dispose(); }
  });
}

// katalog: araclar/sahne/katalog.js'den KATALOG (döngüsel içe aktarmayı önlemek için dışarıdan verilir)
export async function motorKur(kap, { gen = 1920, yuk = 1080, dikey = false, katalog } = {}) {
  cssEkle();
  await fontlariBekle();
  kap.className = 'sm-kap' + (dikey ? ' sm-dikey' : '');
  dikeyKadraj = dikey;
  kap.innerHTML = '';
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  kap.appendChild(renderer.domElement);
  const kat = document.createElement('div');
  kat.className = 'sm-kat';
  kap.appendChild(kat);
  let aktif = null;

  const boyut = (g, y) => {
    gen = g; yuk = y;
    kap.style.width = g + 'px'; kap.style.height = y + 'px';
    kap.style.setProperty('--u', String(Math.min(g, y) / 1080));
    renderer.setSize(g, y, false);
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    if (aktif) { aktif.kamera.aspect = g / y; aktif.kamera.updateProjectionMatrix(); }
  };
  boyut(gen, yuk);

  async function hazirla(s, { bas = s.bas ?? 0, altyazi = [] } = {}) {
    if (aktif) temizle(aktif.sahne3);
    kat.innerHTML = '';
    const mod = katalog[s.tur];
    if (!mod) throw new Error(`Katalogda olmayan sahne türü: ${s.tur} (araclar/sahne/KATALOG.md)`);
    const sahne3 = new THREE.Scene();
    sahne3.background = new THREE.Color(STIL.renk.gece);
    sahne3.fog = new THREE.Fog(STIL.renk.gece, 140, 260);
    const kamera = new THREE.PerspectiveCamera(35, gen / yuk, 0.1, 600);
    const sure = Math.max(0.1, (s.son ?? 4) - (s.bas ?? 0));
    const ctx = { THREE, sahne3, kamera, renderer, kat, STIL, dikey, get gen() { return gen; }, get yuk() { return yuk; } };
    const kare = await mod.kur(ctx, s, sure);
    let kaynak = null;
    if (s.kaynak) {
      kaynak = document.createElement('div');
      kaynak.className = 'sm-kaynak';
      const b = document.createElement('b'); b.textContent = 'Kaynak';
      kaynak.append(b, document.createTextNode(s.kaynak));
      kat.appendChild(kaynak);
    }
    const alt = document.createElement('div');
    alt.className = 'sm-alt';
    kat.appendChild(alt);
    aktif = { sahne3, kamera, kare, sure, kaynak, alt, bas, altyazi };
  }

  function kare(t) {
    if (!aktif) return;
    const a = aktif;
    a.kare(t);
    if (a.kaynak) a.kaynak.style.opacity = String(cikis(ara(t, 0.3, 0.6)) * (1 - ara(t, a.sure - 0.2, a.sure)));
    const g = a.bas + t, c = a.altyazi.find(x => g >= x.bas && g < x.son);
    a.alt.textContent = c ? c.metin : '';
    renderer.render(a.sahne3, a.kamera);
  }

  return { hazirla, kare, boyut, get sure() { return aktif?.sure ?? 0; } };
}
