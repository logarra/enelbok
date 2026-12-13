---
tur: hata
tarih: 2026-11-19
kaynak: kullanıcının fark etmesi
---
# Hata: Kökçük altyazısı düğmelerin altına girdi

**Ne oldu:** "Çorap" Kökçük'ünde altyazı üç satıra çıktı, son satır YouTube'un açıklama alanının altında kaldı. Telefonda okunmuyordu.

**Neden oldu:** Kısa video tarifinde güvenli alan tanımlı değildi; render yatay videonun altyazı ayarını kullandı.

**Bir daha olmaması için ne değişti:**
- Güvenli alan kuralı yazıldı: [[kisa-guvenli-alan]].
- `araclar/render.py` dikey videoda altyazıyı güvenli alana sığdırıyor, sığmazsa uyarı veriyor.
- `skills/kisa-video/SKILL.md` önizleme adımında telefonda izleme kontrolü eklendi.
