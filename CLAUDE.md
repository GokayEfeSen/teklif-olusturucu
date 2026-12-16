# Fiyat Teklifi Oluşturucu — Proje Tanımı

> Bu dosya projenin amacını, kapsamını ve nasıl geliştirileceğini anlatır.
> Claude Code bu dosyayı (CLAUDE.md) proje klasöründe otomatik okur; her oturumda buna göre çalışır.
> Proje sahibi Türkçe yazar ve Türkçe cevap ister.

---

## 1. Amaç

Esnafın ve serbest çalışanların, müşterilerine birkaç dakikada **düzgün, logolu, KDV'si hesaplanmış bir fiyat teklifi (PDF)** hazırlayabileceği bir web sitesi kurmak.

Hedef kullanıcılar: usta, tadilatçı, boyacı, elektrikçi, klima servisi, fotoğrafçı, grafiker, yazılımcı, organizasyoncu gibi kişiler. Bu kişilerin çoğu teklifini bugün kâğıda yazıp fotoğrafını WhatsApp'tan gönderiyor.

**Gelir:**
1. Google'dan ücretsiz ziyaretçi ("fiyat teklifi örneği", "teklif formu", "proforma fatura örneği" gibi aramalar) + AdSense.
2. Freemium: temel teklif ücretsiz; logo, kayıtlı müşteri listesi, sınırsız şablon gibi özellikler ücretli abonelik (sonraki aşama).

**Beklenti:** Hızlı para işi değil. İlk sürüm tamamen ücretsiz, statik ve masrafsızdır. Ücretli kısım ancak kullanıcı gelirse eklenir. Tutarsa mobil uygulaması yapılacak.

> **Not:** Proje sahibinin ayrı bir "esnaf randevu/veresiye" projesi ve "pazaryeri kâr hesaplayıcı" projesi var. Bu projeye randevu, veresiye veya pazaryeri kâr hesabı **ekleme**. İleride birleştirme kararını proje sahibi verir.

---

## 2. ⚠️ Önemli sınır: bu bir fatura değil

- Site **sadece fiyat teklifi** (ve isteğe bağlı "proforma") belgesi üretir.
- Resmî fatura, e-fatura veya e-arşiv fatura **değildir** ve öyleymiş gibi görünmemelidir.
- Her belgenin altında küçük bir not olsun: "Bu belge fiyat teklifidir, fatura yerine geçmez."
- Sitede "e-fatura kes" gibi bir vaat yapılmaz. Kullanıcı e-fatura sorarsa GİB ve mali müşavir yönlendirmesi yapılır.

---

## 3. Kapsam — İlk sürüm (MVP)

### 3.1 Teklif formu (ana araç)
Sayfa açılınca hemen kullanılabilir olsun:
1. **Firma bilgileri:** ad/unvan, telefon, e-posta, adres, (isteğe bağlı) vergi dairesi ve no, logo yükleme.
2. **Müşteri bilgileri:** ad/firma, telefon, adres.
3. **Teklif bilgileri:** teklif no (otomatik, değiştirilebilir), tarih, geçerlilik süresi (ör. 15 gün).
4. **Kalemler tablosu:** açıklama, miktar, birim (adet, m², saat, gün…), birim fiyat, KDV oranı, satır toplamı. Satır ekle/sil.
5. **İskonto:** yüzde veya tutar olarak.
6. **Toplamlar:** ara toplam, iskonto, KDV oranlarına göre ayrı ayrı KDV, genel toplam. Rakamla ve **yazıyla** ("Yalnız on iki bin beş yüz Türk lirasıdır").
7. **Notlar / şartlar:** ödeme şekli, teslim süresi, garanti gibi serbest metin. Hazır örnek şartlar seçilebilsin.
8. "KDV dahil / KDV hariç fiyat giriyorum" seçeneği.

### 3.2 Çıktı
- **PDF olarak kaydet / yazdır:** tarayıcının yazdırma özelliği ile (`@media print` CSS, A4). Böylece ek kütüphane gerekmez ve Türkçe karakter sorunu olmaz.
- Telefonda "Paylaş" butonu: Web Share API destekleniyorsa PDF'i veya bağlantıyı WhatsApp'a göndermeye yardım eder; desteklenmiyorsa kullanıcıya nasıl kaydedeceği anlatılır.
- 2–3 sade görünüm şablonu (renk ve yerleşim).

### 3.3 Kayıt
- Firma bilgileri ve son teklifler **tarayıcıda (localStorage)** saklanır; bir sonraki teklifte otomatik dolar.
- Kullanıcıya verilerin sadece kendi cihazında tutulduğu söylenir.
- "Yedeği indir / yükle" (JSON).

### 3.4 Meslek sayfaları (SEO için)
Her meslek için ayrı sayfa; formun hazır kalemlerle açıldığı ve 400–800 kelimelik özgün açıklama içeren:
- `/tadilat-fiyat-teklifi/`, `/boya-badana-teklif-formu/`, `/elektrik-tesisati-teklifi/`, `/fotograf-cekimi-teklif-ornegi/`, `/web-sitesi-fiyat-teklifi/`, `/temizlik-hizmeti-teklif-formu/` …
- Örnek kalemlerdeki fiyatlar **gerçek piyasa fiyatı gibi sunulmaz**; "örnek" diye işaretlenir veya boş bırakılır.
- Her sayfada SSS (4–6 soru) ve `FAQPage` JSON-LD.

Ayrıca bilgi sayfaları: "Fiyat teklifi nasıl yazılır?", "Proforma fatura nedir, faturadan farkı ne?", "KDV dahil fiyattan KDV nasıl ayrılır?"

