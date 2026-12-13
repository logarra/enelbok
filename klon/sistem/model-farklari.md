# Modeller ve araçlar arası farklar

Bütün modeller aynı klasörü açar, aynı kuralları okur. Ama her araç farklı bir dosya adına bakar, her modelin görsel üretim yolu farklıdır ve her model aynı kurala aynı titizlikle uymaz. Bu dosya o farkların listesi.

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

## Görsel üretim yolu

Görsel üretim modele göre değişen tek iş. Tarif "görsel üret" der; nasıl üretileceği burada yazar.

| Model ailesi | Kendi görsel modeli | Yol |
|---|---|---|
| Claude | Yok | Görsel üretim MCP sunucusu. Yoksa başka bir modelin komut satırı aracı üzerinden |
| Gemini | Var | Kendi görsel modeli ya da aynı MCP sunucusu |
| GPT | Var | Kendi görsel modeli ya da aynı MCP sunucusu |

Hangi yol kullanılırsa kullanılsın:
- Prompt kalıpları aynı: `marka/gorsel-promptlari.md`.
- Bütçe aynı: `hafiza/gorsel-kredi-butcesi.md`. Krediler `araclar/kredi.py` ile kaydedilir.
- Araç bağlı değilse başka bir şeyle üretmeye kalkılmaz: `hafiza/gorsel-araci-yoksa-dur.md`.

Yeni bir modele geçen için: eski modelin kendi görsel modeli vardı, yenisinin yoksa bu tablo ilk gün halledilir. Zor değil: ajana "komut satırından şu araca bağlan" demek yeter.

## Kural titizliği

Aynı kural her modelde aynı ciddiyetle uygulanmıyor. Bir modelin dikkatle yaptığını öteki atlayabiliyor ya da tersi. Bunlar ancak denenerek görülür; görüldükçe buraya yazılır.

Kayıt biçimi:

```
### YYYY-AA-GG · <araç> · <video>
Gözlem: ...
Hangi kural: <dosya yolu>
Ne yapıldı: kural daha açık yazıldı / tarife kontrol adımı eklendi / sadece not
```

### 2026-12-05 · Codex · Kökçük deneme klibi (örnek kayıt)
Gözlem: Kaynak kartı sahnesini sahne listesine koydu ama süresini 0,4 saniye verdi; okunmuyor.
Hangi kural: `hafiza/kaynak-ekranda.md`
Ne yapıldı: Nota "en az 2,5 saniye" eklendi; `araclar/render.py` 2,5 saniyeden kısa kaynak kartında uyarı veriyor.

## Uyum

Model kalitesi ayrı, benim tarzımla modelin uyumu ayrı şey. Bir modelin çıktısını daha az sevmem o modelin kötü olduğunu göstermez; tarzımı öteki daha iyi yansıtıyor olabilir. Karar her zaman aynı klibin yan yana karşılaştırmasıyla verilir: `sistem/model-denemesi.md`.
