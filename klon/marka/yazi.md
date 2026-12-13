# Yazı tipleri

İki aile, ikisi de açık lisanslı (SIL OFL), ikisi de `npm install` ile `araclar/node_modules/@fontsource/` altına gelir. Sistemde kurulu olması gerekmez, internetten çekilmez.

| Kullanım | Aile | Kalınlık | Nerede |
|---|---|---|---|
| Başlık, sayı, skor | Barlow Condensed | 800 | `baslik`, `skor`, `istatistik` değerleri, `oyuncu` numarası, kapak |
| Ara başlık, etiket | Barlow Condensed | 700 | Sahne başlıkları, saha etiketleri, kaynak kartı etiketi |
| Gövde, altyazı | Barlow | 600 | Altyazı, kaynak metni, açıklamalar |
| İnce bilgi | Barlow | 400 | Sadece eksen adları |

Neden: dar ve dik başlık stadyum tabelası gibi okunur; aynı ailenin geniş hali uzun cümlede yormaz. Türkçe karakterlerin hepsi var.

## Boyutlar (1080p'de)
| Ne | Boyut |
|---|---|
| Açılış başlığı | 150–190 px |
| Yazı kartı | 96–120 px |
| Skor | 220 px |
| Sahne başlığı | 60 px |
| Saha etiketi | 40 px |
| Altyazı | 50 px, dikeyde 56 px |
| Kaynak kartı | 30 px, etiketi 22 px |

Motor boyutları ekran yüksekliğine göre ölçekler (`px()` ve `--u`); 480p önizleme ile 1080p aynı görünür.

## Kurallar
- Cümle düzeni. Büyük harfle yazılmış cümle yok (`hafiza/ekran-yazisi.md`).
- Sayılar Türkçe biçim: `4,1`, `47.312` (`hafiza/tarih-ve-skor-bicimi.md`).
- Yazı tipleri yüklenmeden render başlamaz (`hafiza/hata-2026-12-font-yuklenmeden.md`).
