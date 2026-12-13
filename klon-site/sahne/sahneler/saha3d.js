// 3B saha: oyuncu piyonları, koşular, top yolu, oklar, ofsayt çizgisi, alan vurgusu, kamera.
// Koordinatlar metre: x 0–105 (A takımı soldan sağa hücum eder), y 0–68. hafiza/saha-yonu.md
import * as THREE from 'three';
import { STIL, ara, cikis, yumusak, sinir, dunya, sahaKur, piyonKur, topKur, egri, okKur, kameraYolu, ekranda, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'saha3d',
  ne: '3B saha. Oyuncular, koşular, top yolu, oklar, ofsayt çizgisi, alan vurgusu, etiketler ve en fazla iki kamera anahtarı.',
  gerekli: [],
  secenekli: ['oyuncular', 'hareketler', 'top', 'oklar', 'vurgular', 'etiketler', 'kamera', 'stadyum', 'bicim'],
  ornek: {
    tur: 'saha3d', bas: 0, son: 6,
    oyuncular: [
      { takim: 'A', no: 9, x: 70, y: 30 }, { takim: 'A', no: 8, x: 58, y: 40 },
      { takim: 'B', no: 4, x: 74, y: 26 }, { takim: 'B', no: 5, x: 76, y: 40 }, { takim: 'B', no: 1, x: 101, y: 34 },
    ],
    hareketler: [{ takim: 'A', no: 9, yol: [[80, 30], [88, 32]], bas: 1.6, son: 3.6 }],
    top: { yol: [[58, 40, 0], [72, 36, 3], [88, 32, 0]], bas: 1.2, son: 3.6 },
    vurgular: [{ tur: 'cizgi', x: 76, bas: 0.8 }],
    etiketler: [{ takim: 'A', no: 9, yazi: 'Topa oynanınca ileride', bas: 0.8, son: 5.5 }],
    kamera: [{ t: 0, tip: 'yayin', hedef: [72, 34], mesafe: 0.55 }, { t: 3.6, tip: 'yayin', hedef: [80, 34], mesafe: 0.45 }],
  },
};

