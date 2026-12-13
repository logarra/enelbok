#!/usr/bin/env node
// sahneler.json'ı render'dan önce kontrol eder. Render bu kontrolü kendisi de çalıştırır.
//
//   node araclar/sahne_kontrol.mjs videolar/<video>
//   node araclar/sahne_kontrol.mjs --katalog      katalog ile KATALOG.md aynı mı
//
// Hata → çıkış 1, render başlamaz. Uyarı → çıkış 0, ama kullanıcıya söylenir.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KATALOG } from './sahne/katalog.js';
import { dizilis } from './sahne/sahneler/taktik.js';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const hata = [], uyari = [];

if (process.argv[2] === '--katalog') {
  const md = await readFile(path.join(BURASI, 'sahne', 'KATALOG.md'), 'utf8');
  for (const ad of Object.keys(KATALOG)) if (!md.includes('`' + ad + '`')) hata.push(`KATALOG.md'de yok: ${ad}`);
  for (const m of md.matchAll(/^## `([a-z0-9]+)`/gm)) if (!KATALOG[m[1]]) hata.push(`KATALOG.md'de var, kodu yok: ${m[1]}`);
  bitir();
}

const video = process.argv[2];
if (!video) { console.error('Kullanım: node araclar/sahne_kontrol.mjs videolar/<video>'); process.exit(1); }
const veri = JSON.parse(await readFile(path.join(video, 'sahneler.json'), 'utf8'));
const kisa = veri.format === 'kisa';
const sahneler = veri.sahneler || [];
const SABIT = new Set(['yazi', 'baslik']);  // hareketsiz sayılan türler (hafiza/tempo.md)
const kelime = m => String(m || '').trim().split(/\s+/).filter(Boolean).length;

let onceki = null;
const idler = new Set();
for (const s of sahneler) {
  const ad = s.id || '?';
  if (idler.has(ad)) hata.push(`${ad}: aynı id iki kez`);
  idler.add(ad);
  const mod = KATALOG[s.tur];
  if (!mod) { hata.push(`${ad}: katalogda olmayan tür "${s.tur}". Yeni sahne gerekiyorsa dur, sor (hafiza/sahne-yoksa-dur.md)`); continue; }
  for (const g of mod.bilgi.gerekli) if (s[g] === undefined || s[g] === '') hata.push(`${ad}: "${s.tur}" için "${g}" gerekli`);
  const sure = (s.son ?? 0) - (s.bas ?? 0);
  if (s.tur !== 'kapak') {
    if (!(sure > 0)) hata.push(`${ad}: bitiş başlangıçtan sonra olmalı`);
    if (onceki && Math.abs(onceki.son - s.bas) > 0.05) uyari.push(`${ad}: önceki sahneyle arada ${(s.bas - onceki.son).toFixed(2)} sn ${s.bas > onceki.son ? 'boşluk' : 'çakışma'}`);
    onceki = s;
  }
  if (s.kaynak && sure < 2.5 && s.tur !== 'kapak') hata.push(`${ad}: kaynak kartı ${sure.toFixed(1)} sn; en az 2,5 sn (hafiza/kaynak-ekranda.md)`);
  const sinir = kisa ? 1.5 : 4;
  if (SABIT.has(s.tur) && sure > sinir) uyari.push(`${ad}: ${sure.toFixed(1)} sn hareketsiz yazı; sınır ${sinir} sn (hafiza/tempo.md)`);
  if (s.tur === 'yazi' && kelime(s.yazi) > 7) hata.push(`${ad}: ekranda ${kelime(s.yazi)} kelime; en fazla 7 (hafiza/ekran-yazisi.md)`);
  if (s.tur === 'kapak' && kelime(s.yazi) > 3) hata.push(`${ad}: kapakta ${kelime(s.yazi)} kelime; en fazla 3 (hafiza/kapak-kalibi.md)`);
  if (s.vurgu && !String(s.yazi || '').includes(s.vurgu)) hata.push(`${ad}: vurgu "${s.vurgu}" yazının içinde geçmiyor`);
  if (s.tur === 'istatistik' && (s.ogeler || []).length > 6) hata.push(`${ad}: ${s.ogeler.length} çubuk; en fazla 6 (hafiza/istatistik-grafikleri.md)`);
  if (Array.isArray(s.kamera) && s.kamera.length > 2) uyari.push(`${ad}: ${s.kamera.length} kamera anahtarı; sahne başına bir hareket (hafiza/kamera-kurallari.md)`);

  // Saha yönü: A soldan sağa hücum eder, kalecisi solda (hafiza/saha-yonu.md)
  let oyuncular = s.oyuncular || [];
  if (s.tur === 'taktik') { try { oyuncular = [...dizilis(s.A, 'A'), ...(s.B ? dizilis(s.B, 'B') : []), ...oyuncular]; } catch (h) { hata.push(`${ad}: ${h.message}`); } }
  for (const o of oyuncular) {
    if (o.x < 0 || o.x > 105 || o.y < 0 || o.y > 68) hata.push(`${ad}: ${o.takim}${o.no} saha dışında (${o.x}, ${o.y})`);
    if (o.no === 1 && o.takim === 'A' && o.x > 52.5) hata.push(`${ad}: A kalecisi sağda. A her zaman soldan sağa hücum eder (hafiza/saha-yonu.md)`);
    if (o.no === 1 && o.takim === 'B' && o.x < 52.5) hata.push(`${ad}: B kalecisi solda (hafiza/saha-yonu.md)`);
  }

  // Skor: gol olaylarının toplamı skorla aynı olmalı (hafiza/hata-2026-11-skor-yanlis.md)
  if (s.tur === 'skor' && Array.isArray(s.skor) && (s.olaylar || []).some(o => o.gol)) {
    const ev = s.olaylar.filter(o => o.gol && o.takim !== 'dep').length, dep = s.olaylar.filter(o => o.gol && o.takim === 'dep').length;
    if (ev !== s.skor[0] || dep !== s.skor[1]) hata.push(`${ad}: olaylardaki goller ${ev}–${dep}, skor alanı ${s.skor.join('–')}`);
  }
}
const ilk = sahneler.find(s => s.tur !== 'kapak'), son = [...sahneler].reverse().find(s => s.tur !== 'kapak');
if (ilk && ilk.bas !== 0) uyari.push('İlk sahne 0. saniyede başlamıyor');
if (son && son.tur !== 'kapanis') uyari.push('Son sahne "kapanis" değil (hafiza/kapanis-cumlesi.md)');
bitir();

function bitir() {
  for (const u of uyari) console.log('Uyarı:', u);
  for (const h of hata) console.log('Hata:', h);
  console.log(hata.length ? `${hata.length} hata.` : `Sahne kontrolü tamam${uyari.length ? ` (${uyari.length} uyarı)` : ''}.`);
  process.exit(hata.length ? 1 : 0);
}
