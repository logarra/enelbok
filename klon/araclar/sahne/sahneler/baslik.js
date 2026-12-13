// Açılış ya da bölüm başlığı: tebeşirle çizilen santra yuvarlağı ve büyük yazı.
import * as THREE from 'three';
import { STIL, ara, cikis, yumusak, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'baslik',
  ne: 'Açılış ya da bölüm başlığı. Santra yuvarlağı tebeşirle çizilir, yazı soldan açılır.',
  gerekli: ['yazi'],
  secenekli: ['alt'],
  ornek: { tur: 'baslik', bas: 0, son: 4, yazi: 'Presin anatomisi', alt: 'Kim, ne zaman, nereye' },
};

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  const cim = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: STIL.renk.cim1 }));
  cim.rotation.x = -Math.PI / 2;
  sahne3.add(cim);
  sahne3.fog = new THREE.Fog(STIL.renk.gece, 20, 70);
  const tebesir = new THREE.MeshBasicMaterial({ color: STIL.renk.tebesir });
  const halkaGeo = new THREE.RingGeometry(9.0, 9.35, 160, 1);
  const halka = new THREE.Mesh(halkaGeo, tebesir);
  halka.rotation.x = -Math.PI / 2; halka.position.y = 0.02;
  const cizgi = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 80), tebesir);
  cizgi.rotation.x = -Math.PI / 2; cizgi.position.y = 0.02;
  const nokta = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), tebesir);
  nokta.rotation.x = -Math.PI / 2; nokta.position.y = 0.03;
  sahne3.add(halka, cizgi, nokta);
  const toplam = halkaGeo.index.count;

  const b = yazi(ctx, s.yazi, 'sm-b', { left: '50%', top: '46%', fontSize: px(ctx, ctx.dikey ? 170 : 210), color: STIL.renk.tebesir });
  const a = s.alt ? yazi(ctx, s.alt, 'sm-g', { left: '50%', top: '62%', fontSize: px(ctx, 46), color: STIL.renk.projektor }) : null;

  return t => {
    const c = yumusak(ara(t, 0, 1.2));
    halkaGeo.setDrawRange(0, Math.floor(toplam * c / 3) * 3);
    cizgi.scale.set(1, yumusak(ara(t, 0.2, 1.0)), 1);
    nokta.visible = t > 1.0;
    const y = 30 - 6 * yumusak(ara(t, 0, sure));
    kamera.position.set(0, y, y * 0.62);
    kamera.lookAt(0, 0, 0);
    const k = cikis(ara(t, 0.35, 0.95));
    b.style.transform = `translate(-50%,-50%) translateY(${(1 - k) * 20}%)`;
    b.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
    if (a) {
      const k2 = cikis(ara(t, 0.8, 1.3));
      a.style.opacity = String(k2);
      a.style.transform = `translate(-50%,-50%) translateY(${(1 - k2) * 30}%)`;
    }
  };
}
