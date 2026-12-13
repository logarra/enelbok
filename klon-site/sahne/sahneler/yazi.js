// Tek cümlelik yazı kartı; altına tebeşir çizgisi çekilir. Ekranda en fazla 7 kelime (hafiza/ekran-yazisi.md).
import { STIL, ara, cikis, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'yazi',
  ne: 'Tek cümlelik yazı kartı. İsterse bir kelime projektör sarısıyla vurgulanır.',
  gerekli: ['yazi'],
  secenekli: ['vurgu'],
  ornek: { tur: 'yazi', bas: 0, son: 3, yazi: 'Elleriniz hiçbir zaman ofsayt değildir', vurgu: 'Elleriniz' },
};

export function kur(ctx, s) {
  const { kamera } = ctx;
  kamera.position.set(0, 0, 10);
  const kutu = yazi(ctx, '', 'sm-b', {
    left: ctx.dikey ? '8%' : '9%', top: '50%', width: ctx.dikey ? '84%' : '78%', whiteSpace: 'normal',
    fontSize: px(ctx, ctx.dikey ? 120 : 128), color: STIL.renk.tebesir,
  });
  const metin = String(s.yazi ?? '');
  const i = s.vurgu ? metin.indexOf(s.vurgu) : -1;
  const parca = (m, renk) => { const e = document.createElement('span'); e.textContent = m; if (renk) e.style.color = renk; kutu.appendChild(e); };
  if (i >= 0) { parca(metin.slice(0, i)); parca(s.vurgu, STIL.renk.projektor); parca(metin.slice(i + s.vurgu.length)); } else parca(metin);
  const cizgi = document.createElement('div');
  Object.assign(cizgi.style, { height: px(ctx, 10), background: STIL.renk.tebesir, marginTop: px(ctx, 28), transformOrigin: 'left' });
  kutu.appendChild(cizgi);

  return t => {
    const k = cikis(ara(t, 0, 0.45));
    kutu.style.opacity = String(k);
    kutu.style.transform = `translateY(-50%) translateX(${(1 - k) * -3}%)`;
    cizgi.style.transform = `scaleX(${cikis(ara(t, 0.25, 0.9))})`;
  };
}
