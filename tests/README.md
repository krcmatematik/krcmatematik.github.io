# Otomatik testler

Sitenin tüm ekranlarını sahte (gerçek verilere dokunmayan) bir veritabanıyla açıp dener:
ders programı, ✓/✕ işaretleri, kitaplık, yükleme, öğrenci bağlantısı, herkese açık kitaplık,
boş saatler sayfası, çevrimdışı uyarısı, bozuk/zararlı veri denemesi.

    pip install playwright && python -m playwright install chromium
    python tests/run_all.py

GitHub'a her gönderimde "Testler" iş akışı bunları kendiliğinden çalıştırır.
