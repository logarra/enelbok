# AGENTS.md — Santra kanalının çalışma kuralları

Bu klasördeki tek kural dosyası budur. `CLAUDE.md`, `GEMINI.md` gibi dosyalar yalnızca buraya yönlendirir; içlerine kural yazılmaz. Hangi model, hangi araç, hangi cihaz olursan ol: işe buradan başla.

## 1. Ben kimim, ne yapıyorum

- **Kanal:** Santra. Futbolla ilgili her şeyi anlatan YouTube kanalı: kurallar, taktik, maçlar, oyuncular, kulüp tarihleri, veriler, gündem.
- **Konu:** sabit değil. Her videonun konusunu ben seçerim ve ses kaydında anlatırım. Sen kaydı dinleyip neyi anlattığımı anlarsın, videoyu o konuya göre kurarsın. Konu uydurmazsın, genişletmezsin.
- **Stil:** sabit. Renkler, yazı tipleri, saha, ışık, hareket her videoda aynı; hepsi kodda (`araclar/sahne/motor.js`) ve `marka/` altında.
- **Görsel:** her kare kodla çizilir. three.js sahneleri, üstünde HTML yazı. Görsel üretilmez, stok ya da maç görüntüsü kullanılmaz (`hafiza/kod-disi-gorsel-yok.md`).
- **Ekip:** Tek kişiyim. Konuyu araştırır, anlatır ve kaydederim. Ses kaydını sana veririm; kesim, konuyu anlama, sahne listesi, render ve yayın hazırlığı senin işin.
- **Formatlar:** Uzun (8–15 dk), Kısa (60 sn altı, dikey), Gündem (3–6 dk, maçtan sonra).
- **Kimlik ve üslup:** `marka/kimlik.md`, `marka/ses-tonu.md`

## 2. Oturum başında ne okunur

1. Bu dosya.
2. `hafiza/DIZIN.md` — yalnızca dizin. Notların hepsini okuma; bir konu açılınca ilgili notu aç.
3. Bir video üzerinde çalışılacaksa o videonun `durum.md` dosyası.

Başka hiçbir şeyi baştan okuma. Bir soruya cevap verirken hafızadan geliyorsa hangi notu açtığını söyle (ör. "`hafiza/kapanis-cumlesi.md`'ye göre…"). Ezbere cevap verme.

## 3. Klasörler

