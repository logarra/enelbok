---
name: sahne-yaz
description: Santra'nın sahne kataloğuna yeni bir three.js sahne modülü ekler. Yalnızca kullanıcı açıkça onay verdikten sonra, anlatılan bir şey mevcut on sahneyle gösterilemediğinde kullanılır. Stil (renk, yazı, hareket, saha) değişmez; yeni sahne aynı motoru ve aynı yardımcıları kullanır.
---

# Yeni sahne yazmak

**Ne zaman:** bir video hazırlanırken bir cümle katalogdaki hiçbir sahneyle gösterilemedi, kullanıcıya söylendi ve kullanıcı "yeni sahne yaz" dedi (hafıza: `sahne-yoksa-dur`). Onay olmadan bu tarif açılmaz.

**Girdi:** gösterilemeyen cümle, kullanıcının istediği görüntü.
**Çıktı:** `araclar/sahne/sahneler/<ad>.js`, `katalog.js`'te bir satır, `KATALOG.md`'de bir bölüm, örnek kare.

## 1. Önce tasarla, sonra yaz
Kullanıcıya üç şey göster ve onay al:
- Sahnenin adı: kısa, küçük harf, Türkçe karakter yok (`ceza`, `harita`, `pas-agi` değil `pasagi`).
- Alanları: hangileri gerekli, hangileri seçenekli.
- Bir cümlelik ne yaptığı ve hangi konu türlerinde işe yarayacağı.

Tek videoya özgü değil, başka konularda da kullanılabilecek biçimde tasarla. "Ofsayt pozisyonu 3" bir sahne değil, `saha3d`'ye verilecek bir veridir.

## 2. Modülü yaz
`araclar/sahne/sahneler/<ad>.js`. Var olan sahnelerden birini örnek al (`yazi.js` en kısası, `saha3d.js` en kapsamlısı). Her modül iki şey dışa verir:

```js
export const bilgi = { ad, ne, gerekli: [...], secenekli: [...], ornek: { tur: '<ad>', bas: 0, son: 5, ... } };
export function kur(ctx, s, sure) {
  // sahneyi bir kez kur: ctx.sahne3 (three.js sahnesi), ctx.kamera, ctx.kat (HTML yazı katmanı)
  return t => { /* t saniyesindeki kareyi ayarla */ };
}
```

Kurallar:
- Renkler yalnızca `STIL.renk`'ten. Yeni renk yok (`marka/renkler.md`).
- Yazılar `yazi()` ve `px()` ile; sınıflar `sm-b` (başlık) ve `sm-g` (gövde). Yeni yazı tipi yok (`marka/yazi.md`).
- Saha gerekiyorsa `sahaKur()`, oyuncu `piyonKur()`, top `topKur()`, ok `okKur()`, kamera `kameraYolu()`. Kendi sahanı çizme (`marka/sahne-stili.md`).
- Hareket `yumusak`, `cikis`, `ara` ile (`marka/hareket.md`).
- Kare yalnızca `t`'ye bağlı. `Math.random()`, `Date.now()`, `performance.now()` yok; gerekiyorsa `rastgele(tohum)` (hafıza: `belirlenim`).
- Ağdan bir şey çekme. Doku gerekiyorsa canvas ile çiz.
- Kullanıcının yazdığı metni `innerHTML` ile değil `textContent` ile koy (`yazi()` bunu yapar).
- Dikey kadrajı düşün: `ctx.dikey` doğruysa kamerayı geri çek, yazıyı güvenli alana al (hafıza: `kisa-guvenli-alan`).

## 3. Kataloğa ekle
- `araclar/sahne/katalog.js`: `import * as <ad> from './sahneler/<ad>.js'` ve `KATALOG`'a ekle.
- `araclar/sahne/KATALOG.md`: `## \`<ad>\`` başlıklı bölüm; alan tablosu ve "Hangi konularda".
- Kendi kuralı varsa (ör. en fazla kaç öğe) `araclar/sahne_kontrol.mjs`'e ekle.

```bash
node araclar/sahne_kontrol.mjs --katalog
```

## 4. Bak
```bash
node araclar/render.mjs --ornekler
```
`medya/_ornekler/<ad>.png`'ye bak. Yatayda ve `--dikey` ile. Sahneyi kullanıcıya göster: diğer sahnelerin yanına koyunca aynı kanalın sahnesi gibi duruyor mu?

Aynı kareyi iki kez render et ve karşılaştır; farklıysa sahne belirli değil, düzelt.

## 5. Kapat
- `hafiza/konu-turleri.md`'deki tabloya eklemek bir hafıza değişikliğidir: sor.
- Commit: `Sahne: <ad> eklendi`. Son satırı `Ajan: …`.
- Sahneyi yazan ajan bir sonraki denetimi yapmaz (`sistem/denetim.md`).
