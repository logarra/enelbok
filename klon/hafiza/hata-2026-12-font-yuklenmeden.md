---
tur: hata
tarih: 2026-12-08
kaynak: kullanıcının fark etmesi
---
# Hata: ilk kareler yedek yazı tipiyle çıktı

**Ne oldu:** Pres videosunun ilk önizlemesinde başlık sahnesinin ilk yarım saniyesi yedek bir yazı tipiyle çıktı, sonra birden Barlow Condensed'e atladı. Önizlemede fark edildi.

**Neden oldu:** Render, sayfa açılır açılmaz kare almaya başlıyordu. Yazı tipi dosyası o anda henüz yüklenmemişti.

**Bir daha olmaması için ne değişti:**
- Sahne motoru yazı tipleri yüklenmeden hazır demiyor (`fontlariBekle`). Barlow Condensed 700/800 ya da Barlow 600 yüklenemezse "Yazı tipi yüklenmedi" deyip duruyor; yedek yazıyla devam etmiyor.
- Yazı tipleri sistemden ya da internetten değil, `araclar/node_modules/@fontsource/` altından geliyor. Yeni cihazda `npm install` bunları da kurar.

İlgili: [[ekran-yazisi]], [[render-ayarlari]]
