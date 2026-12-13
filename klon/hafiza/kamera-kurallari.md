---
tur: kural
tarih: 2026-10-24
kaynak: kullanıcının sözü — "Kamera sürekli dönerse midem bulanıyor."
---
# Kamera kuralları

- Sahne başına tek kamera hareketi: en fazla 2 anahtar kare. `sahne_kontrol.mjs` fazlasını uyarı sayar.
- Hareket yumuşak, 1–2,5 sn (varsayılan 2). Anahtarın `t`'si kameranın yola çıktığı an. Ani kesme kamera değişikliği değil, sahne değişikliğidir.
- Sahnenin etrafında dönen kamera yok. Sarsıntı yok.

**Konuya göre açı:**

| Ne anlatılıyor | Kamera |
|---|---|
| Ofsayt, savunma hattı | `yayin` (çizgi yandan görünür) |
| Diziliş, pres, alan | `ust` |
| Şut, gol, kaleci | `kale-arkasi` ya da `yakin` |
| Duran top | `kale-arkasi` |
| Tek oyuncunun gördüğü | `alcak`, videoda en fazla bir kez |

Kamera saha yönünü değiştirmez: `kale-arkasi` her zaman B'nin kalesinin arkasından bakar ([[saha-yonu]]). Dikey videoda `ust` sahayı çevirir: A aşağıdan yukarı hücum eder; bu kadrajın dönmesidir, yön kuralı aynıdır. Hareketsiz sahne süreleri: [[tempo]].
