#!/usr/bin/env bash
# kare_azalt.sh — Saniyede 10 kare alınmış JPG karelerini saniyede 4 (ya da 3) kareye indirir.
#
# Termux'ta çalıştır:   bash kare_azalt.sh
# Tarayıcıda bir arayüz açılır (http://127.0.0.1:8765). Oradan:
#   1. Drive'a giriş yap (bir kez)  2. Tara ve planla  3. Planı gör, onayla, sil
#
# Nasıl seçiyor: her kare numarasından zamanı hesaplar (numara ÷ 10 = saniye),
# zamanı hedef hıza göre dilimlere böler (4 kare/sn → 0,25 sn'lik dilimler) ve
# her dilimdeki İLK MEVCUT kareyi tutar, gerisini siler. Arada silinmiş/eksik bir
# kare varsa o numara atlanır; o dilimin karesi yoksa dilimdeki bir sonraki kare tutulur.
# İki kez çalıştırmak zarar vermez: ikinci turda silinecek bir şey kalmaz.
#
# Drive'da silinen dosyalar çöp kutusuna gider (30 gün geri alınabilir).
# Telefondaki klasörde silinen dosyalar kalıcı olarak silinir.
#
# Drive'da silmek için giriş şart (herkese açık link sadece görme/indirme izni verir).
# Girişte "sign-in rate limit / oturum açma sınırı" hatası çıkarsa: o sınır rclone'un
# herkesin ortak kullandığı Google anahtarına konuyor. Arayüzdeki "Kendi anahtarınla bağlan"
# bölümünden kendi ücretsiz Google anahtarınla giriş yap; adımlar orada yazıyor.
set -euo pipefail

# ---------- Ayarlar (arayüzden de değiştirilebilir) ----------
KLASOR_ID="${KLASOR_ID:-1ANhW7uPh0yGBLft7ycWTmBUjjplU8yu5}"     # Drive klasörü
ON_EK="${ON_EK:-Screenrecorder-2026-12-18-09-4_253713e1ed_}"   # dosya adının sabit başı; sonu _000001.jpg …
KAYNAK_FPS="${KAYNAK_FPS:-10}"                                 # kareler saniyede kaç alınmış
HEDEF_FPS="${HEDEF_FPS:-4}"                                    # saniyede kaç kare kalsın
REMOTE="${REMOTE:-kare_drive}"                                 # rclone'daki Drive bağlantısının adı
PORT="${PORT:-8765}"                                           # arayüzün portu
YEREL_KLASOR="${YEREL_KLASOR:-}"                               # telefondaki klasör (istersen)
# -------------------------------------------------------------

kur() { # komut paket
  command -v "$1" >/dev/null 2>&1 && return 0
  if command -v pkg >/dev/null 2>&1; then
    echo "→ $2 kuruluyor…"
    pkg install -y "$2" || { echo "Kurulamadı. Önce 'pkg update' çalıştırıp tekrar dene."; exit 1; }
  fi
}
kur python3 python
kur rclone rclone
command -v python3 >/dev/null 2>&1 || { echo "python3 bulunamadı."; exit 1; }
command -v rclone >/dev/null 2>&1 || echo "Uyarı: rclone yok; yalnızca telefondaki klasör modu çalışır."

PY="$(mktemp "${TMPDIR:-/tmp}/kare_azalt.XXXXXX")"
bitir() {
  rm -f "$PY"
  command -v termux-wake-unlock >/dev/null 2>&1 && termux-wake-unlock || true
}
trap bitir EXIT
trap 'exit 130' INT TERM HUP

cat > "$PY" <<'PYEOF'
# -*- coding: utf-8 -*-
import json, os, re, sys, time, shutil, secrets, threading, subprocess
from collections import Counter
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

def ortam(ad, vars_):
    return os.environ.get(ad) or vars_

AYAR = {
    'klasor': ortam('KLASOR_ID', ''),
    'yerel': ortam('YEREL_KLASOR', ''),
    'on_ek': ortam('ON_EK', ''),
    'kaynak_fps': int(ortam('KAYNAK_FPS', '10')),
    'hedef_fps': int(ortam('HEDEF_FPS', '4')),
    'remote': ortam('REMOTE', 'kare_drive'),
    'port': int(ortam('PORT', '8765')),
    'kayit': os.path.expanduser(ortam('KAYIT_KLASORU', '~/kare_azalt')),
}
ANAHTAR = secrets.token_urlsafe(18)
KILIT = threading.Lock()
DUR = threading.Event()
MESGUL = ('giris', 'taraniyor', 'siliniyor', 'dogrulaniyor')
D = {'asama': 'hazir', 'mesaj': '', 'plan': None, 'ilerleme': None, 'son': None, 'log': [],
     'drive': {'rclone': bool(shutil.which('rclone')), 'bagli': False, 'url': None}}
PLAN = {}          # sunucuda kalır: silinecek dosya adları
ISLEM = [None]     # çalışan rclone süreci


class Hata(Exception):
    pass


def guncelle(**k):
    with KILIT:
        D.update(k)


def logla(s):
    s = str(s).rstrip()
    if s:
        with KILIT:
            D['log'].append(s[-300:])
            del D['log'][:-80]


