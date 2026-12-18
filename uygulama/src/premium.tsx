/*
 * premium.tsx — Yıllık Premium aboneliği (App Store / Google Play mağaza içi satın alma).
 *
 * - Satış SADECE mağaza üzerinden yapılır (CLAUDE.md Bölüm 1A). Uygulamada web'e satış linki yok.
 * - Mağaza modülü (expo-iap) Expo Go'da ve web'de yoktur; orada mağaza "kullanılamıyor" sayılır.
 * - Son bilinen durum telefonda saklanır; mağazaya ulaşılınca her açılışta yeniden kontrol edilir.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

// Mağazalarda bu kimlikle bir "otomatik yenilenen abonelik" açılacak (App Store Connect + Play Console).
export const PREMIUM_URUN = 'premium_yillik';
const ANAHTAR = 'teklif-olusturucu:premium';
const GELISTIRICI_ANAHTAR = 'teklif-olusturucu:gelistirici-premium';

type Iap = typeof import('expo-iap');
let iapModulu: Iap | null | undefined;
function iapYukle(): Iap | null {
  if (iapModulu !== undefined) return iapModulu;
  if (Platform.OS === 'web' || Constants.executionEnvironment === 'storeClient') {
    iapModulu = null; // web ve Expo Go: mağaza modülü yok
  } else {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      iapModulu = require('expo-iap') as Iap;
    } catch {
      iapModulu = null;
    }
  }
  return iapModulu;
}

type PremiumDurum = {
  premium: boolean;
  magazaHazir: boolean; // mağazaya bağlanıldı ve ürün bulundu
  fiyat: string; // ör. "₺349,99"
  mesgul: boolean;
  hata: string;
  satinAl: () => Promise<void>;
  geriYukle: () => Promise<string>;
  aboneligiYonet: () => Promise<void>;
  gelistiriciPremium: boolean; // sadece geliştirme sürümünde deneme için
  gelistiriciAyarla: (acik: boolean) => void;
};

const Baglam = createContext<PremiumDurum | null>(null);

export function usePremium(): PremiumDurum {
  const d = useContext(Baglam);
  if (!d) throw new Error('PremiumSaglayici eksik.');
  return d;
}

export function PremiumSaglayici({ children }: { children: ReactNode }) {
  const [magazaPremium, setMagazaPremium] = useState(false);
  const [gelistiriciPremium, setGelistiriciPremium] = useState(false);
  const [magazaHazir, setMagazaHazir] = useState(false);
  const [fiyat, setFiyat] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState('');
  const androidTeklif = useRef<string | null>(null);

  const premiumKaydet = useCallback((acik: boolean) => {
    setMagazaPremium(acik);
    AsyncStorage.setItem(ANAHTAR, acik ? '1' : '0').catch(() => {});
  }, []);

  // Mağazadaki aktif aboneliği kontrol et. Mağazaya ulaşılamazsa son bilinen durum kalır.
  const durumKontrol = useCallback(async (): Promise<boolean | null> => {
    const iap = iapYukle();
    if (!iap) return null;
    try {
      const aktif = await iap.getActiveSubscriptions([PREMIUM_URUN]);
      const var_ = aktif.some((a) => a.productId === PREMIUM_URUN && a.isActive);
      premiumKaydet(var_);
      return var_;
    } catch {
      return null;
    }
  }, [premiumKaydet]);

  useEffect(() => {
    let iptal = false;
    AsyncStorage.multiGet([ANAHTAR, GELISTIRICI_ANAHTAR])
      .then(([[, p], [, g]]) => {
        if (iptal) return;
        setMagazaPremium(p === '1');
        if (__DEV__) setGelistiriciPremium(g === '1');
      })
      .catch(() => {});

    const iap = iapYukle();
    if (!iap) return () => { iptal = true; };

    const alindi = iap.purchaseUpdatedListener(async (satin) => {
      if (satin.productId !== PREMIUM_URUN || satin.purchaseState !== 'purchased') return;
      try {
        await iap.finishTransaction({ purchase: satin, isConsumable: false });
      } catch {
        // Bitirilemese de bir sonraki açılışta mağaza yeniden bildirir
      }
      premiumKaydet(true);
      setMesgul(false);
    });
    const hataDinle = iap.purchaseErrorListener((e) => {
      setMesgul(false);
      if (e.code === iap.ErrorCode.UserCancelled) return;
      setHata(e.message || 'Satın alma tamamlanamadı.');
    });

    (async () => {
      try {
        await iap.initConnection();
        const urunler = await iap.fetchProducts({ skus: [PREMIUM_URUN], type: 'subs' });
        const urun = (urunler || []).find((u) => u.id === PREMIUM_URUN);
        if (!iptal && urun) {
          setFiyat(urun.displayPrice);
          const teklif = (urun.subscriptionOffers || []).find((o) => o.offerTokenAndroid);
          androidTeklif.current = teklif?.offerTokenAndroid ?? null;
          setMagazaHazir(true);
        }
        await durumKontrol();
      } catch {
        // İnternet yoksa vb.: son bilinen durumla devam
      }
    })();

    return () => {
      iptal = true;
      alindi.remove();
      hataDinle.remove();
      iap.endConnection().catch(() => {});
    };
  }, [durumKontrol, premiumKaydet]);

  const satinAl = useCallback(async () => {
    const iap = iapYukle();
    if (!iap || !magazaHazir) {
      setHata('Mağazaya şu anda ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.');
      return;
    }
    setHata('');
    setMesgul(true);
    try {
      await iap.requestPurchase({
        type: 'subs',
        request: {
          apple: { sku: PREMIUM_URUN },
          google: {
            skus: [PREMIUM_URUN],
            subscriptionOffers: androidTeklif.current ? [{ sku: PREMIUM_URUN, offerToken: androidTeklif.current }] : undefined,
          },
        },
      });
      // Sonuç purchaseUpdatedListener / purchaseErrorListener ile gelir
    } catch (e) {
      setMesgul(false);
      const kod = (e as { code?: string }).code;
      if (kod !== iap.ErrorCode.UserCancelled) setHata((e as Error).message || 'Satın alma başlatılamadı.');
    }
  }, [magazaHazir]);

  const geriYukle = useCallback(async () => {
    const iap = iapYukle();
    if (!iap) return 'Mağazaya şu anda ulaşılamıyor.';
    setMesgul(true);
    try {
      await iap.restorePurchases();
      const sonuc = await durumKontrol();
      if (sonuc === null) return 'Mağazaya ulaşılamadı. Daha sonra tekrar deneyin.';
      return sonuc ? 'Premium aboneliğiniz geri yüklendi.' : 'Bu hesapta aktif bir Premium abonelik bulunamadı.';
    } catch (e) {
      // Kullanıcı Apple/Google girişini iptal ettiyse mesaj gösterme.
      const kod = (e as { code?: string }).code;
      if (kod === iap.ErrorCode.UserCancelled) return '';
      return 'Geri yükleme yapılamadı. Daha sonra tekrar deneyin.';
    } finally {
      setMesgul(false);
    }
  }, [durumKontrol]);

  const aboneligiYonet = useCallback(async () => {
    const iap = iapYukle();
    if (!iap) return;
    try {
      await iap.deepLinkToSubscriptions({ skuAndroid: PREMIUM_URUN });
    } catch {
      // Mağaza açılamazsa sessiz geç
    }
  }, []);

  const gelistiriciAyarla = useCallback((acik: boolean) => {
    if (!__DEV__) return;
    setGelistiriciPremium(acik);
    AsyncStorage.setItem(GELISTIRICI_ANAHTAR, acik ? '1' : '0').catch(() => {});
  }, []);

  const deger = useMemo<PremiumDurum>(() => ({
    premium: magazaPremium || (__DEV__ && gelistiriciPremium),
    magazaHazir, fiyat, mesgul, hata, satinAl, geriYukle, aboneligiYonet, gelistiriciPremium, gelistiriciAyarla,
  }), [magazaPremium, gelistiriciPremium, magazaHazir, fiyat, mesgul, hata, satinAl, geriYukle, aboneligiYonet, gelistiriciAyarla]);

  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>;
}

// Ücretsiz sürümde saklanabilecek teklif sayısı
export const UCRETSIZ_TEKLIF_SINIRI = 3;
