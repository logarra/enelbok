# Görsel üretim prompt kalıpları

Görsel üretim aracından bağımsız. Hangi model hangi yoldan üretirse üretsin bu kalıplar kullanılır (`sistem/model-farklari.md`). Bütçe: `hafiza/gorsel-kredi-butcesi.md`.

Prompt'lar İngilizce yazılır; görsel araçları İngilizce prompt'ta daha tutarlı.

## Ortak stil eki
Her prompt'un sonuna eklenir:

```
flat editorial illustration, hand-drawn feel, visible paper grain,
limited palette: madder red #B3212E, indigo #283081, weld yellow #F2B33D,
paper #FBF8F3, ink #17151C, no gradients, no glow, no photorealism,
no text, no letters, generous empty space, 16:9
```

Not: Görselde yazı üretilmez. Bütün yazılar render aracında eklenir; yazı tipleri doğru çıksın diye.

## Sahne görseli
```
{nesne ya da yer}, {zaman: ör. 16th century Ottoman}, {an: ör. merchants unloading sacks at a harbour},
seen from {açı}, single clear focal object, {ortak stil eki}
```

## Kurtçuk
```
a small bookworm character with five round segments, weld yellow #F2B33D body,
lighter belly, round indigo-framed glasses with a single white highlight on each lens,
two short antennae with round tips, holding a tiny wooden stamp with a red base,
{ifade: curious / surprised / suspicious / pleased}, side view, {ortak stil eki}
```
Kontrol: beş boğum mu, gözlük çivit mi, mühür kırmızı mı, kitap kemiriyor mu? (`marka/kurtcuk.md`)

## Kapak
```
{tek nesne} large in the right half, Kurtçuk peeking from the {sol/alt} edge,
{zemin: paper / indigo} background, empty left third for a large word,
{ortak stil eki}, 16:9, high contrast at small sizes
```
Kurallar: `hafiza/kapak-kalibi.md`.

## Üretilmeyenler
- Harita: render aracı çizer (`hafiza/harita-kurallari.md`).
- Pasaport sayfası: render aracı çizer (`hafiza/pasaport-sayfasi.md`).
- Gerçek bir kişinin portresi: hiçbir zaman.
