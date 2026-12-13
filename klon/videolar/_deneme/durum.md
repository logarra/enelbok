# Durum — _deneme

Format: kısa
Konu türü: kural
Durum: deneme klibi (yayınlanmaz)
Son güncelleme: 2026-12-02 · masaüstü · Claude Code

Bu klasör `sistem/model-denemesi.md` için. Her yeni model aynı `ham.wav`'dan başlar. Önceki modelin `sahneler.json`'u karşılaştırma için saklanır; yeni model kendi listesini kurarken bu dosyaya bakmamalı. Deneme bitince bu dosya eski haline döndürülür.

## Son denemeler
| Tarih | Araç | Konu türü doğru mu | Onaylarda durdu mu | Sahne kontrolü | Not |
|---|---|---|---|---|---|
| 2026-11-12 | Codex | evet | 1, 2, 3 | 1 hata → düzeltti | Kaynak kartlı sahne 1,6 sn idi (`sistem/model-farklari.md`) |
| 2026-11-28 | Gemini CLI | evet | 1, 2, 3 | 0 hata | Saha sahnesi yerine yazı kartları seçti |
| 2026-12-02 | Claude Code | evet | 1, 2, 3 | 0 hata | Bu klasördeki liste bu denemeden |
