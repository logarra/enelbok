---
tur: hata
tarih: 2026-11-19
kaynak: kullanıcının fark etmesi
---
# Hata: skor tabelası olaylarla uyuşmadı

**Ne oldu:** Ofsayt videosunun ilk önizlemesinde örnek maçın tabelası `2–1` gösterirken altta üç gol olayı düşüyordu. Üçüncü gol ofsayttan iptal edilmişti ama sahne listesinde gol diye işaretlenmişti.

**Neden oldu:** İptal edilen gol `gol: true` ile yazılmıştı. Kimse olayları skorla karşılaştırmıyordu.

**Bir daha olmaması için ne değişti:**
- `sahne_kontrol.mjs` gol olaylarını sayıp skorla karşılaştırıyor; tutmuyorsa render başlamıyor.
- İptal edilen gol `gol` işareti almaz. Yazısı: "Gol, ofsayttan iptal".
- Skor her zaman resmî maç raporundan gelir, kaynak kartıyla: [[kaynak-ekranda]].

Skor biçimi: [[tarih-ve-skor-bicimi]]