### 3.5 Genel sayfalar
- Ana sayfa, Gizlilik Politikası (çerez ve localStorage dahil), Hakkımızda, İletişim, `sitemap.xml`, `robots.txt`.

---

## 4. Teknik yapı

- **Statik site:** HTML + CSS + JavaScript. İlk sürümde sunucu ve veritabanı yok; her şey tarayıcıda.
- Ortak parçalar tekrar yazılmasın diye gerekirse sade bir statik site üreticisi (Eleventy veya Astro). Seçim sade tutulsun; proje sahibi Git, Linux ve web geliştirmede yeni.
- **Mobil öncelikli** (esnaf telefondan kullanır), ama PDF çıktısı **A4'te düzgün** görünmeli.
- Gereksiz kütüphane yok.
- Erişilebilirlik: etiketli alanlar, yeterli kontrast, büyük dokunma alanları.
- SEO: benzersiz `<title>` ve `meta description`, tek `h1`, Open Graph, Türkçe sade URL'ler.
- Logo, tarayıcıda küçültülerek (ör. en fazla 400 px) localStorage'a kaydedilsin; çok büyük dosyalar reddedilsin.

### Klasör yapısı (taslak)

```
teklif-olusturucu/
├── CLAUDE.md
├── README.md               ← kurulum ve çalıştırma, basit dille
├── src/
│   ├── index.html          ← teklif formu
│   ├── tadilat-fiyat-teklifi/  ← meslek sayfaları
│   ├── gizlilik-politikasi/
│   ├── css/
│   │   ├── site.css
│   │   └── yazdir.css      ← A4 çıktı
│   └── js/
│       ├── degerler.js     ← KDV oranları (Bölüm 5)
│       ├── hesap.js        ← toplam, iskonto, KDV hesapları (saf fonksiyonlar)
│       ├── yaziyla.js      ← sayıyı Türkçe yazıya çevirme
│       └── depolama.js
├── tests/
├── sitemap.xml
└── robots.txt
```

### Hesap kuralları (hesap.js)
- Para hesapları **kuruş cinsinden tam sayı** ile yapılsın; ondalık sayı hatası (0.1 + 0.2) olmasın.
- Yuvarlama kuralı tek yerde tanımlansın ve testlerle sabitlensin.
- Tutarlar Türkçe biçimde gösterilsin: `12.500,00 ₺` (`Intl.NumberFormat('tr-TR')`).

---

## 5. ⚠️ KDV oranları

- KDV oranları değişebilir. Hepsi **tek dosyada** dursun: `js/degerler.js`.
- Her değerin yanında **geçerlilik tarihi** ve **kaynak** (GİB, Resmî Gazete) yazsın.
- Emin olunmayan değer `// DOĞRULANMALI` diye işaretlensin; proje sahibi yayından önce GİB'den kontrol etsin.
- Kullanıcı her kalemde oranı kendisi seçebilir veya elle girebilir; site hangi ürüne hangi oranın uygulanacağına **karar vermez**. "Doğru oran için mali müşavirinize danışın" notu bulunsun.
- Sayfalarda "Son güncelleme: AA.YYYY" notu olsun.

---

## 6. Test ve doğrulama

- `hesap.js` için en az 5 test: tek kalem, çok kalem farklı KDV oranları, yüzde iskonto, tutar iskonto, KDV dahil fiyattan geriye hesap.
- `yaziyla.js` için testler: 0, 1, 10, 1.000, 1.000.000, kuruşlu tutar (ör. 1.234,56).
- Kenar durumlar: boş alan, negatif sayı, çok büyük sayı, 0 miktar.
- PDF çıktısı Chrome ve Safari'de (masaüstü ve telefon) denenmeli; uzun kalem listesi sayfaya bölünürken satırlar ortadan kesilmemeli.

---

## 7. Yayınlama

- Ücretsiz: GitHub Pages (proje sahibinin hesabı: GokayEfeSen), Netlify veya Cloudflare Pages.
- Yayınlamadan, hesap açmadan veya GitHub'a göndermeden (push) önce proje sahibine sorulmalı.

---

## 8. Yol haritası

1. **Hafta 1:** Proje yapısı, `hesap.js` + `yaziyla.js` + testler, teklif formu.
2. **Hafta 2:** A4 yazdırma görünümü, şablonlar, logo, localStorage kayıt, paylaş butonu.
3. **Hafta 3:** 5–6 meslek sayfası, bilgi sayfaları, gizlilik/iletişim, sitemap, yayınlama.
4. **Sonrası:** Search Console, yeni meslek sayfaları, AdSense başvurusu. Kullanıcı gelirse: hesap + bulut kayıt + ücretli abonelik (ödeme altyapısı ve şirket/vergi konuları o zaman proje sahibiyle konuşulur).

---

## 9. Claude için çalışma kuralları

- Proje sahibiyle **Türkçe** konuş; adımları basitçe açıkla. Git ve web geliştirmede yeni.
- Kod yazmadan önce kısa bir plan sun.
- Vergi oranlarını ve kuralları **uydurma**; emin değilsen işaretle ve kaynağını söyle.
- Dosya veya klasör silmeden önce sor.
- Şifre ve API anahtarlarını asla dosyalara yazma; gerekirse `.env` (git'e eklenmeden) öner ve değeri proje sahibine bırak.
- Hesap açma, AdSense, hosting veya ödeme sistemi kaydı gibi işlemleri **proje sahibi kendisi yapar.**
- GitHub'a gönderme (push), yayınlama veya ücretli bir şey seçmeden önce sor.
- İçerik özgün olsun; başka sitelerin metinleri veya şablonları kopyalanmasın.
- Her özellik bitince: test et, tarayıcıda göster, kısa bir özet ver.
