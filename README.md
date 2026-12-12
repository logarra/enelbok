# Opel Astra J Sedan 3D

2017 model Opel Astra J Sedan (1.6 Ecotec 115 PS, 5 ileri manuel, Edition / Edition Plus) için telefonda açılan, etkileşimli 3D inceleme sayfası.

`index.html` dosyasını bir web sunucusundan aç (`astra.glb` ve `engine.glb` aynı klasörde olmalı; three.js CDN'den yüklenir).

- Gerçek 3D araç modeli; renk seçimi, farlar
- Animasyonlu 4 kapı, bagaj kapağı ve kaput (kaput modelden ayrıldı)
- Kaput altında gerçek Astra J motor bölümü taraması
- İç mekân (tavan kesik), sürücü koltuğu bakışı, manuel vites kolu ve 3 pedal
- Şasi / süspansiyon şeması, röntgen (saydam kasa), patlatılmış görünüm
- Parçaya dokun → bilgi kartı; "Bilgi" → teknik veri ve donanım listesi

## 3D model kaynakları
- Araç: "Opel Astra J Sedan", koelkastasbers — Sketchfab, Free Standard lisansı
  https://sketchfab.com/3d-models/opel-astra-j-sedan-0c7a50857f8b4302b290a0654f8b2bc7
  (Yükleyene göre bir GTA San Andreas modundan uyarlanmıştır.)
- Motor bölümü: "Opel Astra J 2013 1.4T hb engine scan", hakane — Sketchfab, CC BY 4.0
  https://sketchfab.com/3d-models/opel-astra-j-2013-14t-hb-engine-scan-d5248f42af86454fbc6619ed66424e35
  (Küçültüldü, sıkıştırıldı ve araca yerleştirildi.)

## 3+1 Amerikan Evi (ev.html)

`ev.html`: three.js ile tek katlı, 3+1 Amerikan ranch evinin içinde birinci şahıs gezinti. Animasyon filmi / masal kitabı tarzı: altın saat güneşi ve pencere ışık hüzmeleri, lavanta tonlu gölgeler, yuvarlak hatlı mobilyalar, pastel renkler. Model dosyası yok; ev, mobilyalar ve dokular kodla üretilir.

- Telefonda sol başparmak sanal joystick (yürü), sağ başparmak bakış; masaüstünde WASD + sürükle
- Mini harita (dokun → ışınlan), oda listesi, gece/gündüz, kuş bakışı kat planı
- Mobil optimizasyon: malzeme başına birleştirilmiş geometri (~22 draw call), bir kez hesaplanan gölge haritası, oyuncuyu izleyen 3 nokta ışıklık havuz, sadece değişiklikte render, FPS'e göre uyarlanan çözünürlük
