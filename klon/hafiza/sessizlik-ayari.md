---
tur: kural
tarih: 2026-09-15
kaynak: kullanıcının sözü
---
# Sessizlik kesme ayarı

`araclar/sessizlik_kes.py` varsayılanları bunlar; değiştirmek için sor.

- Eşik: −38 dB
- En kısa sessizlik: 0,45 saniye (daha kısası kesilmez)
- Kesimin iki yanında bırakılan pay: 0,12 saniye
- Nefesler tamamen silinmez; pay onları korur. Nefessiz konuşma robot gibi duruyor.
- Bir pozisyonu izleyiciye düşündürmek için bırakılan duraklama korunur. Metinde `[DUR]` işareti varsa ajan o noktanın zamanını `yazi.json`'dan bulur ve araca `--koru <saniye>` olarak verir; o sessizlik kesilmez.

Kesimden sonra ne yapılır: [[dinlemeden-devam-yok]]
İlgili: [[ses-seviyesi]], [[tempo]]
