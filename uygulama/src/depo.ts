/*
 * depo.ts — Teklifler ve firma bilgileri SADECE bu telefonda (AsyncStorage) saklanır.
 * Web sitesindeki depolama.js aynen kullanılır; ona "anında okunan" bir depo vermek için
 * uygulama açılırken kayıtlar belleğe alınır, her yazma hem belleğe hem telefona yapılır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Depolama, type Depo, type Musteri } from './ortak';

const ON_EK = 'teklif-olusturucu:';
const bellek = new Map<string, string>();
let depo: Depo | null = null;

export async function depoHazirla(): Promise<Depo> {
  if (depo) return depo;
  try {
    const anahtarlar = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(ON_EK));
    const ciftler = await AsyncStorage.multiGet(anahtarlar);
    ciftler.forEach(([k, v]) => { if (v != null) bellek.set(k, v); });
  } catch {
    // Okunamazsa boş başla; uygulama yine çalışsın
  }
  // Telefonda 500 teklife kadar saklanabilir; ücretsiz sürüm sınırı ekranda uygulanır (premium.tsx).
  depo = Depolama.olustur({ getItem: oku, setItem: yaz }, { azamiTeklif: 500 });
  return depo;
}

function oku(k: string): string | null {
  return bellek.get(k) ?? null;
}
function yaz(k: string, v: string) {
  bellek.set(k, v);
  AsyncStorage.setItem(k, v).catch(() => {});
}

// ---- Müşteri listesi (premium) ----
const MUSTERI_ANAHTAR = ON_EK + 'musteriler';

export function musterileriOku(): Musteri[] {
  try {
    const liste = JSON.parse(oku(MUSTERI_ANAHTAR) || '[]');
    return Array.isArray(liste) ? liste.filter((m) => m && typeof m.ad === 'string') : [];
  } catch {
    return [];
  }
}

// Aynı adlı müşteri varsa bilgileri güncellenir; liste ada göre sıralı tutulur.
export function musteriKaydet(m: Musteri, eskiAd?: string) {
  const ad = m.ad.trim();
  if (!ad) return;
  const anahtar = (s: string) => s.trim().toLocaleLowerCase('tr-TR');
  const liste = musterileriOku().filter((x) => anahtar(x.ad) !== anahtar(ad) && (!eskiAd || anahtar(x.ad) !== anahtar(eskiAd)));
  liste.push({ ad, tel: (m.tel || '').trim(), adres: (m.adres || '').trim() });
  liste.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  yaz(MUSTERI_ANAHTAR, JSON.stringify(liste));
}

export function musteriSil(ad: string) {
  yaz(MUSTERI_ANAHTAR, JSON.stringify(musterileriOku().filter((x) => x.ad !== ad)));
}

export function depoAl(): Depo {
  if (!depo) throw new Error('Depo hazır değil.');
  return depo;
}