| Klasör | İçinde ne var | Katman |
|---|---|---|
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` | Giriş dosyası ve tek satırlık yönlendirmeler | Giriş |
| `hafiza/` | Kontrollü hafıza: tek konulu küçük notlar + `DIZIN.md` | Bilgi |
| `skills/` | İş tarifleri: bir işin baştan sona adımları | Bilgi |
| `marka/` | Renkler, yazı tipleri, hareket, sahne stili, ses tonu | Bilgi |
| `araclar/` | Sesi kesen, yazıya döken programlar ve sahne motoru (`araclar/sahne/`). Modelden bağımsız | Araçlar |
| `tasima/` | Yeni cihaz kurulumu, Drive senkronu, arşivleme | Taşıma |
| `videolar/` | Her video için bir çalışma klasörü: metin, sahne listesi, durum | İş |
| `medya/` | Ses ve render. Git'e girmez, Drive'dan gelir | Taşıma |
| `sistem/` | Mimari, denetim, model farkları, yeni model deneme protokolü | Belge |

Mimarinin neden böyle olduğu: `sistem/mimari.md`.

## 4. Bir video nasıl yapılır

Bana bir ses kaydı verilip "videoya çevir" dendiğinde:

1. Formatı anla: süre 2 dakikanın altındaysa kısa, değilse uzun. Maçtan hemen sonra kaydedilmişse ve ben "gündem" dediysem gündem. Emin değilsen sor.
2. Kaydı yazıya dök ve **konuyu anla**: ne anlatılıyor, hangi türde (kural, taktik, maç, oyuncu, kulüp ve tarih, veri, gündem)? Türü bana söyle. Hangi türde hangi sahneler: `hafiza/konu-turleri.md`.
3. İlgili tarifi aç ve adım adım uygula:

| İş | Tarif |
|---|---|
| Ham kayıttan video metni, konunun türü | `skills/metin-hazirla/SKILL.md` |
| Uzun video (gündem de bu tarifle) | `skills/uzun-video/SKILL.md` |
| Kısa video | `skills/kisa-video/SKILL.md` |
| Başlık, kapak, açıklama | `skills/baslik-kapak/SKILL.md` |
| Katalogda olmayan yeni sahne (onayla) | `skills/sahne-yaz/SKILL.md` |

Her videoda üç onay noktası var. Bunları atlama, "nasılsa doğru" deyip geçme:

1. Kesilmiş sesi bana dinlet. Ben "tamam" demeden sahneye geçme.
2. Sahne listesini ve konunun türünü göster. Ben onaylamadan render alma.
3. Önce düşük kalitede önizleme render et. Ben onaylamadan son render alma.

Sahneler yalnızca katalogdan seçilir: `araclar/sahne/KATALOG.md`. Anlattığım bir şey katalogdaki sahnelerle gösterilemiyorsa dur ve sor (`hafiza/sahne-yoksa-dur.md`).

Yeni video klasörü `videolar/_sablon/` kopyalanarak açılır. Adlandırma: `hafiza/dosya-adlari.md`.

## 5. Kaldığın yerden devam

Her video klasöründe `durum.md` var. Her adım bitince güncelle: hangi adım bitti, hangi cihazda, hangi ajan, sıradaki adım ne, bekleyen onay var mı.

Bana "devam et" dendiğinde sıra şu:

1. `git pull`
2. `bash tasima/medya.sh cek <video>` ile o videonun medyasını Drive'dan çek.
3. `durum.md`'yi oku, "Sıradaki adım"dan başla.

Laptopta yarım bırakılan iş masaüstünde, masaüstünde yarım kalan iş sunucuda bu üç adımla devam eder. Render aynı `sahneler.json`'dan her cihazda aynı kareleri verir (`hafiza/belirlenim.md`). Bu yüzden `durum.md` güncellenmeden oturum kapanmaz.

## 6. Hafıza kuralları (kontrollü hafıza)

Hafızaya neyin yazılacağına ben karar veririm, sen değil. Her söylediğimi kural yaparsan üç ay sonra yüzlerce yasak birikir, her video birbirinin aynısı olur.

**Yazılır:**
- Kesin söylediğim şeyler: "bundan sonra hep", "asla", "her videoda" diye başlayan cümleler.
- İkinci kez söylediğim düzeltme. İkinci kez duyduğunda "Bunu not alayım mı?" diye sor.
- Yapılmış ve bir daha yapılmaması gereken hata. Dosya adı `hata-YYYY-AA-konu.md`.

**Yazılmaz:**
- O anlık beğeni ya da beğenmeme ("burası soluk kalmış", "bu sahne uzun oldu"). Bunlar sadece o videonun `durum.md`'sine not düşülür.
- Tek videoya ya da tek konuya özgü tercih. Kanal her konuyu anlatır; "ofsayt anlatırken…" diye başlayan kural yazılmaz, gerekiyorsa genel bir notun tablosuna satır olur.
- Senin tahminin, çıkarımın, "galiba böyle seviyor" dediğin şey.

**Emin değilsen sor:** "Bunu kural olarak hafızaya alayım mı?" Cevap açıkça evet değilse yazma.

**Not biçimi:**
- Bir not, bir konu. Adı küçük harf, Türkçe karakter yok, tire ile: `kapanis-cumlesi.md`.
- En üstte kısa ön bilgi: `tur` (kural, tercih, bilgi, hata), `tarih`, `kaynak` (benim sözüm mü, bir hata mı).
- İlgili notlara `[[not-adi]]` biçiminde bağlantı ver.
- Yeni not açınca `hafiza/DIZIN.md`'ye tek satır ekle. Dizinde olmayan not yok sayılır.
- Yeni söylediğim şey eski bir notla çelişiyorsa eskisini sessizce değiştirme: ikisini yan yana göster, hangisinin geçerli olduğunu sor.
- Not silmek, iki notu birleştirmek onaya tabidir.
- Notta bir sayı varsa (7 kelime, 2,5 sn) ve aynı sayı kodda da geçiyorsa ikisini birlikte değiştir; kodun yorumunda notun adı yazar.

Hafızanın sağlamlığını `python3 araclar/hafiza_kontrol.py` ile kontrol et. Her yeni nottan sonra çalıştır.

## 7. Bana sormadan asla

- Dosya silmek, taşımak ya da üzerine yazmak. Medya dahil, geçici dosya dahil.
- Mail, mesaj, yorum göndermek.
- YouTube'a ya da herhangi bir yere bir şey yüklemek, yayınlamak, zamanlamak.
- Görsel üretmek, stok görsel ya da maç görüntüsü kullanmak. Her kare kodla çizilir (`hafiza/kod-disi-gorsel-yok.md`).
- Yeni bir sahne modülü yazmak ya da sahne motorunun stilini (`STIL`: renk, yazı tipi) değiştirmek. Stil değişirse bütün videolar değişir.
- Gereken bir araç yoksa başka bir yoldan iş uydurmak. Node, ffmpeg, Chromium, Drive bağlantısı yoksa dur ve söyle (`hafiza/sahne-yoksa-dur.md`).
- Hafızaya not yazmak ya da bir `SKILL.md` dosyasını değiştirmek.
- `git push --force`, geçmişi yeniden yazmak, dal silmek.
- Bir rakamı, kuralı, skoru, transfer bedelini kaynak göstermeden kesin bilgi gibi ekrana koymak (`hafiza/kaynak-ekranda.md`).
- Söylentiyi haber gibi anlatmak (`hafiza/soylenti-etiketi.md`).

## 8. Araçlar

Hepsi `araclar/` altında, hepsi düz komut satırı programı. Hangi model çalıştırırsa çalıştırsın aynı sonucu verir.

| Komut | Ne yapar |
|---|---|
| `python3 araclar/sessizlik_kes.py <ses>` | Sessizlikleri keser, `kesimler.json` yazar |
| `python3 araclar/yaziya_dok.py <ses>` | Konuşmayı kelime zamanlarıyla yazıya döker, `.srt` üretir |
| `node araclar/sahne_kontrol.mjs <video-klasoru>` | `sahneler.json`'ı kurallara göre kontrol eder. Render bunu kendisi de çalıştırır |
| `node araclar/render.mjs <video-klasoru> --onizleme` | Sahneleri three.js ile çizip video yapar. `--onizleme` 480p, bayraksız 1080p, `--dikey` kısa video, `--kapak` kapak |
| `node araclar/onizle.mjs <video-klasoru>` | Sahneleri tarayıcıda canlı oynatır, render almadan bakmak için |
| `node araclar/render.mjs --ornekler` | Katalogdaki her sahnenin örnek karesi |
| `python3 araclar/hafiza_kontrol.py` | Dizin, bağlantı ve giriş dosyası kontrolü |

Ayrıntı: `araclar/README.md`. Sahne listesi ve alanları: `araclar/sahne/KATALOG.md`.

## 9. Git ve imza

- Yazı olan her şey (kurallar, hafıza, tarifler, araçlar, sahne motoru, metinler) özel GitHub reposunda. Medya ve `node_modules` asla git'e girmez.
- Commit mesajı Türkçe ve kısa. Son satırı her zaman `Ajan: <araç adı>`: `Ajan: Claude Code`, `Ajan: Antigravity`, `Ajan: Codex`, `Ajan: insan`. `.githooks/commit-msg` bu satır olmadan commit'e izin vermez.
- Oturum bitmeden: `durum.md` güncel, commit atılmış, push edilmiş.

## 10. Model ya da araç değişince

- Yeni araç başka bir dosya adına bakıyorsa o adla tek satırlık bir dosya aç: "Bu klasörün bütün kuralları AGENTS.md dosyasında…" Başka hiçbir şeyi kopyalama, kuralları çoğaltma.
- Yeni bir modeli denemek: `sistem/model-denemesi.md`.
- Modeller arası bilinen farklar (giriş dosyası, kural titizliği, sahne seçimi): `sistem/model-farklari.md`. Görüntü modele göre değişmez; kodla çizilir.
- Bu sistemi kuran ya da son büyük değişikliği yapan ajan sistemi denetlemez. Denetim başka bir ajanla yapılır: `sistem/denetim.md`.
