# Fiyat Teklifi Oluşturucu — Proje Tanımı

> Bu dosya projenin amacını, kapsamını ve nasıl geliştirileceğini anlatır.
> Claude Code bu dosyayı (CLAUDE.md) proje klasöründe otomatik okur; her oturumda buna göre çalışır.
> Proje sahibi Türkçe yazar ve Türkçe cevap ister.

---

## 1. Amaç

Esnafın ve serbest çalışanların, müşterilerine birkaç dakikada **düzgün, logolu, KDV'si hesaplanmış bir fiyat teklifi (PDF)** hazırlayabileceği bir web sitesi kurmak.

Hedef kullanıcılar: usta, tadilatçı, boyacı, elektrikçi, klima servisi, fotoğrafçı, grafiker, yazılımcı, organizasyoncu gibi kişiler. Bu kişilerin çoğu teklifini bugün kâğıda yazıp fotoğrafını WhatsApp'tan gönderiyor.

**Öncelik (2026-12-17):** Uygulamadan para kazanmak ve vergi/resmî işlerle **olabildiğince az** uğraşmak. Gelir modeli buna göre kuruldu (bkz. Bölüm 1A).

**Gelir:**
1. **Web sitesi ücretsiz ve reklamsızdır.** Görevi Google'dan ziyaretçi çekmek ("fiyat teklifi örneği", "teklif formu", "proforma fatura örneği" gibi aramalar) ve mobil uygulamayı tanıtmaktır.
2. **Para mobil uygulamadan (iOS + Android) gelir.** Freemium: temel teklif ücretsiz; premium özellikler App Store / Google Play ödemesiyle satılır.

**Beklenti:** Hızlı para işi değil. Masraf en az tutulur.

> **Not:** Proje sahibinin ayrı bir "esnaf randevu/veresiye" projesi ve "pazaryeri kâr hesaplayıcı" projesi var. Bu projeye randevu, veresiye veya pazaryeri kâr hesabı **ekleme**. İleride birleştirme kararını proje sahibi verir.

---

## 1A. 💰 Gelir modeli ve resmî işler (2026-12-17 kararı)

Kaynak: proje sahibinin "Türkiye'de bireysel geliştirici olarak uygulamadan para kazanma" rehberi (Aralık 2026). Kaynak 2: proje sahibinin "müşavirsiz yayın rehberi" (17.12.2026). Claude vergi kuralı uydurmaz; belirsiz konular GİB (189) veya SGK'ya (ALO 170) sorulur.

- **Şirket yok.** Gelir, GVK mükerrer 20/B istisnasıyla alınır: istisna belgesi + sadece bu gelire ayrılmış banka hesabı; banka %15 stopaj keser; sınır altında beyanname, defter, fatura yok. Sınır her yıl değişir (2026: 5.300.000 TL), her yıl başında kontrol edilir.
- **Satış sadece mağaza içinden:** iOS'ta Apple In-App Purchase, Android'de Google Play Billing. Fatura ve KDV mağazada kalır. Apple Small Business Program'a başvurulur (%15 komisyon).
- **Yapılmayacaklar (şirket veya ek resmî iş gerektirir):**
  - Web sitesinden ödeme alma (iyzico, PayTR, kart formu vb.).
  - Web sitesine reklam (AdSense) koyma: reklam geliri 20/B kapsamında değil. İleride düşünülürse önce mali müşavire sorulur.
  - Kurumlara faturalı satış / lisans.
  - Uygulama içinden web'e satış yönlendirmesi ("web'den daha ucuza al" linki vb.); mağaza kurallarına aykırıdır.
