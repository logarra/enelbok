---
name: uzun-video
description: Bir ses kaydından Santra kanalının uzun videosunu (8–15 dk) baştan sona üretir. Sessizlik kesme, dinletme, konuya göre sahne listesi, kodla çizilen sahnelerin önizlemesi ve son render adımlarını üç onay noktasıyla yürütür. Kullanıcı "bu sesi videoya çevir" dediğinde ve kayıt 2 dakikadan uzunsa kullanılır.
---

# Uzun video

**Girdi:** `medya/<video>/ham.wav`
**Çıktı:** `medya/<video>/render/son.mp4`, `videolar/<video>/sahneler.json`, güncel `durum.md`

Bu tarifte üç onay noktası var. Hiçbirini atlama. Görsel üretilmez: her kare `araclar/sahne/` altındaki kodla çizilir (hafıza: `kod-disi-gorsel-yok`).

## 0. Hazırlık
1. Video klasörü yoksa `videolar/_sablon/`'u `videolar/<YYYY-AA-konu>/` olarak kopyala (hafıza: `dosya-adlari`).
2. Varsa `durum.md`'yi oku ve "Sıradaki adım"dan başla.
3. Gerekenleri kontrol et: `ffmpeg -version`, `node --version`, `ls araclar/node_modules/three`. Biri yoksa dur ve söyle: `bash tasima/yeni-cihaz.sh` (hafıza: `sahne-yoksa-dur`).

## 1. Metin
`videolar/<video>/metin.md` yoksa önce `skills/metin-hazirla/SKILL.md`'yi uygula. Konunun türü ve kaynak işaretleri oradan gelir.

## 2. Sessizliği kes
```bash
python3 araclar/sessizlik_kes.py medya/<video>/ham.wav
```
Metinde `[DUR]` varsa her birinin zamanını ham kaydın `yazi.json`'ından bul, `--koru <saniye>` ekle. Çıktı: `kesik.wav`, `kesimler.json`.

## 3. ONAY 1 — bana dinlet
Kesik sesi dinlet. Kesim sayısını, süre değişimini, korunan duraklamaları söyle (hafıza: `dinlemeden-devam-yok`). "Tamam" gelmeden devam etme. `durum.md`: "Bekleyen onay: kesim".

## 4. Kelime zamanları
```bash
python3 araclar/yaziya_dok.py medya/<video>/kesik.wav
```
Kesik ses üzerinden yeniden yazıya dök. Sahne zamanları ve altyazı (`yazi.srt`) bu dosyadan çıkar.

## 5. Sahne listesi
`videolar/<video>/sahneler.json`'ı kur:

```json
{
  "video": "2026-12-presin-anatomisi",
  "format": "uzun",
  "konu": "taktik",
  "sahneler": [
    { "id": "s04", "tur": "taktik", "bas": 41.2, "son": 52.0, "A": "4-3-3", "B": "4-4-2",
      "ses": "Topu kaybettiği anda üç oyuncu birden basıyor." }
  ]
}
```

Sahneyi seçerken:
- Önce konunun türüne bak; o türün ağırlıklı sahnelerinden başla (hafıza: `konu-turleri`). Sahnelerin alanları: `araclar/sahne/KATALOG.md`.
- Her cümle için sor: bu cümle sahada gösterilebilir mi? Gösterilebiliyorsa `saha3d` ya da `taktik`. Rakamsa `istatistik`. Tarihse `zaman`. Sadece bir fikirse `yazi`.
- İlk sahne kanca (hafıza: `acilis-kancasi`), son sahne `kapanis` (hafıza: `kapanis-cumlesi`).
- Saha yönü: A soldan sağa (hafıza: `saha-yonu`). Kamera: `kamera-kurallari`.
- Hareketsiz yazı en fazla 4 sn (hafıza: `tempo`). 7 kelime (hafıza: `ekran-yazisi`).
- Metindeki her `[KAYNAK]` o cümlenin sahnesinde `kaynak` alanı olur, en az 2,5 sn (hafıza: `kaynak-ekranda`).
- Gerçek kulüp rengi: `kulup-renkleri`. Oyuncu: `oyuncu-gosterimi`.
- Bir cümle hiçbir sahneyle gösterilemiyorsa dur (hafıza: `sahne-yoksa-dur`).

Sonra kontrol et:
```bash
node araclar/sahne_kontrol.mjs videolar/<video>
```
Hata kalmayana kadar düzelt. Uyarıları ONAY 2'de söyle.

## 6. ONAY 2 — sahne listesini göster
Tablo olarak göster: zaman, tür, ekrandaki yazı, kaynak, kamera. En üstte konunun türü. Kullanıcı tek bir sahneyi görmek isterse:
```bash
node araclar/render.mjs videolar/<video> --kare s04@2.5
```
Canlı bakmak isterse: `node araclar/onizle.mjs videolar/<video>`, tarayıcıda açılan sayfada sahne sahne oynatılır.

Onay gelmeden render alma.

## 7. ONAY 3 — önizleme
```bash
node araclar/render.mjs videolar/<video> --onizleme
```
480p, 15 kare/sn: `medya/<video>/render/onizleme.mp4`. İzlet. Notları al:
- O videoya özel olanları `durum.md`'ye yaz ("burası soluk kalmış" gibi).
- Kural gibi duranlar için sor: "Bunu hafızaya alayım mı?" (`AGENTS.md`, bölüm 6).
- Tek sahne düzeltildiyse sadece onu render et: `--sahne s07 --onizleme`.

## 8. Son render
```bash
node araclar/render.mjs videolar/<video>
```
1080p, 30 kare/sn, −14 LUFS (hafıza: `render-ayarlari`, `ses-seviyesi`). Çıktı: `medya/<video>/render/son.mp4`.

## 9. Kapat
- Başlık, kapak, açıklama: `skills/baslik-kapak/SKILL.md`.
- `bash tasima/medya.sh gonder <video>` ile medyayı Drive'a gönder.
- `durum.md`: bütün adımlar işaretli, "Sıradaki adım: yayın (kullanıcı)".
- Commit + push. Yüklemeyi kullanıcı yapar.
