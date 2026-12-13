---
tur: kural
tarih: 2026-10-30
kaynak: kullanıcının sözü
---
# Dikey videoda güvenli alan

1080×1920'de bazı alanlar uygulamanın düğmeleri ve açıklamasıyla kaplanır:

- Alt %20: açıklama ve ses bilgisi. Yazı girmez. Altyazı alttan %24'te durur.
- Sağ %12: beğeni, yorum düğmeleri. Yazı girmez.
- Üst %8: üst çubuk.

Sahne motoru `--dikey` ile bunu kendisi yapar: kaynak kartı sol üste, üst çubuğun hemen altına (%15) çıkar; altyazı yukarı alınır; kamera geri çekilir; üstten bakışta saha döner, A aşağıdan yukarı hücum eder. Elle konum verilen yazı (etiket, başlık) bu alanlara taşmamalı: önizlemede kontrol et.

Kaynak kartının kendisi: [[kaynak-ekranda]]. Ekran yazısının geri kalanı: [[ekran-yazisi]].