const renkAdi = r => STIL.renk[r] || r || STIL.renk.projektor;

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  sahaKur(ctx, { stadyum: s.stadyum !== false });

  const piyon = new Map();
  for (const o of s.oyuncular || []) {
    const p = piyonKur(ctx, { takim: o.takim, no: o.no, renk: o.renk, bicim: s.bicim });
    p.position.copy(dunya(o.x, o.y));
    sahne3.add(p);
    piyon.set(`${o.takim}:${o.no}`, { p, o });
  }
  const kosu = (s.hareketler || []).map(h => {
    const k = piyon.get(`${h.takim}:${h.no}`);
    return k && { k, e: egri([[k.o.x, k.o.y], ...h.yol]), bas: h.bas ?? 0, son: h.son ?? sure };
  }).filter(Boolean);

  let top = null, topE = null, topBas = 0, topSon = sure, uzunluk = 0;
  if (s.top) {
    top = topKur();
    sahne3.add(top);
    const yol = s.top.yol || [[s.top.x, s.top.y, 0]];
    topE = egri(yol.map(p => [p[0], p[1], p[2] ?? 0]));
    topBas = s.top.bas ?? 0; topSon = s.top.son ?? sure;
    uzunluk = topE.getLength();
  }

  const oklar = (s.oklar || []).map(o => {
    const g = okKur(ctx, o.yol, { renk: renkAdi(o.renk) });
    sahne3.add(g);
    return { g, bas: o.bas ?? 0, son: o.son ?? (o.bas ?? 0) + 1 };
  });

  const vurgu = (s.vurgular || []).map(v => {
    const g = new THREE.Group();
    const renk = renkAdi(v.renk || (v.tur === 'cizgi' ? 'kart' : 'projektor'));
    if (v.tur === 'cizgi') {
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 68), new THREE.MeshBasicMaterial({ color: renk }));
      zemin.rotation.x = -Math.PI / 2; zemin.position.y = 0.05;
      const duvar = new THREE.Mesh(new THREE.PlaneGeometry(68, 7), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      duvar.rotation.y = Math.PI / 2; duvar.position.y = 3.5;
      g.add(zemin, duvar);
      g.position.copy(dunya(v.x, 34));
    } else if (v.tur === 'alan') {
      const w = Math.abs(v.x2 - v.x1), h = Math.abs(v.y2 - v.y1);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.28, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      const kenar = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: renk }));
      kenar.rotation.x = -Math.PI / 2;
      g.add(m, kenar);
      g.position.copy(dunya((v.x1 + v.x2) / 2, (v.y1 + v.y2) / 2, 0.06));
    } else if (v.tur === 'halka') {
      const m = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.7, 48), new THREE.MeshBasicMaterial({ color: renk, transparent: true }));
      m.rotation.x = -Math.PI / 2;
      g.add(m);
      g.position.copy(dunya(v.x, v.y, 0.06));
    }
    sahne3.add(g);
    return { g, v, bas: v.bas ?? 0, son: v.son ?? sure };
  });

  const etiket = (s.etiketler || []).map(e => ({
    e, k: piyon.get(`${e.takim}:${e.no}`),
    d: yazi(ctx, e.yazi, 'sm-b', {
      fontSize: px(ctx, 40), fontWeight: 700, color: STIL.renk.gece, background: STIL.renk.tebesir,
      padding: `${px(ctx, 6)} ${px(ctx, 14)}`,
    }),
  }));

  const kameraAyarla = kameraYolu(s.kamera);

  return t => {
    for (const h of kosu) {
      const p = h.e.getPointAt(yumusak(ara(t, h.bas, h.son)));
      h.k.p.position.set(p.x, 0, p.z);
    }
    if (top) {
      const u = yumusak(ara(t, topBas, topSon));
      const p = topE.getPointAt(u), d = topE.getTangentAt(Math.max(u, 0.001));
      top.position.set(p.x, 0, p.z);
      const { top: k, golge } = top.userData;
      k.position.y = 0.7 + p.y;
      const eks = new THREE.Vector3(d.z, 0, -d.x).normalize();
      if (eks.lengthSq() > 0) k.quaternion.setFromAxisAngle(eks, (u * uzunluk) / 0.7);
      golge.scale.setScalar(1 / (1 + p.y * 0.25));
    }
    for (const o of oklar) o.g.userData.ilerle(ara(t, o.bas, o.son));
    for (const { g, v, bas, son } of vurgu) {
      const k = cikis(ara(t, bas, bas + 0.4)) * (t < son ? 1 : 0);
      g.visible = k > 0;
      if (v.tur === 'cizgi') g.scale.set(1, 1, Math.max(k, 0.001));
      else if (v.tur === 'halka') g.scale.setScalar(Math.max(0.001, k * (1 + 0.08 * Math.sin((t - bas) * 4))));
      else g.scale.setScalar(Math.max(k, 0.001));
    }
    kameraAyarla(kamera, t);
    kamera.updateMatrixWorld();
    for (const { e, k, d } of etiket) {
      const v = sinir(cikis(ara(t, e.bas ?? 0, (e.bas ?? 0) + 0.3)) * (t < (e.son ?? sure) ? 1 : 0));
      const yer = k ? k.p.position.clone().setY(s.bicim === 'disk' ? 0.5 : 6.6) : dunya(e.x ?? 52.5, e.y ?? 34, e.h ?? 1);
      const p = ekranda(ctx, yer);
      d.style.opacity = String(p.gorunur ? v : 0);
      d.style.left = p.x + '%'; d.style.top = p.y + '%';
      d.style.transform = s.bicim === 'disk' ? 'translate(-50%,-160%)' : 'translate(-50%,-100%)';
    }
  };
}
