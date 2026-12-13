---
tur: kural
tarih: 2026-09-02
kaynak: kullanıcının sözü — "Rakam ya da kural söylüyorsam kaynağı ekranda olacak, istisnası yok."
---
# Rakam, kural, tarih söylüyorsam kaynağı ekranda

Kanalın en önemli kuralı. Bir rakam, bir kural maddesi, bir tarih, bir transfer bedeli, bir maç sonucu söyleniyorsa ekranda kaynağıyla görünür. Yorum kaynak almaz: [[tarafsizlik]].

**Kaynak kartı:**
- Sağ altta; gece zemin, solunda projektör sarısı çizgi, üstünde küçük "Kaynak" yazısı. Dikey videoda yeri farklı: [[kisa-guvenli-alan]].
- Biçim: `Kaynak adı · bölüm ya da tarih`. Ör. `IFAB Oyun Kuralları 2025/26 · Kural 11`, `UEFA maç raporu · 14 Mayıs 2025`.
- En az 2,5 saniye ekranda kalır. Daha kısa kart okunmaz. `sahne_kontrol.mjs` daha kısa kartı hata sayar; bu, sahnenin süresini de en aza bağlar: [[tempo]].
- Aynı bilgi için iki kaynak farklı söylüyorsa ikisi de yazılır: [[emin-degilsek-soyle]].
- Tarih ve sayı biçimi: [[tarih-ve-skor-bicimi]].

**Metinde:** bilginin geçtiği cümlenin sonuna `[KAYNAK: ...]` işareti konur. Sahne listesi kurulurken bu işaretler o cümleye denk gelen sahnenin `kaynak` alanına geçer.

**Sahnelere göre:**
- `istatistik` ve `skor` sahnesinde kaynak zorunlu alan; boşsa kontrol durdurur: [[istatistik-grafikleri]].
- `oyuncu` sahnesinde istatistik satırı varsa kaynak yazılır: [[oyuncu-gosterimi]].
- Kural anlatılan `saha3d` sahnesinde kural maddesi kaynak kartına yazılır.
- Gösterim için uydurulmuş örnek veri "Örnek veri · gösterim amaçlı" diye yazılır. Örnek veri gerçek gibi sunulmaz.

**Kaynak bulunamazsa:** bilgi metinden çıkar ya da "kesin değil" diye söylenir. Kaynaksız rakam render'a giremez. Hangi kaynağa güvenilir: [[guvenilir-kaynaklar]]. Söylentiler: [[soylenti-etiketi]].

Hangi konu türünde ne kadar kaynak kartı çıkar: [[konu-turleri]]. Ekrandaki yazının geri kalanı: [[ekran-yazisi]].
Bu kural yüzünden yapılmış hata: [[hata-2026-11-skor-yanlis]]
