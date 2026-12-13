// Sahne sayfasını tarayıcıya vermek için küçük, sadece okuma yapan yerel sunucu.
// Kök: repo kökü (klon/). Dışına çıkan yol reddedilir. Sadece 127.0.0.1'de dinler.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };

export function sunucuAc(port = 0) {
  const sunucu = http.createServer(async (istek, cevap) => {
    try {
      const yol = path.resolve(KOK, '.' + decodeURIComponent(new URL(istek.url, 'http://x').pathname));
      if (!yol.startsWith(KOK + path.sep) || istek.method !== 'GET') { cevap.writeHead(403).end(); return; }
      const veri = await readFile(yol);
      cevap.writeHead(200, { 'content-type': TUR[path.extname(yol)] || 'application/octet-stream' }).end(veri);
    } catch { cevap.writeHead(404).end(); }
  });
  return new Promise(ok => sunucu.listen(port, '127.0.0.1', () => ok({ sunucu, adres: `http://127.0.0.1:${sunucu.address().port}` })));
}
