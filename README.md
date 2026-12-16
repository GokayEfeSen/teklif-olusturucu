# Fiyat Teklifi Oluşturucu

Esnaf ve serbest çalışanlar için, KDV'si hesaplanmış fiyat teklifi hazırlayan ücretsiz bir web sitesi.
Proje tanımı ve kurallar: `CLAUDE.md`.

## Siteyi açmak
Kurulum gerekmez. `src/index.html` dosyasına çift tıklayın; tarayıcıda açılır.

## Sayfaları güncellemek
Meslek, bilgi ve genel sayfaların metinleri `sayfalar/` klasöründedir. Bir metni değiştirdikten sonra terminalde:

```
npm run uret
```

Bu komut `src/` içindeki sayfaları, `sitemap.xml` ve `robots.txt` dosyalarını yeniden üretir. Site adresi ve iletişim e-postası `site.json` dosyasındadır. `src/<sayfa>/index.html` dosyalarını elle değiştirmeyin; bir sonraki üretimde üzerine yazılır.

Yayınlanacak klasör `src/` klasörüdür.

## Testleri çalıştırmak
Bilgisayarınızda [Node.js](https://nodejs.org) (sürüm 20 veya üstü) kurulu olmalı. Terminalde bu klasöre gelip:

```
npm test
```

Hepsi geçerse sonda `# fail 0` yazar.

## Dosyalar
- `src/index.html` — teklif formu
- `src/css/site.css` — form görünümü
- `src/css/yazdir.css` — teklif belgesi, 3 şablon ve A4 çıktı
- `src/js/degerler.js` — KDV oranları (yayından önce GİB'den kontrol edin; `DOĞRULANMALI` işaretlerine bakın)
- `src/js/hesap.js` — toplam, iskonto, KDV hesapları (kuruş cinsinden tam sayı)
- `src/js/yaziyla.js` — tutarı yazıya çevirme
- `src/js/depolama.js` — firma bilgisi, son 10 teklif ve yedek (sadece tarayıcıda, localStorage)
- `src/js/belge.js` — yazdırılacak teklif belgesini oluşturur
- `src/js/uygulama.js` — formu hesaplara bağlayan kod
- `src/js/hazir-kalemler.js` — meslek sayfalarından gelince formda açılan örnek kalemler (fiyatsız)
- `sayfalar/` — meslek, rehber ve genel sayfaların metinleri
- `araclar/uret.js` — sayfa üretici (ek paket gerektirmez)
- `site.json` — site adresi ve iletişim e-postası
- `tests/` — otomatik testler

## PDF almak
Formda "PDF kaydet / Yazdır" butonuna basın, yazıcı olarak "PDF olarak kaydet"i seçin. Kenar boşlukları otomatik ayarlıdır; "Üst bilgi ve alt bilgi" seçeneği açıksa kapatın.
