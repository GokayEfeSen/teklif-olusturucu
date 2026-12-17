#!/usr/bin/env node
/*
 * uret.js — Sayfaları üretir. Ek paket gerekmez.
 *
 * Çalıştırma:  npm run uret
 *
 * Ne yapar?
 *  - sayfalar/*.html dosyalarındaki içeriği ortak üst/alt kısımla birleştirip
 *    src/<sayfa-adi>/index.html olarak yazar.
 *  - src/index.html içindeki alt kısmı (ALT-BASLA … ALT-BITIR arası) günceller.
 *  - src/sitemap.xml ve src/robots.txt dosyalarını yazar.
 *
 * Kaynak dosya biçimi: ilk satırda HTML yorumu içinde JSON bilgiler, ardından sayfa içeriği.
 *   <!--{ "baslik": "...", "aciklama": "...", "h1": "...", "tur": "meslek|bilgi|genel",
 *          "meslek": "tadilat", "menuAdi": "...", "sss": [{ "s": "Soru?", "c": "Cevap." }] }-->
 */
const fs = require('fs');
const path = require('path');

const KOK = path.join(__dirname, '..');
const SRC = path.join(KOK, 'src');
const site = JSON.parse(fs.readFileSync(path.join(KOK, 'site.json'), 'utf8'));
const Degerler = require(path.join(SRC, 'js', 'degerler.js'));
const HazirKalemler = require(path.join(SRC, 'js', 'hazir-kalemler.js'));

function kacis(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sayfalariOku() {
  return fs.readdirSync(path.join(KOK, 'sayfalar')).filter(f => f.endsWith('.html')).sort().map(dosya => {
    const ham = fs.readFileSync(path.join(KOK, 'sayfalar', dosya), 'utf8');
    const m = /^<!--([\s\S]*?)-->\s*/.exec(ham);
    if (!m) throw new Error(dosya + ': en başta <!--{ ... }--> bilgi bloğu yok');
    let bilgi;
    try { bilgi = JSON.parse(m[1]); } catch (e) { throw new Error(dosya + ': bilgi bloğu geçerli JSON değil: ' + e.message); }
    return Object.assign({ slug: dosya.replace(/\.html$/, ''), govde: ham.slice(m[0].length) }, bilgi);
  });
}

function altKisim(sayfalar, onEk) {
  const grup = tur => sayfalar.filter(s => s.tur === tur)
    .map(s => `<li><a href="${onEk}${s.slug}/index.html">${kacis(s.menuAdi || s.h1)}</a></li>`).join('\n          ');
  return `<footer class="alt yazdirma-disi">
    <div class="kap alt-izgara">
      <nav aria-label="Meslekler"><h2>Mesleğe göre teklif</h2>
        <ul>
          ${grup('meslek')}
        </ul>
      </nav>
      <nav aria-label="Rehberler"><h2>Rehberler</h2>
        <ul>
          ${grup('bilgi')}
        </ul>
      </nav>
      <nav aria-label="Site"><h2>Site</h2>
        <ul>
          <li><a href="${onEk}index.html">Teklif oluştur</a></li>
          ${grup('genel')}
        </ul>
      </nav>
    </div>
    <div class="kap">
      <p>Bilgileriniz yalnızca kendi cihazınızda işlenir, sunucuya gönderilmez. ${kacis(Degerler.faturaDegilNotu)}</p>
      <p>KDV oranları son güncelleme: ${kacis(Degerler.sonGuncelleme)}</p>
    </div>
  </footer>`;
}

// "Uygulamayı indir" alanı. Mağaza bağlantıları site.json > magaza içinde; boşsa "yakında" yazar.
function uygulamaBolumu() {
  const m = site.magaza || {};
  const linkler = [
    m.appStore ? `<a class="dugme ana" href="${kacis(m.appStore)}" rel="noopener">App Store'dan indir</a>` : '',
    m.googlePlay ? `<a class="dugme ana" href="${kacis(m.googlePlay)}" rel="noopener">Google Play'den indir</a>` : ''
  ].filter(Boolean).join('\n        ');
  return `<section class="kart uygulama yazdirma-disi" aria-labelledby="b-uygulama">
      <h2 id="b-uygulama">${linkler ? 'Telefon uygulaması' : 'Telefon uygulaması yakında'}</h2>
      <p>Teklifinizi telefondan hazırlayın, PDF'i tek dokunuşla WhatsApp'tan gönderin. Logonuz, müşterileriniz ve eski teklifleriniz hep elinizin altında.</p>
      ${linkler ? `<div class="dugmeler">\n        ${linkler}\n      </div>` : '<p class="ipucu">iPhone ve Android uygulaması hazırlanıyor. Bu site ücretsiz olarak kullanılmaya devam edecek.</p>'}
    </section>`;
}

function kalemTablosu(meslek) {
  const h = HazirKalemler[meslek];
  if (!h) throw new Error('hazir-kalemler.js içinde "' + meslek + '" yok');
  const satirlar = h.kalemler.map(k => `<tr><td>${kacis(k.aciklama)}</td><td>${kacis(k.birim)}</td><td>—</td></tr>`).join('\n        ');
  return `<section class="kart hazir">
      <h2>Bu sayfadaki hazır kalemler</h2>
      <p>Butona bastığınızda teklif formu aşağıdaki kalemlerle açılır. <strong>Fiyatlar bilerek boştur</strong>; kendi fiyatınızı girersiniz. Gereksiz satırları silebilir, yenilerini ekleyebilirsiniz.</p>
      <table class="tablo">
        <thead><tr><th scope="col">Kalem (örnek)</th><th scope="col">Birim</th><th scope="col">Fiyat</th></tr></thead>
        <tbody>
        ${satirlar}
        </tbody>
      </table>
      <p><a class="dugme ana" href="../index.html?meslek=${encodeURIComponent(meslek)}">Bu kalemlerle teklif hazırla</a></p>
    </section>`;
}

function sssBolumu(sss) {
  if (!sss || !sss.length) return { html: '', jsonld: '' };
  const html = `<section class="sss">
      <h2>Sık sorulan sorular</h2>
      ${sss.map(x => `<h3>${kacis(x.s)}</h3>\n      <p>${kacis(x.c)}</p>`).join('\n      ')}
    </section>`;
  const veri = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: sss.map(x => ({ '@type': 'Question', name: x.s, acceptedAnswer: { '@type': 'Answer', text: x.c } }))
  };
  return { html, jsonld: `<script type="application/ld+json">${JSON.stringify(veri).replace(/</g, '\\u003c')}</script>` };
}

