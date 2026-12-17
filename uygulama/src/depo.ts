/*
 * depo.ts — Teklifler ve firma bilgileri SADECE bu telefonda (AsyncStorage) saklanır.
 * Web sitesindeki depolama.js aynen kullanılır; ona "anında okunan" bir depo vermek için
 * uygulama açılırken kayıtlar belleğe alınır, her yazma hem belleğe hem telefona yapılır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Depolama, type Depo } from './ortak';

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
  depo = Depolama.olustur({
    getItem: (k) => bellek.get(k) ?? null,
    setItem: (k, v) => {
      bellek.set(k, v);
      AsyncStorage.setItem(k, v).catch(() => {});
    },
  });
  return depo;
}

export function depoAl(): Depo {
  if (!depo) throw new Error('Depo hazır değil.');
  return depo;
}
