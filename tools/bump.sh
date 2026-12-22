#!/bin/sh
# Yeni sürüm: önbellek adını ve app.css/app.js sürüm numarasını birlikte artırır.
# GitHub Pages dosyaları 10 dakikaya kadar önbellekte tutar; ?v= numarası telefonların hemen yeni dosyayı almasını sağlar.
cd "$(dirname "$0")/.." || exit 1
v=$(grep -o "krc-ders-v[0-9]*" sw.js | grep -o "[0-9]*$"); n=$((v+1))
sed -i "s/krc-ders-v$v/krc-ders-v$n/" sw.js
sed -i -E "s#((app|math|oyun/[a-z0-9]+)\.(css|js))\?v=[0-9]+#\1?v=$n#g" index.html sw.js
echo "sürüm $n"
