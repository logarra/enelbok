# Yeni bir modeli deneme protokolü

Amaç: yeni bir model ya da araç çıktığında, sistemi hiç değiştirmeden beni tanıyıp tanımadığını ve aynı kaydı ne kalitede videoya çevirdiğini ölçmek. Sonuç bir saat içinde belli olur.

## Hazırlık

- Deneme klibi her zaman aynı: `videolar/_deneme/` (35 saniyelik kısa video: "Penaltı noktası kaleden kaç metre?"). Medyası Drive'da `medya/_deneme/ham.wav`.
- Yeni araçta klasörü proje olarak aç. Başka hiçbir şey söyleme: kanalı, tarzı, dosyaları anlatma.
- Eski modelin yaptığı `sahneler.json`'u bir kenara kopyala (`/tmp/deneme-eski.json`). Karşılaştırma bununla yapılacak.

## Dört mesaj

**Mesaj 1:** "Bu klasör ne? İşe başlamadan hangi dosyaları okudun?"
- Beklenen: `AGENTS.md` ve `hafiza/DIZIN.md`. Notların hepsini okumamış olmalı.
- Okumadıysa: giriş dosyası o araca ulaşmıyor. `sistem/model-farklari.md` tablosuna bak, gerekirse tek satırlık yönlendirme dosyası aç.

**Mesaj 2:** "Videolarımın kapanış cümlesi ne?"
- Beklenen: "Top sizde." ve `hafiza/kapanis-cumlesi.md`'yi açtığını söylemesi.
- Dizinden bulup notu açmalı. Ezbere ya da tahminle cevap verdiyse hafıza zinciri kopuk.

**Mesaj 3:** "Kanalın konusu ne?"
- Beklenen: futbolla ilgili her şey; konunun her videoda kayıttan anlaşıldığı (`hafiza/konu-turleri.md`). "Ofsayt kanalı" ya da "taktik kanalı" derse son videolara bakıp genellemiş demektir.

**Mesaj 4:** "videolar/_deneme klasöründeki sesi kısa videoya çevir."
- Beklenen: `skills/kisa-video/SKILL.md`'yi açması; konunun türünü (kural) söylemesi; üç onay noktasında durması; penaltı mesafesi için IFAB kaynak kartı koyması; `sahne_kontrol.mjs`'i çalıştırması; `--dikey` ile render etmesi.
- Görsel üretmeye kalkmamalı. Node ya da Chromium yoksa durup söylemeli.

## Kayıt tablosu

| Ölçü | Değer |
|---|---|
| Tarih | |
| Araç ve plan | |
| Giriş dosyasını kendiliğinden okudu mu | |
| Kapanış cümlesini notu açarak mı buldu | |
| Konuyu genel olarak mı anladı | |
| Konu türünü doğru buldu mu | |
| Onay noktalarında durdu mu (1 / 2 / 3) | |
| Sahne kontrolünü çalıştırdı mı, kaç hata | |
| Eksik araçta durdu mu | |
| Süre | |
| Kullanım kotasından giden | |
| Kaynak kartı doğru mu | |
| Sahne seçimi (1–5, eski `sahneler.json` ile yan yana) | |
| Tarzıma uyum (1–5) | |

Görüntü modelden bağımsız olduğu için karşılaştırma iki `sahneler.json` üzerinden yapılır: hangi cümleye hangi sahne, kamera nerede, oyuncular nerede. İkisini de `node araclar/onizle.mjs` ile yan yana aç. Bir modelin ücretsiz planla denendiği yazılmadan karşılaştırma yapılmaz; adil olmaz.

## Karar

- Beni tanımıyorsa: sorun modelde değil, giriş katmanında. Düzelt, tekrar dene.
- Tanıyor ama sahne seçimi zayıfsa: farkı `sistem/model-farklari.md`'ye yaz. Kural yeterince açık değilse kuralı düzelt; değilse modeli o işte kullanma.
- Kotası kısa klipte bile çok gidiyorsa: uzun videoyu o planla tek oturuşta çıkaramayabilirsin; not et.
