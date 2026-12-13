#!/usr/bin/env node
// Canlı önizleme: sahneleri tarayıcıda zaman çubuğuyla oynatır. Render almadan bakmak için.
//   node araclar/onizle.mjs videolar/2026-12-presin-anatomisi
//   node araclar/onizle.mjs --ornekler
// Ctrl+C ile kapanır.
import { sunucuAc } from './sunucu.mjs';

const hedef = process.argv[2];
if (!hedef) { console.log('Kullanım: node araclar/onizle.mjs videolar/<video> | --ornekler'); process.exit(1); }
const { adres } = await sunucuAc(Number(process.env.PORT || 0));
const q = hedef === '--ornekler' ? 'ornekler' : 'video=' + encodeURIComponent(hedef.replace(/\/$/, ''));
console.log(`Önizleme: ${adres}/araclar/sahne/sayfa.html?${q}`);
console.log('Kapatmak için Ctrl+C.');