function sayfaYaz(s, sayfalar) {
  const adres = site.adres + s.slug + '/';
  const sss = sssBolumu(s.sss);
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${kacis(s.baslik)}</title>
  <meta name="description" content="${kacis(s.aciklama)}">
  <link rel="canonical" href="${adres}">
  <meta property="og:title" content="${kacis(s.baslik)}">
  <meta property="og:description" content="${kacis(s.aciklama)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${adres}">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:site_name" content="${kacis(site.ad)}">
  <link rel="stylesheet" href="../css/site.css">
  ${sss.jsonld}
</head>
<body>
  <!-- Bu dosya araclar/uret.js ile üretildi. Değiştirmek için sayfalar/${s.slug}.html dosyasını düzenleyip "npm run uret" çalıştırın. -->
  <header class="ust">
    <div class="kap ust-izgara">
      <a class="logo-yazi" href="../index.html">${kacis(site.ad)}</a>
      <a class="ust-dugme" href="../index.html">Teklif oluştur</a>
    </div>
  </header>
  <main class="kap yazi">
    <h1>${kacis(s.h1)}</h1>
    ${s.tur === 'meslek' ? kalemTablosu(s.meslek) : ''}
    ${s.govde.trim().replace(/\{\{eposta\}\}/g, kacis(site.eposta))}
    ${sss.html}
    <p class="cagri"><a class="dugme ana" href="../index.html${s.meslek ? '?meslek=' + encodeURIComponent(s.meslek) : ''}">Ücretsiz teklif hazırla</a></p>
    ${s.tur === 'genel' ? '' : uygulamaBolumu()}
  </main>
  ${altKisim(sayfalar, '../')}
</body>
</html>
`;
  const klasor = path.join(SRC, s.slug);
  fs.mkdirSync(klasor, { recursive: true });
  fs.writeFileSync(path.join(klasor, 'index.html'), html);
}

function anaSayfaAltKisim(sayfalar) {
  const dosya = path.join(SRC, 'index.html');
  const ham = fs.readFileSync(dosya, 'utf8');
  ['ALT', 'UYGULAMA'].forEach(ad => {
    if (!ham.includes(`<!-- ${ad}-BASLA -->`) || !ham.includes(`<!-- ${ad}-BITIR -->`)) throw new Error(`src/index.html içinde ${ad}-BASLA / ${ad}-BITIR işaretleri yok`);
  });
  const yeni = ham
    .replace(/<!-- ALT-BASLA -->[\s\S]*<!-- ALT-BITIR -->/, `<!-- ALT-BASLA -->\n  ${altKisim(sayfalar, '')}\n  <!-- ALT-BITIR -->`)
    .replace(/<!-- UYGULAMA-BASLA -->[\s\S]*<!-- UYGULAMA-BITIR -->/, `<!-- UYGULAMA-BASLA -->\n    ${uygulamaBolumu()}\n    <!-- UYGULAMA-BITIR -->`);
  fs.writeFileSync(dosya, yeni);
}

function siteHaritasi(sayfalar) {
  const bugun = new Date().toISOString().slice(0, 10);
  const adresler = [site.adres].concat(sayfalar.map(s => site.adres + s.slug + '/'));
  fs.writeFileSync(path.join(SRC, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adresler.map(a => `  <url><loc>${kacis(a)}</loc><lastmod>${bugun}</lastmod></url>`).join('\n')}
</urlset>
`);
  fs.writeFileSync(path.join(SRC, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.adres}sitemap.xml\n`);
}

const sayfalar = sayfalariOku();
sayfalar.forEach(s => sayfaYaz(s, sayfalar));
anaSayfaAltKisim(sayfalar);
siteHaritasi(sayfalar);
console.log(sayfalar.length + ' sayfa üretildi: ' + sayfalar.map(s => s.slug).join(', '));
