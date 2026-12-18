/*
 * Teklif hazır: özet, PDF olarak paylaş (WhatsApp vb.), yazdır, düzenle, kopyala, sil.
 * PDF telefonda üretilir (expo-print); internete hiçbir şey gönderilmez.
 */
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bolum, Dugme, renk } from '../bilesenler';
import { depoAl } from '../depo';
import { BelgeHtml, Hesap, UYGULAMA_ADI, Yaziyla } from '../ortak';
import { UCRETSIZ_TEKLIF_SINIRI, usePremium } from '../premium';

// A4, PostScript noktası cinsinden (1 pt = 1/72 inç)
const A4 = { width: 595, height: 842 };
const KENAR = 34; // ≈ 12 mm (iOS'ta kenar boşluğu buradan, Android'de CSS @page'den gelir)

function onayla(soru: string, evet: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(soru)) evet();
    return;
  }
  Alert.alert('Emin misiniz?', soru, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: evet },
  ]);
}

function bildir(mesaj: string) {
  if (Platform.OS === 'web') window.alert(mesaj);
  else Alert.alert('Bilgi', mesaj);
}

export default function Onizleme() {
  const { no } = useLocalSearchParams<{ no: string }>();
  const teklif = no ? depoAl().teklifBul(no) : null;
  const [mesgul, setMesgul] = useState(false);
  const { premium } = usePremium();

  if (!teklif) {
    return (
      <View style={{ padding: 16 }}>
        <Text style={s.metin}>Teklif bulunamadı. Silinmiş olabilir.</Text>
        <Dugme yazi="Tekliflere dön" onPress={() => router.replace('/')} />
      </View>
    );
  }

  // Premium: logo ve seçilen şablon. Ücretsiz: Klasik şablon + en altta küçük "ile hazırlandı" notu.
  const { html, sonuc } = BelgeHtml.olustur(
    teklif,
    premium
      ? { logo: true, sablon: depoAl().tercihOku().sablon }
      : { hazirlandiNotu: UYGULAMA_ADI + ' ile hazırlandı.' }
  );
  const kopyaSinirda = !premium && depoAl().teklifler().length >= UCRETSIZ_TEKLIF_SINIRI;

  async function pdfPaylas() {
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
      return;
    }
    setMesgul(true);
    try {
      const { uri } = await Print.printToFileAsync({ html, ...A4, margins: { left: KENAR, right: KENAR, top: KENAR, bottom: KENAR } });
      // Dosya adı anlamlı olsun: "Teklif-2026-001.pdf"
      const ad = 'Teklif-' + teklif!.teklifNo.replace(/[^0-9A-Za-z_-]+/g, '-') + '.pdf';
      const hedef = new File(Paths.cache, ad);
      await new File(uri).move(hedef, { overwrite: true });
      if (!(await Sharing.isAvailableAsync())) {
        bildir('Bu cihazda paylaşma kullanılamıyor.');
        return;
      }
      await Sharing.shareAsync(hedef.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Teklifi gönder' });
    } catch (e) {
      bildir('PDF hazırlanamadı: ' + (e as Error).message);
    } finally {
      setMesgul(false);
    }
  }

  async function yazdir() {
    try {
      await Print.printAsync({ html, ...A4, margins: { left: KENAR, right: KENAR, top: KENAR, bottom: KENAR } });
    } catch {
      // Kullanıcı yazdırmayı iptal ederse hata sayılmaz
    }
  }

  function sil() {
    onayla(teklif!.teklifNo + ' numaralı teklif bu telefondan silinsin mi?', () => {
      depoAl().teklifSil(teklif!.teklifNo);
      router.replace('/');
    });
  }

  const kalemSayisi = sonuc.satirlar.filter((r, i) => r.tutar || teklif.kalemler[i]?.aciklama).length;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16 }}>
      <Stack.Screen options={{ title: teklif.teklifNo }} />
      <Bolum baslik={teklif.musteri?.ad || 'Müşteri adı yok'}>
        <Text style={s.metin}>Teklif no: {teklif.teklifNo} · {BelgeHtml.tarihBicim(teklif.tarih)}</Text>
        <Text style={s.metin}>{kalemSayisi} kalem</Text>
        <Text style={s.toplam}>{Hesap.tutarBicim(sonuc.genelToplam)}</Text>
        <Text style={s.yaziyla}>{Yaziyla.tutariYaziyaCevir(sonuc.genelToplam)}</Text>
      </Bolum>

      <View style={{ gap: 10 }}>
        <Dugme yazi={mesgul ? 'PDF hazırlanıyor…' : 'PDF olarak gönder (WhatsApp vb.)'} onPress={pdfPaylas} disabled={mesgul} />
        <Dugme tur="ikincil" yazi="Önizle / yazdır" onPress={yazdir} />
        <Dugme tur="ikincil" yazi="Düzenle" onPress={() => router.push({ pathname: '/teklif', params: { no: teklif.teklifNo } })} />
        <Dugme tur="ikincil" yazi="Kopyala (yeni teklif)" onPress={() => (kopyaSinirda ? router.push('/premium') : router.push({ pathname: '/teklif', params: { kopya: teklif.teklifNo } }))} />
        <Dugme tur="tehlike" yazi="Sil" onPress={sil} />
      </View>
      <Text style={s.not}>PDF bu telefonda hazırlanır; teklifiniz hiçbir sunucuya gönderilmez.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  metin: { fontSize: 15, color: renk.soluk, marginBottom: 4 },
  toplam: { fontSize: 26, fontWeight: '800', color: renk.yazi, marginTop: 8 },
  yaziyla: { fontSize: 14, fontStyle: 'italic', color: renk.soluk, marginTop: 4 },
  not: { fontSize: 13, color: renk.soluk, marginTop: 16, textAlign: 'center' },
});