- **Premium (uygulamada, öneri):** PDF'i tek dokunuşla WhatsApp'a gönderme, logo, tüm şablonlar, sınırsız kayıtlı teklif ve müşteri listesi. Ücretsiz sürümde temel teklif her zaman çalışır.
- **Web'deki özellikler kısılmaz:** ücretsiz web aracı en iyi tanıtımdır ve SEO'yu besler.
- **Proje sahibinin yapacakları, bu sırayla (Claude yapmaz; müşavir zorunlu değil):**
  1. Bağ-Kur durumunu ALO 170'ten (SGK) sor, cevabı not al. Vergi sorusu için 189 (GİB).
  2. Uygulamayı bitir; Apple Developer (Individual) ve Google Play Console (kişisel) hesaplarını aç.
  3. **20/B başvurusunu mağazaya göndermeye yakın yap** (dijital.gib.gov.tr, "Sosyal İçerik Üreticiliği İstisna Belgesi Talebi"): Bağ-Kur primi başvuru tarihinden itibaren başlayabilir.
  4. Belgeyle sadece bu gelire ayrılmış TL banka hesabı aç; IBAN'ı **1 ay içinde** Dijital Vergi Dairesi'nde bildir.
  5. Bu hesabı App Store Connect (Paid Apps sözleşmesi, W-8BEN) ve Play Console ödeme profiline gir; Small Business Program'a başvur.
  6. Her ocak: 20/B sınırını kontrol et, Apple üyeliğini yenile, varsa Bağ-Kur borcuna bak.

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

- Web: GitHub Pages, https://gokayefesen.github.io/teklif-olusturucu/ (depo: GokayEfeSen/teklif-olusturucu). `main`'e her gönderimde testler çalışır, geçerse site yenilenir.
- Mobil: App Store ve Google Play. Mağaza bağlantıları `site.json` içindeki `magaza` alanına yazılınca web sitesindeki "uygulamayı indir" alanları kendiliğinden güncellenir.
- Yayınlamadan, hesap açmadan veya GitHub'a göndermeden (push) önce proje sahibine sorulmalı.

---

## 8. Yol haritası

1. ✅ **Hafta 1–3 (web):** form, hesaplar, PDF, şablonlar, kayıt, meslek ve bilgi sayfaları, yayın, Search Console.
2. **Web'i yeni modele uyarlama:** AdSense planı çıkarıldı, "uygulama yakında / indir" alanları.
3. **Uygulama adı + alan adı + iletişim e-postası** (proje sahibi karar verecek).
4. **Mobil uygulama (Expo, React Native, TypeScript):** önce ürün planı (onaylanır), sonra ücretsiz sürüm, sonra mağaza içi satın alma ile premium.
5. **Mağazalar:** hesaplar, mağaza sayfaları, gizlilik politikası, inceleme ve yayın.
6. **Sonrası:** yeni meslek sayfaları. Gelir büyür veya 20/B sınırına yaklaşılırsa şirket konusu proje sahibi ve mali müşavirle konuşulur.

---

## 9. Claude için çalışma kuralları

- Proje sahibiyle **Türkçe** konuş; adımları basitçe açıkla. Git ve web geliştirmede yeni.
- Kod yazmadan önce kısa bir plan sun.
- Vergi oranlarını ve kuralları **uydurma**; emin değilsen işaretle ve kaynağını söyle.
- Dosya veya klasör silmeden önce sor.
- Şifre ve API anahtarlarını asla dosyalara yazma; gerekirse `.env` (git'e eklenmeden) öner ve değeri proje sahibine bırak.
- Hesap açma, hosting, mağaza, vergi veya ödeme sistemi kaydı gibi işlemleri **proje sahibi kendisi yapar.**
- Web sitesine ödeme alma, reklam veya kurumsal satış ekleme; uygulamaya mağaza dışı satış linki koyma (Bölüm 1A).
- GitHub'a gönderme (push), yayınlama veya ücretli bir şey seçmeden önce sor.
- İçerik özgün olsun; başka sitelerin metinleri veya şablonları kopyalanmasın.
- Her özellik bitince: test et, tarayıcıda göster, kısa bir özet ver.
