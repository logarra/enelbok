---
tur: kural
tarih: 2026-10-14
kaynak: hata — [[hata-2026-10-ters-saha]]
---
# Saha yönü

- Koordinatlar metre: `x` 0–105, `y` 0–68. Yayın açısında `y = 0` uzak taç çizgisi, üstten bakışta ekranın üst kenarı.
- **A takımı her zaman soldan sağa hücum eder.** Kalecisi solda (`x` 52,5'ten küçük). B'nin kalecisi sağda.
- Anlatılan, hücum eden ya da videonun konusu olan takım A'dır. Gerçek maçta o takım ikinci yarıda öbür kaleye hücum ediyor olsa bile videoda yön değişmez.
- Bir video içinde yön hiç değişmez. Bir sahnede soldan sağa giden takım sonraki sahnede de soldan sağa gider.
- Renkler: A tebeşir beyazı, B projektör sarısı. Gerçek kulüp anlatılıyorsa: [[kulup-renkleri]].

`sahne_kontrol.mjs` kalecilerin yerine bakar: A'nın 1 numarası sağdaysa ya da B'ninki soldaysa hata verir. Kamera açısı yönü değiştirmez ama kafa karıştırabilir: [[kamera-kurallari]].
