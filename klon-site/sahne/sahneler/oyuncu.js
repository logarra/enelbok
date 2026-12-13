// Oyuncu kartı: arkadan görülen 3B forma (isim + numara) ve istatistik satırları.
// Yüz, fotoğraf, kulüp logosu yok (hafiza/oyuncu-gosterimi.md).
import * as THREE from 'three';
import { STIL, ara, cikis, yumusak, yazi, px } from '../motor.js';

export const bilgi = {
  ad: 'oyuncu',
  ne: 'Forma sırtında isim ve numara, yanında en fazla 4 istatistik satırı. Renk kulübün ana rengi olabilir, logo asla.',
  gerekli: ['ad', 'no'],
  secenekli: ['mevki', 'renk', 'istatistikler', 'kaynak'],
  ornek: {
    tur: 'oyuncu', bas: 0, son: 6, ad: 'Örnek', no: 10, mevki: 'Ofansif orta saha', renk: 'A',
    istatistikler: [{ ad: 'Maç', deger: '34' }, { ad: 'Gol', deger: '12' }, { ad: 'Asist', deger: '9' }],
    kaynak: 'Örnek veri · gösterim amaçlı',
  },
};

function formaSekli() {
  const s = new THREE.Shape();
  const p = [[-3, -4], [3, -4], [3, 1.4], [4.7, 0.4], [5.9, 2.5], [3.3, 4.0], [1.25, 4.3], [0, 3.7], [-1.25, 4.3], [-3.3, 4.0], [-5.9, 2.5], [-4.7, 0.4], [-3, 1.4]];
  s.moveTo(...p[0]);
  p.slice(1).forEach(q => s.lineTo(...q));
  return s;
}

export function kur(ctx, s, sure) {
  const { sahne3, kamera } = ctx;
  const renk = STIL.renk[s.renk] || s.renk || STIL.renk.A;
  const acik = new THREE.Color(renk).getHSL({}).l > 0.55;
  const forma = new THREE.Group();
  const govde = new THREE.Mesh(
    new THREE.ExtrudeGeometry(formaSekli(), { depth: 0.6, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }),
    new THREE.MeshLambertMaterial({ color: renk }));
  govde.position.z = -0.3;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 600;
  const g = c.getContext('2d');
  g.fillStyle = acik ? STIL.renk.gece : STIL.renk.tebesir;
  g.textAlign = 'center';
  g.font = `700 70px ${STIL.font.baslik}`;
  g.fillText(String(s.ad).toLocaleUpperCase('tr'), 256, 110);
  g.font = `800 400px ${STIL.font.baslik}`;
  g.fillText(String(s.no), 256, 470);
  const d = new THREE.CanvasTexture(c);
  d.colorSpace = THREE.SRGBColorSpace;
  const baski = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.1), new THREE.MeshBasicMaterial({ map: d, transparent: true }));
  baski.position.set(0, 0.5, 0.45);
  forma.add(govde, baski);
  sahne3.add(forma, new THREE.HemisphereLight('#eef3f8', '#0b0f14', 1.4));
  const isik = new THREE.DirectionalLight('#fff6e0', 1.8);
  isik.position.set(-8, 10, 14);
  sahne3.add(isik);
  const yer = ctx.dikey ? [0, 4.2] : [-6, 0];
  forma.position.set(yer[0], yer[1], 0);
  kamera.position.set(0, 0, ctx.dikey ? 34 : 24);
  kamera.lookAt(0, 0, 0);

  const sag = ctx.dikey ? { left: '10%', top: '58%' } : { left: '52%', top: '22%' };
  const bas = yazi(ctx, s.ad, 'sm-b', { ...sag, fontSize: px(ctx, 104), color: STIL.renk.tebesir });
  const mevki = s.mevki ? yazi(ctx, s.mevki, 'sm-g', { left: sag.left, top: `calc(${sag.top} + ${px(ctx, 110)})`, fontSize: px(ctx, 38), color: STIL.renk.projektor }) : null;
  const satir = (s.istatistikler || []).slice(0, 4).map((x, i) => {
    const e = yazi(ctx, '', 'sm-g', { left: sag.left, top: `calc(${sag.top} + ${px(ctx, 190 + i * 96)})`, display: 'flex', alignItems: 'baseline', gap: px(ctx, 22), fontSize: px(ctx, 36), color: STIL.renk.duman });
    const v = document.createElement('b');
    v.textContent = x.deger;
    Object.assign(v.style, { fontFamily: STIL.font.baslik, fontWeight: 800, fontSize: px(ctx, 86), color: STIL.renk.tebesir, minWidth: px(ctx, 150) });
    e.append(v, document.createTextNode(x.ad));
    return { e, t0: 0.9 + i * 0.25 };
  });

  return t => {
    const k = yumusak(ara(t, 0, 0.9));
    forma.scale.setScalar(0.85 + 0.15 * k);
    forma.rotation.y = -0.9 * (1 - k) + 0.12 * Math.sin(t * 0.7);
    forma.rotation.x = 0.04 * Math.sin(t * 0.5);
    const b = cikis(ara(t, 0.3, 0.8));
    bas.style.opacity = String(b);
    bas.style.transform = `translateX(${(1 - b) * 6}%)`;
    if (mevki) mevki.style.opacity = String(cikis(ara(t, 0.6, 1.0)));
    for (const r of satir) {
      const v = cikis(ara(t, r.t0, r.t0 + 0.35));
      r.e.style.opacity = String(v);
      r.e.style.transform = `translateY(${(1 - v) * 20}%)`;
    }
  };
}
