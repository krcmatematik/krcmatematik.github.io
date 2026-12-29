#!/bin/sh
# Yeni sürüm: önbellek adını ve ?v= sürüm numaralarını artırır, sw.js'deki dosya özetlerini yeniler.
# Yayınlamadan önce mutlaka çalıştırılmalı; özetler dosyalarla uyuşmazsa güncelleme telefonlara gitmez (tests/sw_test.py denetler).
# "sh tools/bump.sh ozet" sürümü artırmadan yalnızca özetleri yeniler.
cd "$(dirname "$0")/.." || exit 1
node tools/liste.js || exit 1   # haritanın bilgileri (oyun/liste.js) oyun dosyalarından yeniden üretilir
python3 - "$1" <<'P'
import hashlib, pathlib, re, sys
sw = pathlib.Path('sw.js').read_text(); v = int(re.search(r'krc-ders-v(\d+)', sw).group(1)); n = v if sys.argv[1] == 'ozet' else v + 1
sw = sw.replace('krc-ders-v%d' % v, 'krc-ders-v%d' % n); ad = r'((?:app|math|oyun/[a-z0-9]+|lib/supabase)\.(?:css|js))\?v=\d+'
sw = re.sub(ad, r'\1?v=%d' % n, sw); ix = pathlib.Path('index.html'); t = re.sub(ad, r'\1?v=%d' % n, ix.read_text())
if t != ix.read_text(): ix.write_text(t)
def oz(m): f = m.group(1).split('?')[0]; return "'%s': '%s'" % (m.group(1), hashlib.sha256(pathlib.Path('index.html' if f == './' else f).read_bytes()).hexdigest()[:16])
sw = re.sub(r"'([^']+)': '(?:[0-9a-f]{16})?'(?=,?\n)", oz, sw); pathlib.Path('sw.js').write_text(sw); print('sürüm', n)
P
