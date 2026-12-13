# Araçlar

Sesi kesen, konuşmayı yazıya döken, sahneleri kodla çizen ve videoyu render eden programlar. Yapay zekâyla ilgileri yok: hangi model çalıştırırsa çalıştırsın aynı girdiden aynı çıktıyı verirler. Model değişince bu klasöre dokunulmaz.

| Araç | Girdi | Çıktı | Gereken |
|---|---|---|---|
| `sessizlik_kes.py` | `medya/<video>/ham.wav` | `kesik.wav`, `kesimler.json` | ffmpeg |
| `yaziya_dok.py` | bir ses dosyası | `yazi.json` (kelime zamanlı), `yazi.srt` | faster-whisper |
| `sahne_kontrol.mjs` | `videolar/<video>/sahneler.json` | hata ve uyarı listesi, çıkış kodu | Node |
| `render.mjs` | `videolar/<video>/`, `kesik.wav`, `yazi.srt` | `medya/<video>/render/onizleme.mp4`, `son.mp4`, `kapak.png` | Node, ffmpeg, Chromium |
| `onizle.mjs` | `videolar/<video>/` | tarayıcıda canlı önizleme adresi | Node, bir tarayıcı |
| `sunucu.mjs` | — | `render.mjs` ve `onizle.mjs`'in kullandığı yerel, salt okunur sunucu | Node |
| `hafiza_kontrol.py` | `hafiza/`, giriş dosyaları | hata ve uyarı listesi | — |

Python araçları `python3 araclar/<arac>.py …`, Node araçları `node araclar/<arac>.mjs …` ile repo kökünden çalıştırılır. Hepsi argümansız çalıştırılınca ya da `--help` ile kendini anlatır.

## Sahne motoru

`sahne/` klasörü kanalın bütün görsel dilini taşır.

```
sahne/
  motor.js        STIL (renkler, yazı tipleri, saha ölçüsü), saha, piyon, top, ok, kamera, yazı katmanı
  katalog.js      sahne adı → modül
  sahneler/       on sahne: baslik, yazi, saha3d, taktik, istatistik, skor, oyuncu, zaman, kapanis, kapak
  sayfa.html      motoru tarayıcıda çalıştıran sayfa; render da önizleme de bunu açar
  KATALOG.md      her sahnenin alanları ve hangi konularda kullanıldığı
```

Nasıl çalışır:

1. Model `videolar/<video>/sahneler.json` yazar: hangi saniyede hangi sahne, hangi verilerle.
2. `render.mjs` önce `sahne_kontrol.mjs`'i çalıştırır. Hata varsa durur.
3. Yerel bir sunucu açar, başsız Chromium'da `sahne/sayfa.html`'i açar, yazı tiplerinin yüklenmesini bekler.
4. Her sahne için her kareyi sırayla çizdirir (`kare(t)`), ekran görüntüsünü ffmpeg'e verir.
5. Sahneleri birleştirir, sesi ekler, seviyeyi −14 LUFS'a getirir.

Her sahne modülü iki şey verir: `bilgi` (ad, alanlar, örnek) ve `kur(ctx, sahne, sure)`. `kur` sahneyi bir kez kurar ve bir fonksiyon döndürür; o fonksiyon `t` saniyesindeki kareyi ayarlar. Kare yalnızca `t`'ye bağlıdır (`hafiza/belirlenim.md`).

Yeni sahne yazmak: `skills/sahne-yaz/SKILL.md` (onaya tabidir).

## Kurulum

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r araclar/gereksinimler.txt
cd araclar && npm install && npx playwright install chromium
```

`tasima/yeni-cihaz.sh` bunu zaten yapar. `npm install` three.js'i ve yazı tiplerini (Barlow, Barlow Condensed) `araclar/node_modules/` altına kurar; sistemde yazı tipi kurulu olması gerekmez, render sırasında internet gerekmez.

## Kurallar

- Araçlar yapay zekâ API'si çağırmaz, görsel üretmez. Her kare kodla çizilir (`hafiza/kod-disi-gorsel-yok.md`).
- Ayarların varsayılanları hafızadan gelir ve hafızadaki notla aynı olmalı: `hafiza/sessizlik-ayari.md`, `hafiza/ses-seviyesi.md`, `hafiza/render-ayarlari.md`, `hafiza/tempo.md`, `hafiza/ekran-yazisi.md`. Sayının geçtiği satırda notun adı yorum olarak yazar.
- Bir araç bir şeyi yapamıyorsa uydurmaz, açık bir mesajla durur ve 0 dışında bir kodla çıkar.
- Sahneler ağdan bir şey çekmez. Yerel sunucu yalnızca `127.0.0.1`'de ve yalnızca bu klasörün içini okur.

## Çıkış kodları

| Kod | Anlamı |
|---|---|
| 0 | Tamam (uyarı olabilir; uyarılar kullanıcıya söylenir) |
| 1 | Hata: girdi yok, araç eksik, sahne listesi kurala aykırı, yazı tipi yüklenmedi |
| 2 | Durup sorman gereken durum (ör. kurulumda eksik var) |
