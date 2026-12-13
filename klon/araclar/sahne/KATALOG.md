# Sahne kataloğu

Santra'nın videolarında ekrana gelen her şey bu on sahneden biridir. Hepsi kodla çizilir: three.js ile 3B, üstüne HTML ile yazı. Yapay zekâyla görsel üretilmez, hazır fotoğraf ya da stok video kullanılmaz (`hafiza/kod-disi-gorsel-yok.md`).

Konu her videoda değişir; stil değişmez. Ofsayt, bir transfer, bir maç, bir oyuncunun kariyeri, bir kulübün tarihi… Hangisi anlatılırsa anlatılsın aynı on sahneyle, aynı renk ve yazıyla çizilir. Hangi konu türünde hangi sahnelerin kullanılacağı: `hafiza/konu-turleri.md`.

Anlatılan şey bu sahnelerden hiçbiriyle gösterilemiyorsa dur ve sor (`hafiza/sahne-yoksa-dur.md`). Yeni sahne yazmak onaya tabidir: `skills/sahne-yaz/SKILL.md`.

## Ortak alanlar

Her sahnede şu alanlar vardır:

| Alan | Ne |
|---|---|
| `id` | Video içinde tekil ad: `s01`, `s02`… |
| `tur` | Aşağıdaki on türden biri |
| `bas`, `son` | Kesilmiş seste saniye. Sahneler arasında boşluk ya da çakışma olmamalı |
| `kaynak` | Varsa sağ altta kaynak kartı çıkar, en az 2,5 sn kalır (`hafiza/kaynak-ekranda.md`) |
| `ses` | Sahneye denk gelen cümle. Ekrana yazılmaz; kontrol ve okuma kolaylığı için |

Sahnenin içindeki zamanlar (`hareketler[].bas`, `kamera[].t` gibi) sahnenin kendi başına göredir: 0 sahnenin ilk karesidir.

Saha koordinatları metre: `x` 0–105, `y` 0–68. A takımı her zaman soldan sağa hücum eder, kalecisi solda. B takımının kalecisi sağda (`hafiza/saha-yonu.md`). Takım renkleri: A tebeşir beyazı, B projektör sarısı. Gerçek bir kulüp anlatılıyorsa o kulübün ana rengi verilebilir; arma, logo asla (`hafiza/kulup-renkleri.md`).

Bir sahnenin ne yaptığını görmek için: `node araclar/render.mjs --ornekler` her türün örneğini `medya/_ornekler/` altına PNG olarak çizer. Canlı bakmak için `node araclar/onizle.mjs --ornekler`: tarayıcıda sahne seçip zaman çubuğuyla oynatırsın.

---

## `baslik`

Açılış ya da bölüm başlığı. Santra yuvarlağı tebeşirle çizilir, başlık soldan açılır, altında kısa bir satır.

| Alan | Gerekli | Ne |
|---|---|---|
| `yazi` | evet | Başlık. En fazla 5 kelime |
| `alt` | hayır | Alt satır |

Hareketsiz sayılır: uzun videoda 4 sn'yi, kısada 1,5 sn'yi geçmesin (`hafiza/tempo.md`).

**Hangi konularda:** hepsi. Uzun videonun ilk sahnesi ve bölüm geçişleri.

## `yazi`

Tek cümlelik yazı kartı. Bir kelime projektör sarısıyla vurgulanabilir, altına tebeşir çizgisi çekilir.

| Alan | Gerekli | Ne |
|---|---|---|
| `yazi` | evet | En fazla 7 kelime (`hafiza/ekran-yazisi.md`) |
| `vurgu` | hayır | `yazi` içinde geçen tek kelime |

Hareketsiz sayılır (`hafiza/tempo.md`). Anlatılan kuralın özü, bir alıntı, bir sonuç cümlesi için.

**Hangi konularda:** kural, tarih, gündem. Görselleştirilecek bir hareket yoksa.

## `saha3d`

Gece maçı ışığında 3B saha. Oyuncu piyonları, koşular, topun yolu (yüksekliğiyle), oklar, ofsayt çizgisi, alan ve halka vurgusu, oyuncunun üstünde etiket. Kanalın ana sahnesi.

