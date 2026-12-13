// Dizilişten oyuncu yerleşimi üretip saha3d'yi üstten kamerayla çalıştırır.
import { kur as sahaKur3d } from './saha3d.js';

export const bilgi = {
  ad: 'taktik',
  ne: 'Taktik tahtası: "4-3-3" gibi dizilişlerden oyuncuları yerleştirir; oklar ve vurgular saha3d ile aynı.',
  gerekli: ['A'],
  secenekli: ['B', 'blokA', 'blokB', 'oklar', 'vurgular', 'hareketler', 'etiketler', 'kamera'],
  ornek: {
    tur: 'taktik', bas: 0, son: 5, A: '4-3-3', B: '4-4-2', blokB: -6,
    oklar: [{ yol: [[46, 34], [56, 22], [70, 16]], bas: 1, son: 2.4, renk: 'projektor' },
            { yol: [[46, 52], [60, 52]], bas: 2.2, son: 3.4, renk: 'projektor' }],
    vurgular: [{ tur: 'alan', x1: 52.5, y1: 6, x2: 70, y2: 26, bas: 2.8 }],
  },
};

// "4-3-3" → 11 oyuncu. A soldan sağa hücum eder; B aynanın tersi. blok: metre cinsinden öne/arkaya kaydırma.
export function dizilis(metin, takim, blok = 0) {
  const satir = String(metin).split('-').map(Number);
  if (satir.some(isNaN) || satir.reduce((a, b) => a + b, 0) !== 10) throw new Error(`Diziliş 10 saha oyuncusu toplamalı: ${metin}`);
  const yer = [[5, 34]];
  satir.forEach((k, i) => {
    const x = 16 + (satir.length > 1 ? i * 30 / (satir.length - 1) : 15) + blok;
    const ara = k > 1 ? Math.min(14, 56 / (k - 1)) : 0;
    for (let j = 0; j < k; j++) yer.push([x, 34 + (j - (k - 1) / 2) * ara]);
  });
  return yer.map(([x, y], i) => ({ takim, no: i + 1, x: takim === 'A' ? x : 105 - x, y: takim === 'A' ? y : 68 - y }));
}

export function kur(ctx, s, sure) {
  const oyuncular = [...dizilis(s.A, 'A', s.blokA ?? 0), ...(s.B ? dizilis(s.B, 'B', s.blokB ?? 0) : []), ...(s.oyuncular || [])];
  return sahaKur3d(ctx, { ...s, oyuncular, bicim: s.bicim || 'disk', stadyum: s.stadyum ?? false, kamera: s.kamera || [{ t: 0, tip: 'ust' }] }, sure);
}
