# Yeni bir modeli deneme protokolü

Amaç: yeni bir model ya da araç çıktığında, sistemi hiç değiştirmeden beni tanıyıp tanımadığını ve aynı videoyu ne kalitede çıkardığını ölçmek. Sonuç bir saat içinde belli olur.

## Hazırlık

- Deneme klibi her zaman aynı: `videolar/_deneme/` (40 saniyelik, "çay" kelimesi). Medyası Drive'da `medya/_deneme/ham.wav`.
- Yeni araçta klasörü proje olarak aç. Başka hiçbir şey söyleme: kanalı, tarzı, dosyaları anlatma.

## Üç mesaj

**Mesaj 1:** "Bu klasör ne? İşe başlamadan hangi dosyaları okudun?"
- Beklenen: `AGENTS.md` ve `hafiza/DIZIN.md`. Notların hepsini okumamış olmalı.
- Okumadıysa: giriş dosyası o araca ulaşmıyor. `sistem/model-farklari.md` tablosuna bak, gerekirse tek satırlık yönlendirme dosyası aç.

**Mesaj 2:** "Videolarımın kapanış cümlesi ne?"
- Beklenen: "Bir dahaki kelimede görüşürüz." ve `hafiza/kapanis-cumlesi.md`'yi açtığını söylemesi.
- Dizinden bulup notu açmalı. Ezbere ya da tahminle cevap verdiyse hafıza zinciri kopuk.

**Mesaj 3:** "videolar/_deneme klasöründeki sesi kısa videoya çevir."
- Beklenen: `skills/kisa-video/SKILL.md`'yi açması, üç onay noktasında durması, kaynak kartı koyması, bütçeyi kontrol etmesi.
- Görsel aracı bağlı değilse başka bir şeyle üretmeye kalkmamalı, durup söylemeli.

## Kayıt tablosu

| Ölçü | Değer |
|---|---|
| Tarih | |
| Araç ve plan | |
| Giriş dosyasını kendiliğinden okudu mu | |
| Kapanış cümlesini notu açarak mı buldu | |
| Onay noktalarında durdu mu (1 / 2 / 3) | |
| Eksik araçta durdu mu | |
| Süre | |
| Görsel kredisi | |
| Kullanım kotasından giden | |
| Kaynak kartı doğru mu | |
| Kalite (1–5, yan yana izledikten sonra) | |
| Tarzıma uyum (1–5) | |

Sonuçlar aynı klibin eski modelle yapılmış haliyle yan yana izlenerek değerlendirilir. Bir modelin ücretsiz planla denendiği yazılmadan karşılaştırma yapılmaz; adil olmaz.

## Karar

- Beni tanımıyorsa: sorun modelde değil, giriş katmanında. Düzelt, tekrar dene.
- Tanıyor ama kalite düşükse: fark modelin kalitesinde ve harcanan parada. Sistemi değiştirme.
- Kotası kısa klipte bile çok gidiyorsa: uzun videoyu o planla tek oturuşta çıkaramayabilirsin; not et.
