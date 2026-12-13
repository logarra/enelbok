---
tur: kural
tarih: 2026-10-20
kaynak: kullanıcının sözü
---
# Sahne yoksa dur

Anlatılan şey katalogdaki on sahneden hiçbiriyle gösterilemiyorsa:

1. Dur. Sahne listesini o noktada bırak.
2. Kullanıcıya söyle: hangi cümle, neden gösterilemiyor.
3. İki seçenek sun: (a) mevcut bir sahneyle yaklaşık anlatım, hangisiyle ve nasıl; (b) yeni bir sahne modülü yazmak: `skills/sahne-yaz/SKILL.md`.
4. Cevabı bekle.

**Yapılmaz:**
- Sormadan yeni sahne modülü yazmak.
- `sahneler.json`'a katalogda olmayan bir tür yazmak. `sahne_kontrol.mjs` bunu hata sayar, render başlamaz.
- Başka bir araçla (görsel üretici, slayt programı, hazır video) boşluğu doldurmak: [[kod-disi-gorsel-yok]].

Aynı şey araçlar için de geçerli: ffmpeg, Node ya da Chromium yoksa iş başka bir yoldan uydurulmaz; dur ve söyle.
Hangi konuda hangi sahne: [[konu-turleri]]
