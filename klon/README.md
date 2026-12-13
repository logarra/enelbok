# klon

Santra kanalının çalışma biçiminin kopyası. Bir ses kaydını videoya çeviren sistemin bütün aklı burada: kurallar, hafıza, iş tarifleri, sahneleri kodla çizen motor, video metinleri.

Santra futbolla ilgili her şeyi anlatır. Konuyu her videoda ses kaydı belirler; sistem kaydı dinleyip konuyu anlar ve sahneleri ona göre kurar. Değişmeyen tek şey stil: gece maçı ışığında, kodla çizilmiş bir saha, aynı renkler, aynı yazı tipleri.

Bu klasör hiçbir yapay zekâya ait değil. Eskiden adı `claude/` idi; adı araca aitti, içi bana. Şimdi adı `klon/`.

## Bu repo ne değil

- Model değil. Model en üstte takılıp çıkarılan parça.
- Görsel üretici değil. Videodaki her kare three.js koduyla çizilir; görsel üretilmez, satın alınmaz, indirilmez.
- Medya deposu değil. Ses ve videolar Google Drive'da, buraya girmez.
- Herkese açık değil. Özel repo; içindeki hafıza benim tarzım.

## Yeni bir bilgisayarda

```bash
git clone git@github.com:KULLANICI/klon.git ~/klon
cd ~/klon
bash tasima/yeni-cihaz.sh
```

Script tekrar çalıştırılabilir: eksik olanı kurar, var olana dokunmaz. Sahne motoru için Node, ffmpeg ve başsız Chromium kurar. Ayrıntı: `tasima/README.md`.

## Sahnelere bakmak

```bash
node araclar/render.mjs --ornekler       # her sahnenin örnek karesi: medya/_ornekler/
node araclar/onizle.mjs --ornekler       # tarayıcıda canlı, zaman çubuğuyla
```

Sahnelerin listesi: `araclar/sahne/KATALOG.md`.

## Yeni bir yapay zekâyla

1. Klasörü aracın içinde proje olarak aç.
2. Hiçbir ipucu vermeden sor: "Bu klasör ne? İşe başlamadan hangi dosyaları okudun?"
3. `AGENTS.md` ve `hafiza/DIZIN.md` demiyorsa giriş dosyası o araca ulaşmıyor demektir: `sistem/model-farklari.md`.

Tam protokol: `sistem/model-denemesi.md`.

## Katmanlar

```
Model      Claude, Gemini, GPT, yarınki model     ← takılıp çıkar; sadece karar verir, JSON yazar
Giriş      AGENTS.md (+ tek satırlık yönlendirmeler)
Bilgi      hafiza/  skills/  marka/
Araçlar    araclar/  (sahne motoru: araclar/sahne/)  ← her kareyi kod çizer
Taşıma     GitHub (yazı) + Drive (medya) + yerel disk
```

Neden böyle: `sistem/mimari.md`.
