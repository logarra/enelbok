// Skor tabelası ve maç olayları. Skor her zaman kaynaktan (hafiza/hata-2026-11-skor-yanlis.md).
import * as THREE from 'three';
import { STIL, ara, cikis, rastgele, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'skor',
  ne: 'Skor tabelası. Olaylar sırayla düşer; gol olayları skoru işletir ve toplamı skor alanıyla aynı olmalı.',
  gerekli: ['ev', 'deplasman', 'skor', 'kaynak'],
  secenekli: ['olaylar', 'alt'],
  ornek: {
    tur: 'skor', bas: 0, son: 6, ev: 'Ev sahibi', deplasman: 'Konuk', skor: [2, 1], alt: 'Örnek maç',
    olaylar: [{ dk: "23'", takim: 'ev', yazi: 'Gol', gol: true }, { dk: "61'", takim: 'dep', yazi: 'Gol', gol: true },
              { dk: "90+3'", takim: 'ev', yazi: 'Gol, ofsayt kontrolünden sonra', gol: true }],
    kaynak: 'Örnek veri · gösterim amaçlı',
  },
};

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  kamera.position.set(0, 0, 30);
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,240,200,.9)'); r.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const rnd = rastgele(11), isik = [];
  for (let i = 0; i < 36; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.12 + rnd() * 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
    const b = 2 + rnd() * 6;
    sp.scale.set(b, b, 1);
    isik.push({ sp, x: (rnd() - 0.5) * 70, y: (rnd() - 0.5) * 36, z: -rnd() * 20, h: 0.2 + rnd() * 0.5 });
    sahne3.add(sp);
  }

  const pano = yazi(ctx, '', 'sm-b', {
    left: '50%', top: ctx.dikey ? '30%' : '40%', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
    gap: px(ctx, 40), width: ctx.dikey ? '92%' : '78%', padding: `${px(ctx, 30)} ${px(ctx, 44)}`,
    background: STIL.renk.tribun, borderTop: `${px(ctx, 10)} solid ${STIL.renk.projektor}`,
  });
  const takim = (m, hiza) => { const e = document.createElement('div'); e.textContent = m; Object.assign(e.style, { fontSize: px(ctx, ctx.dikey ? 54 : 78), fontWeight: 700, textAlign: hiza, whiteSpace: 'normal' }); return e; };
  const sayi = document.createElement('div');
  Object.assign(sayi.style, { fontSize: px(ctx, ctx.dikey ? 150 : 200), fontVariantNumeric: 'tabular-nums', color: STIL.renk.tebesir });
  pano.append(takim(s.ev, 'right'), sayi, takim(s.deplasman, 'left'));
  const alt = s.alt ? yazi(ctx, s.alt, 'sm-g', { left: '50%', top: ctx.dikey ? '20%' : '24%', fontSize: px(ctx, 38), color: STIL.renk.duman, transform: 'translate(-50%,-50%)' }) : null;

  const olaylar = (s.olaylar || []).map((o, i, a) => {
    const t0 = 1.0 + i * Math.max(0.6, (sure - 2.0) / Math.max(1, a.length));
    const e = yazi(ctx, '', 'sm-g', {
      top: `calc(${ctx.dikey ? 46 : 60}% + ${px(ctx, 64 * i)})`, fontSize: px(ctx, 40),
      left: o.takim === 'dep' ? '52%' : 'auto', right: o.takim === 'dep' ? 'auto' : '52%',
    });
    const dk = document.createElement('b');
    dk.textContent = o.dk + ' ';
    Object.assign(dk.style, { fontFamily: STIL.font.baslik, color: STIL.renk.projektor, fontSize: px(ctx, 46) });
    e.append(dk, document.createTextNode(o.yazi));
    return { o, e, t0 };
  });
  const golVar = olaylar.some(x => x.o.gol);

  return t => {
    for (const l of isik) l.sp.position.set(l.x + Math.sin(t * l.h + l.y) * 2, l.y + t * l.h * 0.6, l.z);
    const k = cikis(ara(t, 0, 0.5));
    pano.style.opacity = String(k);
    pano.style.transform = `translate(-50%,-50%) scale(${0.94 + 0.06 * k})`;
    if (alt) alt.style.opacity = String(cikis(ara(t, 0.3, 0.8)));
    let ev = 0, dep = 0;
    for (const x of olaylar) {
      const v = cikis(ara(t, x.t0, x.t0 + 0.35));
      x.e.style.opacity = String(v);
      x.e.style.transform = `translateY(${(1 - v) * 30}%)`;
      if (x.o.gol && t >= x.t0) x.o.takim === 'dep' ? dep++ : ev++;
    }
    const [a, b] = golVar ? [ev, dep] : s.skor;
    sayi.textContent = `${a}–${b}`;
  };
}
