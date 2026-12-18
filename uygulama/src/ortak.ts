/*
 * ortak.ts — Web sitesiyle ORTAK kullanılan hesap dosyalarını (../../src/js) uygulamaya bağlar.
 * KDV oranları, toplam/iskonto hesabı ve "yazıyla" tutar tek yerde durur; burada sadece türleri yazılı.
 */
/* eslint-disable @typescript-eslint/no-require-imports */

export type Kalem = { aciklama: string; miktar: string; birim: string; birimFiyat: string; kdvOrani: number };
export type Firma = { ad?: string; tel?: string; eposta?: string; adres?: string; vd?: string; vn?: string; logo?: string };
export type Teklif = {
  firma?: Firma;
  musteri: { ad: string; tel: string; adres: string };
  teklifNo: string;
  tarih: string; // YYYY-AA-GG
  gecerlilik: string;
  kalemler: Kalem[];
  kdvDahil: boolean;
  iskonto: { tur: 'yuzde' | 'tutar'; deger: string };
  notlar: string;
  sablon?: string;
  kayitZamani?: string;
};
export type HesapSonucu = {
  satirlar: { miktarBinde: number; birimFiyatKurus: number; kdvOrani: number; tutar: number; gecerli: boolean }[];
  araToplam: number;
  iskonto: number;
  matrah: number;
  kdvGruplari: { oran: number; matrah: number; kdv: number }[];
  toplamKdv: number;
  genelToplam: number;
  hatalar: string[];
};

export const Hesap: {
  hesapla(g: { kalemler: Kalem[]; kdvDahil: boolean; iskonto?: Teklif['iskonto'] }): HesapSonucu;
  tutarBicim(kurus: number): string;
} = require('../../src/js/hesap');

export const Yaziyla: { tutariYaziyaCevir(kurus: number): string } = require('../../src/js/yaziyla');

export const Degerler: {
  sonGuncelleme: string;
  kdvOranlari: { oran: number; ad: string }[];
  varsayilanKdv: number;
  uyariMetni: string;
  faturaDegilNotu: string;
  hazirSartlar: string[];
} = require('../../src/js/degerler');

export const HazirKalemler: Record<string, { ad: string; kalemler: { aciklama: string; birim: string }[] }> =
  require('../../src/js/hazir-kalemler');

export const BelgeHtml: {
  olustur(veri: Teklif, secenek?: { hazirlandiNotu?: string; logo?: boolean; sablon?: string }): { html: string; sonuc: HesapSonucu };
  SABLONLAR: Record<string, { ad: string }>;
  sonGecerlilik(iso: string, gun: string | number): string;
  tarihBicim(iso: string): string;
} = require('./belge-html');

export type Depo = {
  firmaOku(): Firma;
  firmaKaydet(f: Firma): void;
  teklifler(): Teklif[];
  teklifKaydet(t: Teklif, simdi?: string): Teklif[];
  teklifBul(no: string): Teklif | null;
  teklifSil(no: string): void;
  sonrakiTeklifNo(yil: number): string;
  tercihOku(): { sablon?: string };
  tercihKaydet(t: { sablon?: string }): void;
};
export const Depolama: {
  olustur(depo: { getItem(k: string): string | null; setItem(k: string, v: string): void }, secenek?: { azamiTeklif?: number }): Depo;
  AZAMI_TEKLIF: number;
} = require('../../src/js/depolama');

// Uygulama adı henüz kesin değil; karar verilince sadece burası değişir.
export const UYGULAMA_ADI = 'Teklif Oluşturucu';
export type Musteri = { ad: string; tel: string; adres: string };
export const SITE_ADRESI = 'https://gokayefesen.github.io/teklif-olusturucu/';

export function bugunIso(): string {
  const t = new Date();
  const iki = (n: number) => String(n).padStart(2, '0');
  return t.getFullYear() + '-' + iki(t.getMonth() + 1) + '-' + iki(t.getDate());
}

// "17.12.2026" → "2026-12-17"; geçersizse null
export function tarihOku(metin: string): string | null {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(metin.trim());
  if (!m) return null;
  const g = Number(m[1]), a = Number(m[2]), y = Number(m[3]);
  const d = new Date(y, a - 1, g);
  if (d.getFullYear() !== y || d.getMonth() !== a - 1 || d.getDate() !== g) return null;
  return y + '-' + String(a).padStart(2, '0') + '-' + String(g).padStart(2, '0');
}

export function bosKalem(): Kalem {
  return { aciklama: '', miktar: '1', birim: 'adet', birimFiyat: '', kdvOrani: Degerler.varsayilanKdv };
}
