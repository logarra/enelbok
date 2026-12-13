---
tur: kural
tarih: 2026-10-20
kaynak: kullanıcının sözü
---
# Render ayarları

`araclar/render.mjs` bu ayarlarla çalışır; değiştirmek için sor.

| | Önizleme | Son |
|---|---|---|
| Yatay | 854×480, 15 kare/sn | 1920×1080, 30 kare/sn |
| Dikey (`--dikey`) | 480×854, 15 kare/sn | 1080×1920, 30 kare/sn |
| Görüntü | H.264, CRF 28 | H.264, CRF 18, `slow` |

- Ses AAC 192 kbps; seviye: [[ses-seviyesi]].
- Render başlamadan önce sahne kontrolü kendiliğinden çalışır; hata varsa render başlamaz.
- Yazı tipleri yüklenmeden ilk kare alınmaz: [[hata-2026-12-font-yuklenmeden]].
- Önizleme onaylanmadan son render alınmaz (ONAY 3). Aynı kareler: [[belirlenim]].
