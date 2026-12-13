---
tur: hata
tarih: 2026-10-14
kaynak: kullanıcının fark etmesi
---
# Hata: takım bir sahneden ötekine yön değiştirdi

**Ne oldu:** Ekim'deki penaltı videosunun önizlemesinde aynı pozisyon iki sahnede anlatılıyordu. İlk sahnede hücum eden takım soldan sağa gidiyordu, ikincisinde sağdan sola. Kullanıcı "takımlar yer mi değiştirdi" dedi; önizlemede yakalandı, son render'a gitmedi.

**Neden oldu:** İkinci sahnenin koordinatları maç yayınındaki ikinci yarı görüntüsünden, ters yönden alınmıştı.

**Bir daha olmaması için ne değişti:**
- Yön kuralı yazıldı: [[saha-yonu]]. A her zaman soldan sağa.
- `sahne_kontrol.mjs` kalecilerin hangi tarafta olduğuna bakıyor; ters ise render başlamıyor.

İlgili: [[kamera-kurallari]]
