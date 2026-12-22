# Otomatik testler

Sitenin tüm ekranlarını sahte (gerçek verilere dokunmayan) bir veritabanıyla açıp dener:
ders programı, ✓/✕ işaretleri, kitaplık, yükleme, öğrenci bağlantısı, herkese açık kitaplık,
boş saatler sayfası, çevrimdışı uyarısı, bozuk/zararlı veri denemesi.

    pip install playwright && python -m playwright install chromium
    python tests/run_all.py
    python tests/run_all.py oyun stab    (yalnız adı böyle başlayanlar)

Oyunlarım (`oyun_test.py`): her oyundan yüzlerce soru üretilip cevapları `oyun_kontrol.js` ile bağımsız
hesaplanır, sonra bütün oyunlar her seviyede tarayıcıda baştan sona oynanır.

GitHub'a her gönderimde "Testler" iş akışı bunları kendiliğinden çalıştırır.
