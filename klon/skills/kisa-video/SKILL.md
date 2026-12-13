---
name: kisa-video
description: Bir ses kaydından Santra kanalının dikey kısa videosunu (60 saniye altı, 1080×1920) üretir. Uzun video tarifiyle aynı onay noktalarını kullanır; farkı dikey kadraj, güvenli alan, daha hızlı tempo ve tek soru-tek cevap yapısıdır. Kayıt 2 dakikadan kısaysa ya da kullanıcı "kısa", "shorts", "dikey" dediğinde kullanılır.
---

# Kısa video

**Girdi:** `medya/<video>/ham.wav` (60 sn altı)
**Çıktı:** `medya/<video>/render/son.mp4` (1080×1920)

Adımlar uzun videoyla aynı: `skills/uzun-video/SKILL.md`. Üç onay noktası aynen geçerli. Sadece farklar:

## Farklar

**Klasör:** `videolar/YYYY-AA-kisa-konu` (hafıza: `dosya-adlari`). `sahneler.json`'da `"format": "kisa"`.

**Yapı:** bölüm yok. Tek soru (ilk 2 sn), tek cevap, kapanış. Başlık sahnesi yok; soru zaten başlık.

**Tempo:** hareketsiz yazı en fazla 1,5 sn (hafıza: `tempo`). `sahne_kontrol.mjs` `format: kisa` görünce sınırı kendisi düşürür.

**Kadraj:** her render komutuna `--dikey`:
```bash
node araclar/render.mjs videolar/<video> --dikey --onizleme
node araclar/render.mjs videolar/<video> --dikey
```
Motor dikeyde kamerayı geri çeker, kaynak kartını ve altyazıyı güvenli alana taşır (hafıza: `kisa-guvenli-alan`). Elle konum verilen etiketleri önizlemede kontrol et.

**Sahne seçimi:** en fazla 6–8 sahne. `saha3d` ve `yazi` ağırlıklı. `istatistik` en fazla 3 çubuk; telefonda 6 çubuk okunmaz.

**Kaynak:** kural aynı (hafıza: `kaynak-ekranda`). Kısa video diye kaynak kartı atlanmaz; 2,5 sn sınırı sahne sürelerini belirler.

**Kapanış:** yine "Top sizde." Kısaltılmış `kapanis` sahnesi en az 2,5 sn.

**Kapak:** kısa videoda kapak sahnesi yok.
