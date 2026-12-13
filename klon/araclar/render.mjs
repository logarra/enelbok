#!/usr/bin/env node
// sahneler.json'dan video üretir. Her kare kodla çizilir: sahne motoru (three.js) başsız bir
// tarayıcıda çalışır, kareler sırayla alınıp ffmpeg'e verilir. Görsel üretim aracı, kredi, internet yok.
//
//   node araclar/render.mjs videolar/<video> --onizleme      480p, 15 kare/sn (ONAY 3 için)
//   node araclar/render.mjs videolar/<video>                 1080p, 30 kare/sn
//   node araclar/render.mjs videolar/<video> --dikey         9:16 kısa video
//   node araclar/render.mjs videolar/<video> --sahne s04     sadece bir sahne
//   node araclar/render.mjs videolar/<video> --kare s04@2.5  tek kare PNG
//   node araclar/render.mjs videolar/<video> --kapak         kapak sahnesinin PNG'si
//   node araclar/render.mjs --ornekler                       katalogdaki her sahnenin örnek karesi (PNG)
//
// Okur:  videolar/<video>/sahneler.json, medya/<video>/kesik.wav, medya/<video>/yazi.srt
// Yazar: medya/<video>/render/onizleme.mp4 | son.mp4 | kapak.png | kare-*.png
//
// Ayarlar hafızadan: hafiza/render-ayarlari.md, hafiza/ses-seviyesi.md
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sunucuAc, KOK } from './sunucu.mjs';

const HEDEF_LUFS = -14;
const arg = process.argv.slice(2);
const bayrak = b => arg.includes(b);
const deger = b => { const i = arg.indexOf(b); return i >= 0 ? arg[i + 1] : null; };
const videoArg = arg.find(a => !a.startsWith('--') && arg[arg.indexOf(a) - 1] !== '--sahne' && arg[arg.indexOf(a) - 1] !== '--kare');

function dur(mesaj, kod = 1) { console.error(mesaj); process.exit(kod); }
if (!videoArg && !bayrak('--ornekler')) dur('Kullanım: node araclar/render.mjs videolar/<video> [--onizleme] [--dikey] [--sahne id] [--kare id@sn] [--kapak] | --ornekler');
if (spawnSync('ffmpeg', ['-version']).status !== 0) dur('ffmpeg bulunamadı (tasima/yeni-cihaz.sh).');

let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { dur('playwright kurulu değil: cd araclar && npm install && npx playwright install chromium'); }

const onizleme = bayrak('--onizleme'), dikey = bayrak('--dikey');
const [gen, yuk] = dikey ? (onizleme ? [480, 854] : [1080, 1920]) : (onizleme ? [854, 480] : [1920, 1080]);
const fps = onizleme ? 15 : 30;
const kalite = onizleme ? ['-preset', 'veryfast', '-crf', '28'] : ['-preset', 'slow', '-crf', '18'];

function srtOku(metin) {
  const z = s => { const [h, m, r] = s.trim().split(':'); return +h * 3600 + +m * 60 + parseFloat(r.replace(',', '.')); };
  return metin.trim().split(/\r?\n\r?\n/).map(b => {
    const s = b.split(/\r?\n/), [a, c] = (s[1] || '').split('-->');
    return a && c ? { bas: z(a), son: z(c), metin: s.slice(2).join(' ') } : null;
  }).filter(Boolean);
}

async function sayfaAc(tarayici, adres) {
  const sayfa = await tarayici.newPage({ viewport: { width: gen, height: yuk }, deviceScaleFactor: 1 });
  const hatalar = [];
  sayfa.on('pageerror', h => hatalar.push(h.message));
  await sayfa.goto(`${adres}/araclar/sahne/sayfa.html`);
  await sayfa.waitForFunction(() => window.HAZIR === true, null, { timeout: 30000 }).catch(() => dur('Sahne sayfası açılmadı: ' + hatalar.join(' | ')));
  try { await sayfa.evaluate(o => window.SAHNE.baslat(o), { gen, yuk, dikey }); }
  catch (h) { dur(h.message.includes('Yazı tipi') ? 'Render durduruldu: ' + h.message + '\nÖnce: cd araclar && npm install' : h.message, 2); }
  return { sayfa, hatalar };
}

