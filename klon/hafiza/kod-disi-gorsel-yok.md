---
tur: kural
tarih: 2026-10-20
kaynak: kullanıcının sözü — "Animasyonların hepsi kodla yapılacak; stil sabit, konu değişir."
---
# Kod dışında görsel yok

Videodaki her kare kodla çizilir: `araclar/sahne/` altındaki three.js sahneleri ve üstündeki HTML yazılar.

**Yok:**
- Yapay zekâyla görsel ya da video üretimi.
- Stok fotoğraf, stok video.
- Maç yayını görüntüsü (yayın hakkı var) ve ekran görüntüsü.
- Oyuncu fotoğrafı, çizimi, yüzü: [[oyuncu-gosterimi]]
- Kulüp arması, logo, sponsor: [[kulup-renkleri]]

**Neden:**
- Stil her videoda aynı kalır; konu ne olursa olsun aynı saha, aynı renk, aynı yazı.
- Model değişince görüntü değişmez. Görseli model çizmiyor, kod çiziyor; model sadece `sahneler.json` yazıyor: [[belirlenim]].
- Kredi, bütçe, internet bağlantısı derdi yok.
- Yayın hakkı derdi yok.

Anlatılan şey mevcut sahnelerle gösterilemiyorsa başka bir yoldan görsel bulunmaz: [[sahne-yoksa-dur]].
