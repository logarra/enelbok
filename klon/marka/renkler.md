# Renkler

Dört ana renk, iki yardımcı. Kod içinde `araclar/sahne/motor.js` → `STIL.renk`. Renk değiştirmek motorda tek satırdır ama onaya tabidir: bütün videoların görünüşü değişir.

| Ad | Kod adı | Hex | Nerede |
|---|---|---|---|
| Gece | `gece` | `#0b0f14` | Gökyüzü, arka plan, kart zemini |
| Çim | `cim1` / `cim2` | `#0f4a2a` / `#13592f` | Sahanın iki şerit rengi |
| Tebeşir | `tebesir` | `#f4f1ea` | Saha çizgileri, yazı, A takımı |
| Projektör | `projektor` | `#ffd23f` | Vurgu kelimesi, B takımı, oklar, kaynak çizgisi |
| Kart | `kart` | `#e63946` | Sadece ofsayt çizgisi ve kırmızı kart |
| Duman | `duman` | `#8a94a0` | İkincil yazı, eksen adları |
| Tribün | `tribun` | `#161c24` | Tribün ve kuleler |

## Kurallar
- Ekranda aynı anda en fazla bir projektör sarısı vurgu kelimesi.
- Kart kırmızısı başka hiçbir şey için kullanılmaz; görünce izleyici "çizgi" ya da "kart" anlamalı.
- Takım renkleri: A tebeşir, B projektör. Gerçek kulübün ana rengi kullanılabilir: `hafiza/kulup-renkleri.md`.
- Beyaz `#ffffff` ve siyah `#000000` yok. Her zaman tebeşir ve gece.

## Okunurluk
- Tebeşir gece üstünde: kontrast yaklaşık 17:1.
- Projektör gece üstünde: yaklaşık 13:1.
- Gece tebeşir üstünde (saha etiketleri): yaklaşık 17:1.
- Projektör tebeşir üstünde kullanılmaz: okunmaz.
