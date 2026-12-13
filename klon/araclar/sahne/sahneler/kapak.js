// Kapak görseli: tek kare. En fazla 3 kelime + tek 3B nesne (hafiza/kapak-kalibi.md).
// render.mjs --kapak bu sahnenin son karesini PNG olarak alır.
import { STIL, dunya, sahaKur, topKur, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'kapak',
  ne: 'Kapak karesi. Solda en fazla 3 kelime, sağda penaltı noktasındaki top ve kale ya da üstten saha.',
  gerekli: ['yazi'],
  secenekli: ['vurgu', 'nesne'],
  ornek: { tur: 'kapak', bas: 0, son: 1, yazi: 'Pres nasıl kurulur?', vurgu: 'Pres', nesne: 'top' },
};

export function kur(ctx, s) {
  const { sahne3, kamera } = ctx;
  sahaKur(ctx, { stadyum: true });
  if (s.nesne !== 'kale' && s.nesne !== 'ust') {
    const top = topKur();
    top.position.copy(dunya(94, 34));
    sahne3.add(top);
  }
  if (s.nesne === 'ust') { kamera.position.copy(dunya(52.5, 34, 120)); kamera.up.set(0, 0, -1); kamera.lookAt(dunya(52.5, 34, 0)); }
  else { kamera.position.copy(dunya(83, 37, 2.6)); kamera.lookAt(dunya(96, 31, 1.4)); } // top ve kale sağ yarıda, yazı solda
  const kutu = yazi(ctx, '', 'sm-b', {
    left: '5%', top: '50%', width: '52%', whiteSpace: 'normal', transform: 'translateY(-50%)',
    fontSize: px(ctx, 230), color: STIL.renk.tebesir, textShadow: `0 ${px(ctx, 8)} 0 ${STIL.renk.gece}`,
  });
  const metin = String(s.yazi), i = s.vurgu ? metin.indexOf(s.vurgu) : -1;
  const parca = (m, r) => { const e = document.createElement('span'); e.textContent = m; if (r) e.style.color = r; kutu.appendChild(e); };
  if (i >= 0) { parca(metin.slice(0, i)); parca(s.vurgu, STIL.renk.projektor); parca(metin.slice(i + s.vurgu.length)); } else parca(metin);
  return () => {};
}