| Alan | Gerekli | Ne |
|---|---|---|
| `oyuncular` | hayır | `[{takim, no, x, y, renk?}]` |
| `hareketler` | hayır | `[{takim, no, yol: [[x,y]…], bas, son}]` oyuncunun koşusu |
| `top` | hayır | `{yol: [[x,y,h]…], bas, son}` h metre cinsinden yükseklik. Duran top için `{x, y}` |
| `oklar` | hayır | `[{yol: [[x,y]…], bas, son, renk?}]` pas ya da koşu yönü. Çizilerek uzar |
| `vurgular` | hayır | `{tur:'cizgi', x}` ofsayt çizgisi ve yarı saydam duvar · `{tur:'alan', x1,y1,x2,y2}` · `{tur:'halka', x, y}` |
| `etiketler` | hayır | `[{takim, no, yazi, bas, son}]` oyuncunun üstünde beyaz etiket. Oyuncu yoksa `x, y` ve isteğe bağlı yükseklik `h` (metre, varsayılan 1) |
| `kamera` | hayır | En fazla 2 anahtar: `[{t, tip, hedef:[x,y], mesafe, sure?}]`. Tipler aşağıda |
| `stadyum` | hayır | `false` ise tribün ve projektör kuleleri çizilmez |
| `bicim` | hayır | `'piyon'` (varsayılan) ya da `'disk'` (üstten okunur yassı pul) |

Kamera tipleri (`hafiza/kamera-kurallari.md`):

| Tip | Nereden bakar |
|---|---|
| `yayin` | Televizyon yayın açısı, yan tribünden yüksek |
| `ust` | Tam üstten, taktik tahtası gibi |
| `kale-arkasi` | Kalenin arkasından, sahanın boyuna |
| `yakin` | Hedefe yakın, hafif yüksek |
| `alcak` | Çim hizası, oyuncu gözünden |

`mesafe` 1 iken bütün saha görünür; küçüldükçe yaklaşır. Bir anahtarın `t`'si kameranın o açıya doğru yola çıktığı an; geçiş `sure` saniye sürer (varsayılan 2, 1 ile 2,5 arası). İlk anahtarın `t`'si genelde 0'dır. Dikey videoda kamera kendiliğinden geri çekilir, `ust` açısında saha döner (A aşağıdan yukarı).

**Hangi konularda:** kural (ofsayt, el, penaltı), maç anı anlatımı, gol analizi, duran top. "Şu oldu, sonra şu oldu" diye anlatılan her saha olayı.

## `taktik`

Taktik tahtası. `"4-3-3"` gibi dizilişten oyuncuları kendisi yerleştirir. Üstten bakar, oyuncular yassı pul. Oklar, vurgular, koşular ve etiketler `saha3d` ile aynı.

| Alan | Gerekli | Ne |
|---|---|---|
| `A` | evet | A takımının dizilişi: `"4-3-3"`, `"3-4-2-1"`… Kaleci hariç toplam 10 olmalı |
| `B` | hayır | B takımının dizilişi. B sağda, aynalanmış |
| `blokA`, `blokB` | hayır | Takım bloğunu metre cinsinden ileri (+) ya da geri (−) kaydırır. Yüksek pres, derin blok |
| `oklar`, `vurgular`, `hareketler`, `etiketler`, `kamera` | hayır | `saha3d` ile aynı |

Oyuncu numaraları dizilişten sırayla verilir: kaleci 1, sonra arkadan öne hat hat; her hatta `y` küçükten büyüğe (A için ekranın üstünden altına) 2, 3, 4… B aynalanır, onun 2 numarası altta kalır. Bu numaralar gerçek forma numarası değildir; hareket ya da etiket verirken bu sırayı kullan.

**Hangi konularda:** taktik, maç analizi, teknik direktör anlatımı, dizilişin tarihi.

## `istatistik`

En fazla 6 çubuklu karşılaştırma. Çubuklar 3B, sıfırdan büyür; değerler Türkçe sayı biçimiyle (4,1) sayarak artar. Bir çubuk projektör sarısıyla vurgulanabilir.

