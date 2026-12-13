// Sayı karşılaştırması: sıfırdan başlayan 3B çubuklar. hafiza/istatistik-grafikleri.md
import * as THREE from 'three';
import { STIL, ara, cikis, yumusak, ekranda, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'istatistik',
  ne: 'En fazla 6 öğelik çubuk karşılaştırması. Çubuklar sıfırdan büyür, değerler sayarak artar, bir öğe vurgulanabilir.',
  gerekli: ['ogeler', 'kaynak'],
  secenekli: ['baslik', 'birim'],
  ornek: {
    tur: 'istatistik', bas: 0, son: 5, baslik: 'Maç başına ofsayt (örnek veri)', birim: '',
    ogeler: [{ ad: '2019-20', deger: 4.1 }, { ad: '2021-22', deger: 3.6 }, { ad: '2023-24', deger: 3.2, vurgu: true }],
    kaynak: 'Örnek veri · gösterim amaçlı',
  },
};

const ondalik = v => (String(v).split('.')[1] || '').length;
const bicim = (v, d) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  const ogeler = (s.ogeler || []).slice(0, 6);
  const enCok = Math.max(...ogeler.map(o => o.deger), 1e-9);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: '#121921' }));
  sahne3.fog = new THREE.Fog(STIL.renk.gece, 50, 120);
  zemin.rotation.x = -Math.PI / 2;
  sahne3.add(zemin, new THREE.HemisphereLight('#e9eef5', '#0b0f14', 1.5));
  const g = new THREE.DirectionalLight('#fff6e0', 1.6);
  g.position.set(-10, 30, 20);
  sahne3.add(g);
  const ara_ = 6.2, bas0 = -((ogeler.length - 1) * ara_) / 2, H = 11;
  const cubuk = ogeler.map((o, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 4), new THREE.MeshLambertMaterial({ color: o.vurgu ? STIL.renk.projektor : STIL.renk.tebesir }));
    m.position.x = bas0 + i * ara_;
    sahne3.add(m);
    const d = ondalik(o.deger);
    return {
      o, m, d, h: (o.deger / enCok) * H,
      ad: yazi(ctx, o.ad, 'sm-g', { fontSize: px(ctx, 34), color: STIL.renk.duman, transform: 'translate(-50%,0)' }),
      deger: yazi(ctx, '', 'sm-b', { fontSize: px(ctx, 76), color: o.vurgu ? STIL.renk.projektor : STIL.renk.tebesir, transform: 'translate(-50%,-110%)' }),
      t0: 0.3 + i * 0.18,
    };
  });
  if (s.baslik) yazi(ctx, s.baslik, 'sm-b', { left: '7%', top: '8%', fontSize: px(ctx, 64), fontWeight: 700, color: STIL.renk.tebesir });

  return t => {
    const z = (ctx.dikey ? 56 : 42) - 4 * yumusak(ara(t, 0, sure));
    kamera.position.set(0, 10, z);
    kamera.lookAt(0, 5, 0);
    kamera.updateMatrixWorld();
    for (const c of cubuk) {
      const k = yumusak(ara(t, c.t0, c.t0 + 1.1));
      const h = Math.max(0.001, c.h * k);
      c.m.scale.y = h; c.m.position.y = h / 2;
      const ust = ekranda(ctx, c.m.position.clone().setY(h + 0.3));
      const alt = ekranda(ctx, c.m.position.clone().setY(0).add(new THREE.Vector3(0, 0, 2.6)));
      c.deger.textContent = bicim(c.o.deger * k, c.d) + (s.birim ? ' ' + s.birim : '');
      c.deger.style.left = ust.x + '%'; c.deger.style.top = ust.y + '%';
      c.deger.style.opacity = String(cikis(ara(t, c.t0, c.t0 + 0.3)));
      c.ad.style.left = alt.x + '%'; c.ad.style.top = alt.y + '%';
    }
  };
}