async function sahneyiVideoyaCevir({ sayfa }, s, altyazi, cikis) {
  await sayfa.evaluate(([s, o]) => window.SAHNE.hazirla(s, o), [s, { bas: s.bas ?? 0, altyazi }]);
  const sure = (s.son ?? 4) - (s.bas ?? 0), n = Math.max(1, Math.round(sure * fps));
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg',
    '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', String(fps), ...kalite, cikis], { stdio: ['pipe', 'inherit', 'inherit'] });
  const bitti = new Promise((ok, red) => ff.on('close', k => (k === 0 ? ok() : red(new Error('ffmpeg: ' + k)))));
  for (let i = 0; i < n; i++) {
    await sayfa.evaluate(t => window.SAHNE.kare(t), i / fps);
    const kare = await sayfa.screenshot({ type: 'jpeg', quality: onizleme ? 82 : 95 });
    if (!ff.stdin.write(kare)) await new Promise(ok => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  await bitti;
  return n;
}

async function tekKare({ sayfa }, s, t, cikis) {
  await sayfa.evaluate(([s, o]) => window.SAHNE.hazirla(s, o), [s, { bas: s.bas ?? 0 }]);
  await sayfa.evaluate(t => window.SAHNE.kare(t), t);
  await sayfa.screenshot({ path: cikis, type: 'png' });
}

const { sunucu, adres } = await sunucuAc();
const tarayici = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const basla = Date.now();
try {
  if (bayrak('--ornekler')) {
    const klasor = path.join(KOK, 'medya', '_ornekler');
    await mkdir(klasor, { recursive: true });
    const p = await sayfaAc(tarayici, adres);
    for (const s of await p.sayfa.evaluate(() => window.SAHNE.ornekler())) {
      const sure = (s.son ?? 4) - (s.bas ?? 0), cikis = path.join(klasor, `${s.tur}.png`);
      await tekKare(p, s, s.tur === 'kapak' ? sure : sure * 0.72, cikis);
      console.log(`${s.tur} → ${path.relative(KOK, cikis)}`);
    }
    if (p.hatalar.length) dur('Sayfa hataları: ' + p.hatalar.join(' | '));
  } else {
    const video = path.resolve(videoArg), ad = path.basename(video);
    const sahneYolu = path.join(video, 'sahneler.json');
    if (!existsSync(sahneYolu)) dur(`Sahne listesi yok: ${sahneYolu}. Önce uzun-video tarifinin 5. adımı.`);
    const veri = JSON.parse(await readFile(sahneYolu, 'utf8'));
    const kontrol = spawnSync(process.execPath, [path.join(KOK, 'araclar', 'sahne_kontrol.mjs'), video], { encoding: 'utf8' });
    process.stdout.write(kontrol.stdout);
    if (kontrol.status !== 0) dur('Sahne kontrolü hata verdi; render başlamadı.\n' + kontrol.stderr);
    const medya = path.join(KOK, 'medya', ad), cikisKlasoru = path.join(medya, 'render');
    await mkdir(cikisKlasoru, { recursive: true });
    const srt = path.join(medya, 'yazi.srt');
    const altyazi = existsSync(srt) ? srtOku(await readFile(srt, 'utf8')) : [];
    const p = await sayfaAc(tarayici, adres);

    if (bayrak('--kapak') || deger('--kare')) {
      const [id, t] = bayrak('--kapak') ? [null, null] : deger('--kare').split('@');
      const s = bayrak('--kapak') ? veri.sahneler.find(x => x.tur === 'kapak') : veri.sahneler.find(x => x.id === id);
      if (!s) dur(bayrak('--kapak') ? 'sahneler.json içinde "kapak" türünde sahne yok.' : `Sahne yok: ${id}`);
      const cikis = path.join(cikisKlasoru, bayrak('--kapak') ? 'kapak.png' : `kare-${id}-${t}.png`);
      await tekKare(p, s, bayrak('--kapak') ? (s.son ?? 1) - (s.bas ?? 0) : parseFloat(t), cikis);
      console.log('→ ' + path.relative(KOK, cikis));
    } else {
      const secili = veri.sahneler.filter(s => s.tur !== 'kapak' && (!deger('--sahne') || s.id === deger('--sahne')));
      const gecici = await mkdtemp(path.join(os.tmpdir(), 'santra-'));
      const parcalar = [];
      let kare = 0;
      for (const [i, s] of secili.entries()) {
        const cikis = path.join(gecici, `p${String(i).padStart(4, '0')}.mp4`);
        kare += await sahneyiVideoyaCevir(p, s, altyazi, cikis);
        parcalar.push(cikis);
        process.stdout.write(`\r${i + 1}/${secili.length} sahne, ${kare} kare`);
      }
      process.stdout.write('\n');
      if (p.hatalar.length) dur('Sayfa hataları: ' + p.hatalar.join(' | '));
      const liste = path.join(gecici, 'liste.txt');
      await writeFile(liste, parcalar.map(x => `file '${x}'\n`).join(''));
      const goruntu = path.join(gecici, 'goruntu.mp4');
      const ff = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]); if (r.status !== 0) dur('ffmpeg: ' + r.stderr); };
      ff(['-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', goruntu]);
      const cikis = path.join(cikisKlasoru, deger('--sahne') ? `sahne-${deger('--sahne')}.mp4` : onizleme ? 'onizleme.mp4' : 'son.mp4');
      const ses = path.join(medya, veri.ses || 'kesik.wav');
      if (existsSync(ses) && !deger('--sahne')) {
        ff(['-i', goruntu, '-i', ses, '-af', `loudnorm=I=${HEDEF_LUFS}:TP=-1.5:LRA=11`, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', cikis]);
      } else {
        if (!deger('--sahne')) console.log(`Uyarı: ses yok (${path.relative(KOK, ses)}); sessiz video üretildi.`);
        ff(['-i', goruntu, '-c', 'copy', cikis]);
      }
      await rm(gecici, { recursive: true, force: true });
      console.log(`${secili.length} sahne, ${kare} kare, ${((Date.now() - basla) / 1000).toFixed(0)} sn → ${path.relative(KOK, cikis)}`);
      if (onizleme) console.log('Sıradaki: kullanıcıya izlet (ONAY 3). Onay gelmeden son render alma.');
    }
  }
} finally {
  await tarayici.close();
  sunucu.close();
}
