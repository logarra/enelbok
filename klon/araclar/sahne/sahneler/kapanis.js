// Kapanış: top santra noktasına yuvarlanır, kapanış cümlesi gelir (hafiza/kapanis-cumlesi.md).
import { STIL, ara, cikis, yumusak, dunya, sahaKur, topKur, egri, yazi, px } from '../motor.js';
import * as THREE from 'three';

export const bilgi = {
  ad: 'kapanis',
  ne: 'Son sahne. Top santra noktasına yuvarlanır, "Top sizde." yazısı gelir.',
  gerekli: [],
  secenekli: ['yazi'],
  ornek: { tur: 'kapanis', bas: 0, son: 4, yazi: 'Top sizde.' },
};

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  sahaKur(ctx, { stadyum: true });
  const top = topKur();
  sahne3.add(top);
  const e = egri([[38, 42, 0], [47, 37, 0], [52.5, 34, 0]]);
  const L = e.getLength();
  kamera.position.copy(dunya(42, 50, 5.5));
  kamera.lookAt(dunya(52, 34, 0.6));
  const y = yazi(ctx, s.yazi || 'Top sizde.', 'sm-b', { left: '50%', top: ctx.dikey ? '30%' : '24%', fontSize: px(ctx, ctx.dikey ? 150 : 170), color: STIL.renk.tebesir });

  return t => {
    const u = 1 - (1 - ara(t, 0.1, 2.0)) ** 2;
    const p = e.getPointAt(u), d = e.getTangentAt(Math.max(u, 0.001));
    top.position.set(p.x, 0, p.z);
    top.userData.top.quaternion.setFromAxisAngle(new THREE.Vector3(d.z, 0, -d.x).normalize(), (u * L) / 0.7);
    const k = cikis(ara(t, 1.6, 2.2));
    y.style.opacity = String(k);
    y.style.transform = `translate(-50%,-50%) scale(${0.96 + 0.04 * k})`;
    kamera.position.copy(dunya(42 + 3 * yumusak(ara(t, 0, sure)), 50, 5.5));
    kamera.lookAt(dunya(52, 34, 0.6));
  };
}
