# Modeller ve araçlar arası farklar

Bütün modeller aynı klasörü açar, aynı kuralları okur. Ama her araç farklı bir dosya adına bakar ve her model aynı kurala aynı titizlikle uymaz. Bu dosya o farkların listesi.

## Hangi araç hangi giriş dosyasını okur

| Araç | Klasörü açınca baktığı dosya | Bizde ne var |
|---|---|---|
| Claude Code | `CLAUDE.md` | Tek satır: `@AGENTS.md` içe aktarır |
| Gemini CLI | `GEMINI.md` (ayarla başka ad da verilebilir) | Tek satır: `@AGENTS.md` |
| Antigravity | `AGENTS.md` ve kendi kural dosyaları | Doğrudan `AGENTS.md` |
| Codex | `AGENTS.md` | Doğrudan `AGENTS.md` |
| Başka bir araç | Kendi adı | O adla tek satırlık dosya aç |

Araçlar bu davranışı sürümden sürüme değiştirebiliyor. Tablo denenerek tutulur: her yeni sürümde `sistem/model-denemesi.md`'deki ilk mesajla doğrula.

Kural: yönlendirme dosyasına asla kural yazılmaz. Yazılırsa iki kaynak olur, biri eskir.

İsteğe bağlı: Claude Code tarifleri kendi `.claude/skills/` klasöründe arar. Bizim tarifler `skills/` altında ve `AGENTS.md` yerlerini söylüyor; yine de yerli keşif istenirse `.claude/skills` → `skills` sembolik bağlantısı açılabilir. Tarif kopyalanmaz.

## Görsel: modele göre değişmez

Eski düzende her modelin görsel üretim yolu farklıydı (kendi görsel modeli, MCP sunucusu, kredi bütçesi). Artık yok: her kare `araclar/sahne/` altındaki three.js koduyla çizilir. Model sadece `sahneler.json` yazar.

| | Claude | Gemini | GPT | Başka |
|---|---|---|---|---|
| Görseli kim çizer | Sahne motoru | Sahne motoru | Sahne motoru | Sahne motoru |
| Ne gerekir | Node, ffmpeg, Chromium | Aynı | Aynı | Aynı |
| Kredi | Yok | Yok | Yok | Yok |

Modelin görüntüye tek etkisi sahne seçimi: hangi cümlede hangi sahne, hangi kamera, hangi koordinat. Bunun kalitesi aşağıdaki kayıtlarla izlenir.

Modelin kendi görsel üretme yeteneği olsa bile kullanılmaz (`hafiza/kod-disi-gorsel-yok.md`). Ajan "bunu bir görselle daha iyi anlatırım" derse cevap aynı: dur, sor (`hafiza/sahne-yoksa-dur.md`).

## Kural titizliği ve sahne seçimi

Aynı kural her modelde aynı ciddiyetle uygulanmıyor; aynı kayda her model aynı sahneleri seçmiyor. Bunlar ancak denenerek görülür; görüldükçe buraya yazılır.

Kayıt biçimi:

```
### YYYY-AA-GG · <araç> · <video>
Gözlem: ...
Hangi kural: <dosya yolu>
Ne yapıldı: kural daha açık yazıldı / kontrol koda eklendi / sadece not
```

### 2026-11-12 · Codex · ofsayt deneme klibi
Gözlem: Kaynak kartını ofsayt kuralının anlatıldığı sahneye koydu ama sahneyi 1,6 saniye tuttu; kart okunmuyor.
Hangi kural: `hafiza/kaynak-ekranda.md`
Ne yapıldı: `araclar/sahne_kontrol.mjs` 2,5 saniyeden kısa kaynak kartını hata sayıyor. Model fark etmeksizin render başlamıyor.

### 2026-11-28 · Gemini CLI · pres videosu sahne listesi (deneme)
Gözlem: Taktik anlatılan bölümde `taktik` yerine her cümleye `yazi` sahnesi koydu; liste kurallara uygundu ama video slayt gibi oldu.
Hangi kural: `hafiza/konu-turleri.md`
Ne yapıldı: Nota "Ağırlıklı sahneler" sütunu eklendi; `skills/uzun-video` adım 5'e "her cümle için sor: sahada gösterilebilir mi?" yazıldı.

### 2026-12-03 · Claude Code · pres videosu
Gözlem: Taktik sahnelerinde kamerayı her sahnede üç kez oynattı.
Hangi kural: `hafiza/kamera-kurallari.md`
Ne yapıldı: Sahne kontrolü ikiden fazla kamera anahtarında uyarı veriyor. Uyarı ONAY 2'de kullanıcıya söyleniyor.

## Uyum

Model kalitesi ayrı, benim tarzımla modelin uyumu ayrı şey. Bir modelin sahne seçimini daha az sevmem o modelin kötü olduğunu göstermez. Karar her zaman aynı klibin yan yana karşılaştırmasıyla verilir: `sistem/model-denemesi.md`.
