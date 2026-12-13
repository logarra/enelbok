---
tur: hata
tarih: 2026-12-06
kaynak: kullanıcının fark etmesi
---
# Hata: laptopta yazı tipi yoktu, render yedek yazıyla çıktı

**Ne oldu:** Yoğurt videosunun önizlemesi laptopta render edildi. Fraunces kurulu olmadığı için günün kelimesi sistemin yedek yazı tipiyle çıktı. Önizlemede fark edildi, son render'a gitmedi.

**Neden oldu:** Yeni cihaz kurulum scripti yazı tiplerini kontrol etmiyordu.

**Bir daha olmaması için ne değişti:**
- `tasima/yeni-cihaz.sh` artık gerekli yazı tiplerini kontrol ediyor, eksikse kuruluma devam etmeden söylüyor.
- `araclar/render.py` başlamadan önce yazı tiplerini arıyor; yoksa durur.
- Yeni bir cihazda ilk iş: `bash tasima/yeni-cihaz.sh`.

İlgili: [[yabanci-yazi]], [[ekran-yazisi]]