def tarayici(url):
    for k in ('termux-open-url', 'xdg-open'):
        if shutil.which(k):
            try:
                subprocess.Popen([k, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except OSError:
                continue
            return


def son_satirlar(s, n=3):
    return ' | '.join([x.strip() for x in s.strip().splitlines() if x.strip()][-n:])


# ---------- Drive (rclone) ----------
def drive(yer):
    return [AYAR['remote'] + ':', '--drive-root-folder-id', yer]


def drive_ayari():
    if not shutil.which('rclone'):
        return None
    try:
        r = subprocess.run(['rclone', 'config', 'dump'], capture_output=True, text=True, timeout=60)
        return (json.loads(r.stdout or '{}') or {}).get(AYAR['remote'])
    except Exception:
        return None


def drive_bagli():
    b = drive_ayari()
    return bool(b) and (b.get('type') != 'drive' or bool(b.get('token')))


def klasor_id(s):
    s = (s or '').strip()
    m = re.search(r'/folders/([A-Za-z0-9_-]{10,})', s) or re.search(r'[?&]id=([A-Za-z0-9_-]{10,})', s)
    if m:
        return m.group(1)
    if re.fullmatch(r'[A-Za-z0-9_-]{10,}', s):
        return s
    raise Hata('Drive klasör bağlantısı ya da kimliği anlaşılamadı.')


def kendi_anahtar():
    b = drive_ayari()
    return bool(b and b.get('client_id'))


def giris(cid='', csec=''):
    try:
        if drive_bagli() and not cid:
            with KILIT:
                D['drive']['bagli'] = True
            guncelle(asama='hazir', mesaj='Drive zaten bağlı.')
            return
        b = drive_ayari()
        if b and b.get('type') == 'drive' and (cid or not b.get('token')):
            # yarım kalmış giriş ya da kendi anahtarıyla yeniden bağlanma: eski kaydı kaldır
            subprocess.run(['rclone', 'config', 'delete', AYAR['remote']], capture_output=True, timeout=60)
        with KILIT:
            D['drive'].update(bagli=False, kendi=bool(cid))
        komut = ['rclone', 'config', 'create', AYAR['remote'], 'drive', 'scope=drive']
        if cid:
            komut += ['client_id=' + cid, 'client_secret=' + csec]
        p = subprocess.Popen(komut,
                             stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                             text=True, bufsize=1, encoding='utf-8', errors='replace')
        ISLEM[0] = p
        for satir in p.stdout:
            logla(satir)
            m = re.search(r'https?://(?:127\.0\.0\.1|localhost):53682/auth\S*', satir)
            if m and not D['drive']['url']:
                with KILIT:
                    D['drive']['url'] = m.group(0)
                tarayici(m.group(0))
        p.wait()
        ISLEM[0] = None
        bagli = drive_bagli()
        with KILIT:
            D['drive'].update(bagli=bagli, url=None, kendi=kendi_anahtar())
        if bagli:
            guncelle(asama='hazir', mesaj="Drive bağlandı. Şimdi 'Tara ve planla'ya bas.")
        elif DUR.is_set():
            guncelle(asama='hazir', mesaj='Giriş iptal edildi.' + ('' if cid else ' Google "oturum açma sınırı" dediyse aşağıdaki "Kendi anahtarınla bağlan" bölümünü kullan.'))
        else:
            guncelle(asama='hata', mesaj='Drive girişi tamamlanmadı. Google sınır hatası verdiyse "Kendi anahtarınla bağlan" bölümünü kullan.')
    except Exception as e:
        ISLEM[0] = None
        with KILIT:
            D['drive']['url'] = None
        guncelle(asama='hata', mesaj='Drive girişi başarısız: %s' % e)


# ---------- Plan ----------
RX = re.compile(r'^(.*_)(\d+)\.jpe?g$', re.I)


def araliklar(nolar):
    out, i = [], 0
    while i < len(nolar):
        j = i
        while j + 1 < len(nolar) and nolar[j + 1] == nolar[j] + 1:
            j += 1
        out.append('%06d' % nolar[i] if i == j else '%06d–%06d' % (nolar[i], nolar[j]))
        i = j + 1
    return out


def planla(adlar, on_ek, kfps, hfps):
    """Her 1/hfps saniyelik dilimde ilk mevcut kareyi tutar. (sonuç, silinecek adlar) döner."""
    onekler, kare, diger, cift = Counter(), {}, 0, 0
    for a in adlar:
        m = RX.match(a)
        if not m:
            diger += 1
            continue
        onekler[m.group(1)] += 1
        if on_ek and m.group(1) != on_ek:
            diger += 1
            continue
        no = int(m.group(2))
        if no in kare:          # aynı numara iki kez: ikincisine dokunma
            cift += 1
            diger += 1
            continue
        kare[no] = a
    s = {'onekler': onekler.most_common(6), 'diger': diger, 'cift': cift, 'bulunan': len(kare),
         'kalacak': 0, 'silinecek': 0, 'eksik_sayi': 0, 'eksik': [], 'engel': None}
    if not kare:
        s['engel'] = 'Bu ön ekle biten .jpg/.jpeg kare bulunamadı.'
        return s, []
    if not on_ek and len(onekler) > 1:
        s['engel'] = 'Klasörde birden çok kaydın kareleri var. Karışmasın diye bir ön ek seç.'
        return s, []
    nolar = sorted(kare)
    taban = 0 if nolar[0] == 0 else 1
    tut, sil, dolu = [], [], set()
    for no in nolar:
        dilim = (no - taban) * hfps // kfps
        (sil if dilim in dolu else tut).append(no)
        dolu.add(dilim)
    eksik = sorted(set(range(taban, nolar[-1] + 1)) - set(nolar))
    son_dilim = (nolar[-1] - taban) * hfps // kfps
    s.update(kalacak=len(tut), silinecek=len(sil), ilk=nolar[0], son=nolar[-1],
             eksik_sayi=len(eksik), eksik=araliklar(eksik)[:60], bos_dilim=son_dilim + 1 - len(dolu),
             sure=round((nolar[-1] - taban + 1) / kfps, 1), ornek_kalan=tut[:12], ornek_silinen=sil[:12])
    return s, [kare[n] for n in sil]


def listele(kaynak, yer):
    if kaynak == 'drive':
        if not shutil.which('rclone'):
            raise Hata('rclone kurulu değil.')
        if not drive_bagli():
            raise Hata("Önce Drive'a giriş yap.")
        r = subprocess.run(['rclone', 'lsf', *drive(yer), '--files-only', '--max-depth', '1'],
                           capture_output=True, text=True, timeout=1800, encoding='utf-8', errors='replace')
        if r.returncode:
            ek = ''
            if re.search(r'rateLimit|quota|403', r.stderr, re.I):
                ek = ' (Google\'ın ortak kota sınırı olabilir: "Kendi anahtarınla bağlan" bölümünden bağlan.)'
            raise Hata('Drive klasörü okunamadı: ' + son_satirlar(r.stderr) + ek)
        return [x for x in r.stdout.splitlines() if x]
    if not os.path.isdir(yer):
        raise Hata('Klasör bulunamadı: %s (Termux için bir kez termux-setup-storage çalıştır)' % yer)
    return [e.name for e in os.scandir(yer) if e.is_file()]


def yer_coz(kaynak, yer):
    return klasor_id(yer) if kaynak == 'drive' else os.path.expanduser((yer or '').strip())


def tara(kaynak, yer, on_ek, kfps, hfps):
    try:
        yer = yer_coz(kaynak, yer)
        adlar = listele(kaynak, yer)
        s, sil = planla(adlar, on_ek, kfps, hfps)
        no = int(time.time() * 1000)
        s.update(no=no, kaynak=kaynak, yer=yer, on_ek=on_ek, kfps=kfps, hfps=hfps, toplam_dosya=len(adlar))
        PLAN.clear()
        PLAN.update(no=no, kaynak=kaynak, yer=yer, on_ek=on_ek, kfps=kfps, hfps=hfps, sil=sil)
        guncelle(asama='plan', plan=s, mesaj='')
    except Hata as e:
        guncelle(asama='hata', mesaj=str(e))
    except Exception as e:
        guncelle(asama='hata', mesaj='Beklenmeyen hata: %s' % e)


# ---------- Silme ----------
def sil_drive(yer, liste, il):
    cmd = ['rclone', 'delete', *drive(yer), '--files-from-raw', liste, '--max-depth', '1',
           '--drive-use-trash=true', '-v', '--stats', '0']
    p = subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                         text=True, bufsize=1, encoding='utf-8', errors='replace')
    ISLEM[0] = p
    for satir in p.stderr:
        if ': Deleted' in satir:
            with KILIT:
                il['silinen'] += 1
            m = re.search(r'_(\d+)\.jpe?g: Deleted', satir, re.I)
            logla('silindi ' + (m.group(1) if m else satir.strip()))
        elif 'ERROR' in satir:
            with KILIT:
                il['hata'] += 1
            logla(satir)
        elif satir.strip():
            logla(satir)
    p.wait()
    ISLEM[0] = None
    if p.returncode and not DUR.is_set():
        logla('rclone %d koduyla bitti' % p.returncode)


def sil_yerel(yer, adlar, il):
    for a in adlar:
        if DUR.is_set():
            break
        try:
            os.remove(os.path.join(yer, a))
            k = 'silinen'
        except FileNotFoundError:
            k = 'atlanan'
        except OSError as e:
            k = 'hata'
            logla('HATA %s: %s' % (a, e))
        with KILIT:
            il[k] += 1
        if k == 'silinen' and il['silinen'] % 50 == 0:
            logla('%d dosya silindi' % il['silinen'])


def sil():
    P = dict(PLAN)
    adlar = P['sil']
    os.makedirs(AYAR['kayit'], exist_ok=True)
    liste = os.path.join(AYAR['kayit'], time.strftime('silinecekler-%Y%m%d-%H%M%S') + '-%03d.txt' % (P['no'] % 1000))
    with open(liste, 'w', encoding='utf-8') as f:
        f.write('\n'.join(adlar) + '\n')
    il = {'toplam': len(adlar), 'silinen': 0, 'atlanan': 0, 'hata': 0, 'bas': time.time(),
          'bitis': None, 'liste': liste, 'durdu': False}
    DUR.clear()
    guncelle(ilerleme=il, son=None, mesaj='')
    logla('Silme başladı: %d dosya. Liste: %s' % (len(adlar), liste))
    try:
        if P['kaynak'] == 'drive':
            sil_drive(P['yer'], liste, il)
        else:
            sil_yerel(P['yer'], adlar, il)
    except Exception as e:
        logla('HATA: %s' % e)
        with KILIT:
            il['hata'] += 1
    with KILIT:
        il['bitis'] = time.time()
        il['durdu'] = DUR.is_set()
    guncelle(asama='dogrulaniyor')
    try:  # sonra klasörü yeniden say
        s, kalan = planla(listele(P['kaynak'], P['yer']), P['on_ek'], P['kfps'], P['hfps'])
        son = {'kare': s['bulunan'], 'kalan_silinecek': len(kalan)}
    except Exception as e:
        son = {'hata': str(e)}
    guncelle(asama='bitti', son=son, plan=None)
    PLAN.clear()


def durdur():
    DUR.set()
    p = ISLEM[0]
    if p and p.poll() is None:
        p.terminate()


def baslat(asama, is_, *a, sart=None):
    with KILIT:
        if D['asama'] in MESGUL:
            return 'Şu an başka bir iş sürüyor.'
        if sart:
            h = sart()
            if h:
                return h
        D['asama'] = asama
        D['mesaj'] = ''
        if asama == 'taraniyor':
            D['plan'] = None
            D['son'] = None
            D['ilerleme'] = None
    DUR.clear()
    threading.Thread(target=is_, args=a, daemon=True).start()
    return None


# ---------- Sunucu ----------
class H(BaseHTTPRequestHandler):
    server_version = 'KareAzalt'

    def log_message(self, *a):
        pass

    def gonder(self, kod, govde, tur):
        b = govde.encode('utf-8')
        self.send_response(kod)
        self.send_header('Content-Type', tur)
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def js(self, obj, kod=200):
        self.gonder(kod, json.dumps(obj, ensure_ascii=False), 'application/json; charset=utf-8')

    def do_GET(self):
        yol = self.path.split('?')[0]
        if yol in ('/', '/index.html'):
            a = {k: AYAR[k] for k in ('klasor', 'yerel', 'on_ek', 'kaynak_fps', 'hedef_fps')}
            a['anahtar'] = ANAHTAR
            self.gonder(200, SAYFA.replace('__AYAR__', json.dumps(a, ensure_ascii=False).replace('<', '\\u003c')),
                        'text/html; charset=utf-8')
        elif yol == '/durum':
            with KILIT:
                d = json.loads(json.dumps(D))
            il = d.get('ilerleme')
            if il:
                il['gecen'] = round((il.get('bitis') or time.time()) - il['bas'], 1)
            self.js(d)
        else:
            self.js({'hata': 'yok'}, 404)

    def do_POST(self):
        if self.headers.get('X-Anahtar') != ANAHTAR:
            return self.js({'hata': 'Anahtar tutmadı, sayfayı yenile.'}, 403)
        try:
            v = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        except Exception:
            return self.js({'hata': 'Bozuk istek.'}, 400)
        yol = self.path
        if yol == '/durdur':
            durdur()
            return self.js({'tamam': True})
        if yol == '/giris':
            if not shutil.which('rclone'):
                return self.js({'hata': 'rclone kurulu değil. Termux: pkg install rclone'}, 409)
            cid = str(v.get('client_id') or '').strip()
            csec = str(v.get('client_secret') or '').strip()
            if cid or csec:
                if not re.fullmatch(r'[0-9A-Za-z._-]+\.apps\.googleusercontent\.com', cid):
                    return self.js({'hata': 'Client ID ".apps.googleusercontent.com" ile biter; tamamını kopyala.'}, 400)
                if not re.fullmatch(r'[0-9A-Za-z_-]{10,}', csec):
                    return self.js({'hata': 'Client secret eksik ya da hatalı kopyalanmış.'}, 400)
            with KILIT:
                D['drive']['url'] = None
            h = baslat('giris', giris, cid, csec)
        elif yol == '/tara':
            kaynak = v.get('kaynak')
            try:
                kfps, hfps = int(v.get('kfps')), int(v.get('hfps'))
            except (TypeError, ValueError):
                return self.js({'hata': 'Kare hızları sayı olmalı.'}, 400)
            if kaynak not in ('drive', 'yerel'):
                return self.js({'hata': 'Kaynak seç.'}, 400)
            if not (1 <= hfps < kfps <= 240):
                return self.js({'hata': 'Kalacak kare sayısı, alınan kare sayısından küçük olmalı.'}, 400)
            h = baslat('taraniyor', tara, kaynak, str(v.get('yer') or ''), str(v.get('on_ek') or '').strip(), kfps, hfps)
        elif yol == '/sil':
            def sart():
                if D['asama'] != 'plan' or not PLAN or v.get('no') != PLAN.get('no'):
                    return 'Plan güncel değil; yeniden tara.'
                if not PLAN['sil']:
                    return 'Silinecek dosya yok.'
                return None
            h = baslat('siliniyor', sil, sart=sart)
        else:
            return self.js({'hata': 'yok'}, 404)
        return self.js({'hata': h}, 409) if h else self.js({'tamam': True})


SAYFA = r'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kare azaltıcı</title>
<style>
:root{--bg:#0d1117;--kart:#161b22;--cizgi:#2b333e;--yazi:#e8edf2;--soluk:#97a1ad;--ana:#4cc38a;--kirmizi:#f0545e;--sari:#f2c94c;--koyu:#0a0e13}
*{box-sizing:border-box}
button,input{font-family:inherit}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--yazi);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:620px;margin:0 auto;padding:18px 14px 64px}
h1{font-size:28px;line-height:1.15;margin:6px 0 4px;letter-spacing:-.01em}
.alt{color:var(--soluk);margin:0 0 14px}
section{background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;padding:16px;margin:12px 0}
h2{font-size:18px;margin:0 0 12px;display:flex;align-items:center;gap:10px}
.no{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ana);color:var(--koyu);font-size:14px;font-weight:800;flex:none}
label{display:block;font-size:14px;color:var(--soluk);margin:12px 0 5px}
input{width:100%;padding:12px;border-radius:10px;border:1px solid var(--cizgi);background:var(--koyu);color:var(--yazi);font:15px ui-monospace,Menlo,monospace}
input:focus{outline:2px solid var(--ana);outline-offset:1px}
.sec{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sec button{min-height:56px;border-radius:12px;border:1.5px solid var(--cizgi);background:var(--koyu);color:var(--yazi);font-size:16px;font-weight:700;line-height:1.25;padding:8px;cursor:pointer}
.sec button small{display:block;color:var(--soluk);font-weight:500;font-size:13px}
.sec button[aria-pressed=true]{border-color:var(--ana);background:#10291c}
.sec button[aria-pressed=true] small{color:#9fe3c0}
.btn{display:block;width:100%;min-height:52px;border:0;border-radius:12px;background:var(--ana);color:var(--koyu);font-size:17px;font-weight:700;margin-top:14px;cursor:pointer}
.btn.sil{background:var(--kirmizi);color:#fff}
.btn.ikincil{background:transparent;border:1.5px solid var(--cizgi);color:var(--yazi)}
.btn:disabled{opacity:.4;cursor:default}
.satir{display:flex;justify-content:space-between;align-items:center;gap:10px}
.rozet{font-size:13px;font-weight:600;padding:3px 10px;border-radius:999px;background:#2b333e;color:var(--soluk)}
.rozet.ok{background:#10291c;color:var(--ana)}
.rozet.yok{background:#3a1d20;color:#ff9aa1}
.kucuk{font-size:14px;color:var(--soluk);margin:10px 0 0}
.mono{font-family:ui-monospace,Menlo,monospace;font-size:13px;color:var(--yazi);word-break:break-word}
code{font-family:ui-monospace,Menlo,monospace;font-size:.9em;color:var(--sari)}
.sayilar{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sayilar div{background:var(--koyu);border-radius:12px;padding:12px}
.sayilar b{display:block;font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums}
.sayilar small{color:var(--soluk);font-size:13px}
.sayilar .k b{color:var(--kirmizi)}
.sayilar .y b{color:var(--ana)}
.cubuk{height:16px;background:var(--koyu);border-radius:8px;overflow:hidden;margin:4px 0 10px}
.cubuk i{display:block;height:100%;width:0;background:var(--ana);transition:width .4s}
.buyuk{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
.log{font:12px/1.55 ui-monospace,Menlo,monospace;background:var(--koyu);border-radius:10px;padding:10px;max-height:220px;overflow:auto;white-space:pre-wrap;word-break:break-all;color:var(--soluk);margin-top:8px}
.kutu{border-radius:12px;padding:11px 13px;font-size:15px;margin:12px 0 0}
.kutu.uyari{background:#2b2410;border:1px solid #5c4a12;color:#f5dd90}
.kutu.hata{background:#33181b;border:1px solid #6b2a30;color:#ffb3b8}
.kutu.tamam{background:#10291c;border:1px solid #1f5a3b;color:#b5f0d0}
.kutu.bilgi{background:#122033;border:1px solid #23415f;color:#b9d6f2}
.kutu button{margin:8px 8px 0 0;min-height:40px;border-radius:10px;border:1.5px solid currentColor;background:none;color:inherit;font-size:14px;font-weight:600;padding:0 12px;cursor:pointer;max-width:100%;text-align:left;word-break:break-all}
details summary{cursor:pointer;color:var(--soluk);font-size:14px;margin-top:12px;min-height:32px}
#anahtarD summary{color:#7cc4ff}
.adim{margin:8px 0 0;padding-left:22px;font-size:14px;color:var(--yazi)}
.adim li{margin:6px 0}
a{color:#7cc4ff}
.donen{display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:d .8s linear infinite;vertical-align:-2px;margin-right:6px}
@keyframes d{to{transform:rotate(360deg)}}
[hidden]{display:none!important}
</style>
</head>
<body>
<main>
  <h1>Kare azaltıcı</h1>
  <p class="alt">Kareleri seçtiğin hıza indirir. Önce neyin silineceğini gösterir, sen onaylamadan hiçbir dosyaya dokunmaz.</p>
  <p id="kopuk" class="kutu hata" hidden>Betiğe ulaşılamıyor. Termux'ta kapanmış olabilir: <code>bash kare_azalt.sh</code> ile yeniden aç.</p>

  <section>
    <h2><span class="no">1</span>Kareler nerede?</h2>
    <div class="sec" id="kaynakSec">
      <button data-k="drive" aria-pressed="true">Google Drive<small>çöp kutusuna gider</small></button>
      <button data-k="yerel" aria-pressed="false">Telefonda<small>kalıcı silinir</small></button>
    </div>
    <div id="driveAlan">
      <div class="satir" style="margin-top:14px"><span>Drive bağlantısı</span><span id="rozet" class="rozet">…</span></div>
      <button class="btn ikincil" id="giris">Drive'a giriş yap</button>
      <div id="girisNot" class="kutu bilgi" hidden>Tarayıcıda Google giriş sayfası açılıyor. Hesabını seç, izin ver; “Success” yazısını görünce bu sekmeye dön. Açılmadıysa: <a id="girisLink" href="#" target="_blank" rel="noopener">giriş sayfasını aç</a>
        <div><button id="vazgec">Vazgeç</button></div></div>
      <details id="anahtarD">
        <summary>Google “oturum açma sınırı” mı dedi? Kendi anahtarınla bağlan</summary>
        <p class="kucuk">O sınır senin hesabına değil, rclone'un herkesin ortak kullandığı Google anahtarına konuyor. Kendi ücretsiz anahtarını bir kez alırsan takılmazsın. Google Cloud'da, giriş yaptığın hesapla:</p>
        <ol class="adim">
          <li><a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">Yeni proje oluştur</a>; adı ne olursa olur (ör. kare-azalt).</li>
          <li><a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Drive API</a> sayfasında <b>Etkinleştir</b>.</li>
          <li><a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">Google Auth Platform</a> (eski adı OAuth izin ekranı) → <b>Başlayın</b>: uygulama adı yaz, e-postanı seç, kitle <b>Harici</b>, kaydet.</li>
          <li><a href="https://console.cloud.google.com/auth/audience" target="_blank" rel="noopener">Kitle</a> → <b>Test kullanıcıları</b> → kendi Gmail adresini ekle.</li>
          <li><a href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener">İstemciler</a> → <b>İstemci oluştur</b> → tür <b>Masaüstü uygulaması</b> → oluştur. Çıkan iki değeri aşağı yapıştır.</li>
        </ol>
        <label for="cid">Client ID</label>
        <input id="cid" type="text" placeholder="…apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false">
        <label for="csec">Client secret</label>
        <input id="csec" type="text" placeholder="GOCSPX-…" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="btn ikincil" id="girisK">Kendi anahtarımla giriş yap</button>
        <p class="kucuk">Google “Bu uygulama doğrulanmadı” derse <b>Devam</b>'a bas: uygulama senin, test kullanıcısı sensin. Test modundaki giriş 7 gün geçerli, bu iş için yeter. Anahtar yalnızca bu telefondaki rclone ayarına kaydedilir.</p>
      </details>
      <label for="klasor">Drive klasörü (bağlantı ya da kimlik)</label>
      <input id="klasor" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">
    </div>
    <div id="yerelAlan" hidden>
      <label for="yerel">Klasörün yolu</label>
      <input id="yerel" type="text" placeholder="/sdcard/Download/kareler" autocomplete="off" autocapitalize="off" spellcheck="false">
      <p class="kucuk">Termux'un telefon dosyalarını görmesi için bir kez <code>termux-setup-storage</code> çalıştır. Buradan silinen dosya geri gelmez.</p>
    </div>
  </section>

  <section>
    <h2><span class="no">2</span>Saniyede kaç kare kalsın?</h2>
    <div class="sec" id="hedefSec"></div>
    <details id="gelismis">
      <summary>Ayrıntılar: alınan kare hızı ve dosya adı</summary>
      <label for="kfps">Kareler saniyede kaç alınmış</label>
      <input id="kfps" type="number" min="2" max="240" inputmode="numeric">
      <label for="onek">Dosya adının sabit başı (ön ek)</label>
      <input id="onek" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">
      <p class="kucuk">Sonu <code>_000001.jpg</code>, <code>_000002.jpg</code> … diye giden dosyalara bakılır. Ön eki tutmayan dosyalara dokunulmaz.</p>
    </details>
    <button class="btn" id="tara">Tara ve planla</button>
    <div id="mesaj" class="kutu" hidden></div>
  </section>

  <section id="planKart" hidden>
    <h2><span class="no">3</span>Plan</h2>
    <div class="sayilar">
      <div><b id="pBul">0</b><small>kare bulundu</small></div>
      <div class="y"><b id="pKal">0</b><small>kalacak</small></div>
      <div class="k"><b id="pSil">0</b><small id="pSilY">silinecek</small></div>
      <div><b id="pEks">0</b><small>eksik numara, atlandı</small></div>
    </div>
    <p class="kucuk" id="pOzet"></p>
    <div id="pEngel" class="kutu uyari" hidden></div>
    <details id="pEksD"><summary>Eksik numaralar</summary><p class="mono" id="pEksL"></p></details>
    <p class="kucuk">İlk kalanlar: <span class="mono" id="pOrnK"></span></p>
    <p class="kucuk">İlk silinenler: <span class="mono" id="pOrnS"></span></p>
    <button class="btn sil" id="sil" disabled>Sil</button>
    <p class="kucuk" id="silNot"></p>
  </section>

  <section id="ilerKart" hidden>
    <h2><span class="no">4</span>İlerleme</h2>
    <div class="satir"><span class="buyuk" id="iSay">0 / 0</span><span class="buyuk" id="iYuz">%0</span></div>
    <div class="cubuk"><i id="bar"></i></div>
    <p class="kucuk" id="iHiz" style="margin-top:0"></p>
    <button class="btn ikincil" id="durdur">Durdur</button>
    <div id="sonuc" class="kutu" hidden></div>
    <p class="kucuk mono" id="iListe" style="color:var(--soluk)"></p>
  </section>

  <details id="logD" hidden><summary>Günlük</summary><div class="log" id="log"></div></details>
</main>
<script>
{
const A = __AYAR__;
const $ = s => document.querySelector(s);
const tr = n => Number(n || 0).toLocaleString('tr-TR');
const no6 = n => String(n).padStart(6, '0');
const MESGUL = ['giris', 'taraniyor', 'siliniyor', 'dogrulaniyor'];
let kaynak = 'drive', hedef = A.hedef_fps, d = {drive: {}}, sonLog = '', istekHata = '';

$('#klasor').value = A.klasor;
$('#yerel').value = A.yerel;
$('#onek').value = A.on_ek;
$('#kfps').value = A.kaynak_fps;

function hedefleriCiz() {
  const k = Math.max(2, +$('#kfps').value || 10);
  const sec = [...new Set([4, 3, hedef])].filter(h => h < k).slice(0, 2);
  $('#hedefSec').innerHTML = sec.map(h => `<button data-h="${h}" aria-pressed="${h === hedef}">${h} kare/sn<small>dosyalar %${Math.round((1 - h / k) * 100)} azalır</small></button>`).join('');
}
hedefleriCiz();
$('#kfps').addEventListener('input', hedefleriCiz);
$('#hedefSec').addEventListener('click', e => {
  const b = e.target.closest('button[data-h]'); if (!b) return;
  hedef = +b.dataset.h; hedefleriCiz();
});
$('#kaynakSec').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  kaynak = b.dataset.k;
  for (const x of document.querySelectorAll('#kaynakSec button')) x.setAttribute('aria-pressed', String(x === b));
  $('#driveAlan').hidden = kaynak !== 'drive';
  $('#yerelAlan').hidden = kaynak !== 'yerel';
});

function mesaj(metin, tur) {
  const m = $('#mesaj');
  m.hidden = !metin; m.className = 'kutu ' + (tur || 'bilgi');
  m.textContent = metin || '';
}
async function istek(yol, veri) {
  istekHata = '';
  try {
    const r = await fetch(yol, {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Anahtar': A.anahtar}, body: JSON.stringify(veri || {})});
    const j = await r.json().catch(() => ({hata: 'Cevap okunamadı.'}));
    if (!r.ok || j.hata) throw new Error(j.hata || ('HTTP ' + r.status));
    yokla(true);
  } catch (e) { istekHata = e.message; mesaj(e.message, 'hata'); $('#mesaj').scrollIntoView({block: 'center'}); }
}
function tara() {
  istek('/tara', {kaynak, yer: kaynak === 'drive' ? $('#klasor').value : $('#yerel').value,
    on_ek: $('#onek').value.trim(), kfps: +$('#kfps').value, hfps: hedef});
}
$('#tara').addEventListener('click', tara);
$('#giris').addEventListener('click', () => istek('/giris'));
$('#girisK').addEventListener('click', () => {
  const cid = $('#cid').value.trim(), csec = $('#csec').value.trim();
  if (!cid || !csec) { $(cid ? '#csec' : '#cid').focus(); return; }
  istek('/giris', {client_id: cid, client_secret: csec});
});
$('#vazgec').addEventListener('click', () => istek('/durdur'));
$('#durdur').addEventListener('click', () => istek('/durdur'));
$('#sil').addEventListener('click', () => {
  const p = d.plan; if (!p) return;
  const nere = p.kaynak === 'drive' ? "Drive'da çöp kutusuna taşınacak (30 gün içinde geri alınabilir)." : 'telefondan KALICI olarak silinecek.';
  if (confirm(`${tr(p.silinecek)} dosya ${nere}\n${tr(p.kalacak)} kare kalacak.\n\nDevam edilsin mi?`)) istek('/sil', {no: p.no});
});
$('#pEngel').addEventListener('click', e => {
  const b = e.target.closest('button[data-on]'); if (!b) return;
  $('#onek').value = b.dataset.on; tara();
});

function sure(sn) {
  sn = Math.max(0, Math.round(sn));
  return sn >= 60 ? `${Math.floor(sn / 60)} dk ${sn % 60} sn` : `${sn} sn`;
}
function ciz() {
  const as = d.asama, mesgul = MESGUL.includes(as), dr = d.drive || {};
  $('#kopuk').hidden = true;
  const roz = $('#rozet');
  if (!dr.rclone) { roz.textContent = 'rclone yok'; roz.className = 'rozet yok'; }
  else if (dr.bagli) { roz.textContent = dr.kendi ? 'Bağlı · kendi anahtarın' : 'Bağlı'; roz.className = 'rozet ok'; }
  else { roz.textContent = 'Bağlı değil'; roz.className = 'rozet yok'; }
  $('#giris').hidden = !!dr.bagli || !dr.rclone;
  $('#giris').disabled = mesgul;
  $('#girisK').disabled = mesgul;
  $('#anahtarD').hidden = !dr.rclone;
  $('#girisNot').hidden = as !== 'giris';
  if (dr.url) $('#girisLink').href = dr.url;
  $('#tara').disabled = mesgul;
  $('#tara').innerHTML = as === 'taraniyor' ? '<span class="donen"></span>Taranıyor…' : 'Tara ve planla';

  if (istekHata) mesaj(istekHata, 'hata');
  else if (as === 'hata') mesaj(d.mesaj, 'hata');
  else if (as === 'giris') mesaj('Google girişi bekleniyor…', 'bilgi');
  else if (as === 'taraniyor') mesaj('Klasördeki dosyalar listeleniyor. Drive\'da birkaç saniye sürebilir.', 'bilgi');
  else if (d.mesaj) mesaj(d.mesaj, 'tamam');
  else mesaj('');

  const p = d.plan;
  $('#planKart').hidden = !p;
  if (p) {
    $('#pBul').textContent = tr(p.bulunan);
    $('#pKal').textContent = tr(p.kalacak);
    $('#pSil').textContent = tr(p.silinecek);
    $('#pSilY').textContent = p.bulunan ? `silinecek (%${Math.round(p.silinecek / p.bulunan * 100)})` : 'silinecek';
    $('#pEks').textContent = tr(p.eksik_sayi);
    const oz = [];
    if (p.bulunan) oz.push(`Kareler ${no6(p.ilk)}–${no6(p.son)}, yaklaşık ${sure(p.sure)} video. ${p.kfps} kare/sn → ${p.hfps} kare/sn: her ${(1 / p.hfps).toLocaleString('tr-TR')} saniyeden ilk mevcut kare kalır.`);
    if (p.bos_dilim) oz.push(`${tr(p.bos_dilim)} dilimde hiç kare yok (eksiklerden), oralar boş geçilir.`);
    if (p.diger) oz.push(`${tr(p.diger)} başka dosyaya dokunulmayacak.`);
    $('#pOzet').textContent = oz.join(' ');
    const en = $('#pEngel');
    en.hidden = !p.engel;
    if (p.engel) {
      en.textContent = p.engel + (p.onekler.length ? ' Klasörde bulunanlar:' : '');
      const kutu = document.createElement('div');
      for (const [on, n] of p.onekler) {
        const b = document.createElement('button');
        b.dataset.on = on; b.textContent = `${on}… (${tr(n)} dosya) kullan`;
        kutu.appendChild(b);
      }
      en.appendChild(kutu);
    }
    $('#pEksD').hidden = !p.eksik_sayi;
    $('#pEksL').textContent = (p.eksik || []).join(', ') + (p.eksik_sayi && p.eksik.length >= 60 ? ' …' : '');
    $('#pOrnK').textContent = (p.ornek_kalan || []).map(no6).join(' ') || '–';
    $('#pOrnS').textContent = (p.ornek_silinen || []).map(no6).join(' ') || '–';
    const s = $('#sil');
    s.disabled = mesgul || as !== 'plan' || !!p.engel || !p.silinecek;
    s.textContent = p.silinecek ? `${tr(p.silinecek)} dosyayı sil` : 'Silinecek dosya yok';
    $('#silNot').textContent = p.kaynak === 'drive'
      ? "Drive'da dosyalar çöp kutusuna taşınır; 30 gün içinde geri alınabilir. Yer açması için çöp kutusunu sonra kendin boşalt."
      : 'Telefonda dosyalar kalıcı olarak silinir.';
  }

  const il = d.ilerleme;
  $('#ilerKart').hidden = !il;
  if (il) {
    const biten = il.silinen + il.atlanan + il.hata, yuz = il.toplam ? biten / il.toplam : 1;
    $('#iSay').textContent = `${tr(biten)} / ${tr(il.toplam)}`;
    $('#iYuz').textContent = '%' + Math.floor(yuz * 100);
    $('#bar').style.width = (yuz * 100).toFixed(1) + '%';
    const hiz = il.gecen > 0 ? biten / il.gecen : 0;
    const parca = [`${tr(il.silinen)} silindi`];
    if (il.atlanan) parca.push(`${tr(il.atlanan)} zaten yoktu`);
    if (il.hata) parca.push(`${tr(il.hata)} hata`);
    if (as === 'siliniyor' && hiz > 0) parca.push(`saniyede ${hiz.toFixed(1).replace('.', ',')} dosya, kalan ~${sure((il.toplam - biten) / hiz)}`);
    else parca.push(`süre ${sure(il.gecen)}`);
    $('#iHiz').textContent = parca.join(' · ');
    $('#durdur').hidden = as !== 'siliniyor';
    $('#iListe').textContent = 'Silinenlerin listesi: ' + il.liste;
    const so = $('#sonuc');
    if (as === 'dogrulaniyor') { so.hidden = false; so.className = 'kutu bilgi'; so.innerHTML = '<span class="donen"></span>Klasör yeniden sayılıyor…'; }
    else if (as === 'bitti' && d.son) {
      so.hidden = false;
      if (d.son.hata) { so.className = 'kutu uyari'; so.textContent = 'Silme bitti ama klasör yeniden sayılamadı: ' + d.son.hata; }
      else if (d.son.kalan_silinecek) { so.className = 'kutu uyari'; so.textContent = `${il.durdu ? 'Durduruldu. ' : ''}Klasörde ${tr(d.son.kare)} kare var; ${tr(d.son.kalan_silinecek)} dosya hâlâ silinecek durumda. Tara ve planla → sil ile kaldığı yerden devam edebilirsin.`; }
      else { so.className = 'kutu tamam'; so.textContent = `Bitti. Klasörde ${tr(d.son.kare)} kare kaldı, silinecek başka dosya yok.`; }
    } else so.hidden = true;
  }

  const lg = (d.log || []).join('\n');
  $('#logD').hidden = !lg;
  if (lg !== sonLog) { sonLog = lg; const l = $('#log'); l.textContent = lg; l.scrollTop = l.scrollHeight; }
}

let zaman = null;
async function yokla(hemen) {
  clearTimeout(zaman);
  try {
    const r = await fetch('/durum', {cache: 'no-store'});
    d = await r.json(); ciz();
  } catch (e) { $('#kopuk').hidden = false; }
  zaman = setTimeout(yokla, MESGUL.includes(d.asama) ? 600 : 1500);
}
yokla();
}
</script>
</body>
</html>
'''


def main():
    with KILIT:
        D['drive']['bagli'] = drive_bagli()
        D['drive']['kendi'] = kendi_anahtar()
    sunucu = None
    for port in range(AYAR['port'], AYAR['port'] + 20):
        try:
            sunucu = ThreadingHTTPServer(('127.0.0.1', port), H)
            break
        except OSError:
            continue
    if not sunucu:
        print('Boş port bulunamadı.')
        sys.exit(1)
    url = 'http://127.0.0.1:%d/' % sunucu.server_address[1]
    print('\n  Kare azaltıcı açık:  %s' % url)
    print('  Tarayıcı açılmazsa bu adresi kendin aç. Kapatmak için Ctrl+C.\n', flush=True)
    if os.environ.get('TARAYICI_ACMA') != '1':
        tarayici(url)
    try:
        sunucu.serve_forever()
    except KeyboardInterrupt:
        print('\nKapatılıyor.')
    finally:
        durdur()
        sunucu.server_close()


if __name__ == '__main__':
    main()
PYEOF

# Ekran kapanınca Android işi durdurmasın
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true

export KLASOR_ID ON_EK KAYNAK_FPS HEDEF_FPS REMOTE PORT YEREL_KLASOR
python3 "$PY"
