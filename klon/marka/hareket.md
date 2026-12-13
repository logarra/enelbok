# Hareket

Bütün hareket sahnenin zamanına (`t`) bağlıdır; aynı `t` aynı kareyi verir (`hafiza/belirlenim.md`). Yardımcılar `araclar/sahne/motor.js` içinde.

## Yumuşatma
| Ad | Ne | Nerede |
|---|---|---|
| `yumusak` | Yavaş başlar, yavaş biter (cubic in-out) | Kamera, oyuncu koşuları, top yolu |
| `cikis` | Hızlı başlar, yavaş biter (cubic out) | Yazının, piyonun, vurgunun belirmesi |
| Doğrusal | Sabit hız | Sadece sayaçlar ve ok uzaması |

Zıplayan, esneyen, sekerek gelen (elastic, bounce) hareket yok.

## Süreler
| Ne | Süre |
|---|---|
| Yazının belirmesi | 0,3–0,5 sn |
| Başlığın soldan açılması | 0,6 sn; santra yuvarlağı 1,2 sn'de çizilir |
| Okun çizilmesi | 1–1,5 sn |
| Kamera geçişi | 1–2,5 sn |
| Çubuğun büyümesi | 1,1 sn, öğeler sırayla |
| Kaynak kartı | sahnenin 0,3. sn'sinde gelmeye başlar, en az 2,5 sn kalır |

## Kamera
- Sahne başına tek hareket, en fazla iki anahtar kare (`hafiza/kamera-kurallari.md`).
- Hazır açılar: `yayin`, `ust`, `kale-arkasi`, `yakin`, `alcak`.
- Dönen, sarsılan, yakınlaşıp uzaklaşıp duran kamera yok.

## Geçişler
Sahneler arasında kesme geçiş. Kararma, kayma, dönme yok. Akışı sahnenin içindeki hareket sağlar.
