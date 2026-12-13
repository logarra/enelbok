// Zaman çizelgesi: tebeşir çizgisi boyunca tarihler; kamera çizgi boyunca kayar.
import * as THREE from 'three';
import { STIL, ara, cikis, yumusak, ekranda, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'zaman',
  ne: 'En fazla 6 duraklı zaman çizelgesi. Her durak bir tarih ve kısa yazı; kamera soldan sağa kayar.',
  gerekli: ['olaylar'],
  secenekli: ['baslik', 'kaynak'],
  ornek: {
    tur: 'zaman', bas: 0, son: 7, baslik: 'Kural nasıl değişti',
    olaylar: [{ tarih: '1863', yazi: 'İlk yazılı kurallar' }, { tarih: '1925', yazi: 'Üç oyuncudan ikiye' },
              { tarih: '1990', yazi: 'Aynı hizada olmak serbest' }, { tarih: '2018', yazi: 'Video yardımcı hakem' }],
    kaynak: 'IFAB Oyun Kuralları · tarihçe',
  },
};

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  const ol = (s.olaylar || []).slice(0, 6), ara_ = 16, n = ol.length;
  sahne3.add(new THREE.HemisphereLight('#e9eef5', '#0b0f14', 1.5));
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), new THREE.MeshLambertMaterial({ color: STIL.renk.cim1 }));
  zemin.rotation.x = -Math.PI / 2;
  sahne3.add(zemin);
  sahne3.fog = new THREE.Fog(STIL.renk.gece, 30, 90);
  const cizgi = new THREE.Mesh(new THREE.BoxGeometry(1, 0.14, 0.7), new THREE.MeshBasicMaterial({ color: STIL.renk.tebesir }));
  cizgi.position.y = 0.06;
  sahne3.add(cizgi);
  const bitis = (n - 1) * ara_;
  const durak = ol.map((o, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.4, 40), new THREE.MeshLambertMaterial({ color: STIL.renk.projektor }));
    m.position.set(i * ara_, 0.15, 0);
    sahne3.add(m);
    const e = yazi(ctx, '', 'sm-b', { textAlign: 'center', transform: 'translate(-50%,-100%)', width: px(ctx, 360), whiteSpace: 'normal' });
    const tr = document.createElement('div');
    tr.textContent = o.tarih;
    Object.assign(tr.style, { fontSize: px(ctx, 96), color: STIL.renk.projektor });
    const y = document.createElement('div');
    y.textContent = o.yazi;
    Object.assign(y.style, { fontFamily: STIL.font.govde, fontWeight: 600, fontSize: px(ctx, 32), lineHeight: 1.25, color: STIL.renk.tebesir });
    e.append(tr, y);
    return { m, e, t0: 0.4 + i * (sure - 1.4) / Math.max(1, n) };
  });
  if (s.baslik) yazi(ctx, s.baslik, 'sm-b', { left: '7%', top: '8%', fontSize: px(ctx, 60), fontWeight: 700 });

  return t => {
    const c = yumusak(ara(t, 0.2, sure - 0.6));
    const x = -6 + (bitis + 6) * c;
    kamera.position.set(x - 4, ctx.dikey ? 20 : 12, ctx.dikey ? 44 : 34);
    kamera.lookAt(x + 3, 2, 0);
    kamera.updateMatrixWorld();
    const uzun = Math.max(0.01, (bitis + 8) * yumusak(ara(t, 0, sure - 0.6)));
    cizgi.scale.x = uzun; cizgi.position.x = -4 + uzun / 2;
    for (const d of durak) {
      const v = cikis(ara(t, d.t0, d.t0 + 0.4));
      d.m.scale.setScalar(Math.max(v, 0.001));
      const p = ekranda(ctx, d.m.position.clone().setY(1.4));
      d.e.style.left = p.x + '%'; d.e.style.top = p.y + '%';
      // Kenara yaklaşan yazı kesilmesin: ekranın iki yanında yumuşakça söner.
      const kenar = Math.min(1, Math.max(0, (p.x - 6) / 10), Math.max(0, (94 - p.x) / 10));
      d.e.style.opacity = String(p.gorunur ? v * kenar : 0);
    }
  };
}
