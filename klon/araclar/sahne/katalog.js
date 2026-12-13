// Sahne kataloğu: render ve kontrol araçları sahne türlerini buradan bulur.
// Yeni sahne eklemek: skills/sahne-yaz/SKILL.md (onaya tabi). KATALOG.md ile aynı kalmalı.
import * as baslik from './sahneler/baslik.js';
import * as yazi from './sahneler/yazi.js';
import * as saha3d from './sahneler/saha3d.js';
import * as taktik from './sahneler/taktik.js';
import * as istatistik from './sahneler/istatistik.js';
import * as skor from './sahneler/skor.js';
import * as oyuncu from './sahneler/oyuncu.js';
import * as zaman from './sahneler/zaman.js';
import * as kapanis from './sahneler/kapanis.js';
import * as kapak from './sahneler/kapak.js';

export const KATALOG = { baslik, yazi, saha3d, taktik, istatistik, skor, oyuncu, zaman, kapanis, kapak };