| Alan | Gerekli | Ne |
|---|---|---|
| `ogeler` | evet | `[{ad, deger, vurgu?}]` en fazla 6 (`hafiza/istatistik-grafikleri.md`) |
| `kaynak` | evet | Her rakamın kaynağı ve tarihi ekranda (`hafiza/kaynak-ekranda.md`) |
| `baslik` | hayır | Grafiğin ne gösterdiği. Birimi buraya ya da `birim`e yaz |
| `birim` | hayır | Değerin sonuna eklenir: `"%"`, `" m €"` |

Çubuklar her zaman sıfırdan başlar. Eksen kesilmez, oran büyütülmez.

**Hangi konularda:** veri, transfer bedelleri, lig karşılaştırması, oyuncu kıyası, bir kuralın etkisi.

## `skor`

Skor tabelası. Projektör ışıkları arka planda bulanık, tabela önde. Olaylar sırayla düşer; `gol: true` olan her olay skoru bir artırır.

| Alan | Gerekli | Ne |
|---|---|---|
| `ev`, `deplasman` | evet | Takım adları |
| `skor` | evet | `[ev, deplasman]` maç sonu skoru |
| `kaynak` | evet | Maç raporunun kaynağı |
| `olaylar` | hayır | `[{dk, takim: 'ev'/'dep', yazi, gol?}]` |
| `alt` | hayır | Tabelanın altındaki satır: tarih, organizasyon |

Gol olaylarının toplamı skorla aynı olmak zorunda; değilse kontrol durdurur (`hafiza/hata-2026-11-skor-yanlis.md`). Skor ve dakika biçimi: `hafiza/tarih-ve-skor-bicimi.md`.

**Hangi konularda:** maç anlatımı, gündem, tarihî maçlar.

## `oyuncu`

Oyuncu kartı. Forma sırtında isim ve numara 3B döner; yanında mevki ve en fazla 4 istatistik satırı. Yüz, fotoğraf, çizim portre yok (`hafiza/oyuncu-gosterimi.md`).

| Alan | Gerekli | Ne |
|---|---|---|
| `ad` | evet | Formanın sırtındaki ad |
| `no` | evet | Forma numarası |
| `mevki` | hayır | Mevki |
| `renk` | hayır | `'A'`, `'B'` ya da kulübün ana rengi (`#hex`) |
| `istatistikler` | hayır | `[{ad, deger}]` en fazla 4 |
| `kaynak` | hayır | İstatistik varsa gerekli sayılır (`hafiza/kaynak-ekranda.md`) |

**Hangi konularda:** oyuncu profili, transfer, efsaneler, bir maçın kahramanı.

## `zaman`

Zaman çizelgesi. Çimin üstünde tebeşir çizgisi uzar, duraklar sırayla belirir, kamera soldan sağa kayar.

| Alan | Gerekli | Ne |
|---|---|---|
| `olaylar` | evet | `[{tarih, yazi}]` en fazla 6. Yazı en fazla 5 kelime |
| `baslik` | hayır | Sol üstte |
| `kaynak` | hayır | Tarihler bir kaynaktan geliyorsa gerekli sayılır |

Durak başına en az 1,2 sn ver; 4 durak için sahne 6 sn'den kısa olmasın.

**Hangi konularda:** tarih, kuralın değişimi, kulüp hikâyesi, kariyer özeti.

## `kapanis`

Son sahne. Top santra noktasına yuvarlanır, kamera yaklaşır, "Top sizde." gelir (`hafiza/kapanis-cumlesi.md`).

| Alan | Gerekli | Ne |
|---|---|---|
| `yazi` | hayır | Varsayılan "Top sizde." Değiştirmek onaya tabidir |

**Hangi konularda:** hepsi. Her videonun son sahnesi.

## `kapak`

Kapak karesi. Videoya girmez; `render.mjs --kapak` ile tek kare PNG çıkar. Solda en fazla 3 kelime, sağda sahne nesnesi.

| Alan | Gerekli | Ne |
|---|---|---|
| `yazi` | evet | En fazla 3 kelime (`hafiza/kapak-kalibi.md`) |
| `vurgu` | hayır | Sarı yazılacak tek kelime |
| `nesne` | hayır | `'top'` (penaltı noktasında top, arkada kale; varsayılan), `'kale'`, `'ust'` (üstten saha) |

**Hangi konularda:** hepsi. Kapak kuralları: `skills/baslik-kapak/SKILL.md`.
