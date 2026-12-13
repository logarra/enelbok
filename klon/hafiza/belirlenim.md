---
tur: kural
tarih: 2026-10-20
kaynak: kullanıcının sözü — "Önizlemede onayladığım şey son videoda aynı olmalı."
---
# Aynı girdi, aynı kare

Aynı `sahneler.json` ve aynı ses her zaman aynı kareleri verir: hangi bilgisayarda, hangi modelle, kaçıncı kez render edilirse edilsin.

- Sahne kodu saati değil sahnenin zamanını (`t`) kullanır. Bir kare `t`'den başka hiçbir şeye bağlı değildir.
- `Math.random()` yok. Rastgelelik gerekiyorsa `rastgele(tohum)` kullanılır; tohum sahnenin içinden gelir.
- Sahne ağdan bir şey çekmez. three.js, yazı tipleri, dokular `araclar/node_modules/` altından gelir.
- Model görüntüyü çizmez, sadece `sahneler.json` yazar. Bu yüzden model değişince görüntü değişmez: [[kod-disi-gorsel-yok]].

Denetimde kontrol edilir: aynı kare iki kez render edilip karşılaştırılır (`sistem/denetim.md`). Render ayarları: [[render-ayarlari]].
