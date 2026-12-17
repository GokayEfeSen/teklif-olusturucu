/*
 * bilesenler.tsx — Ekranlarda tekrar kullanılan sade parçalar: etiketli alan, düğme, bölüm, seçim çipi.
 * Dokunma alanları en az 48 px; yazılar okunaklı ve kontrastı yüksek.
 */
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

export const renk = {
  ana: '#1d4ed8',
  anaAcik: '#eef2ff',
  yazi: '#1f2933',
  soluk: '#52606d',
  cizgi: '#cbd2d9',
  zemin: '#f5f7fa',
  beyaz: '#ffffff',
  hata: '#b91c1c',
};

export function Alan({ etiket, ipucu, ...props }: { etiket: string; ipucu?: string } & TextInputProps) {
  return (
    <View style={s.alan}>
      <Text style={s.etiket}>{etiket}</Text>
      <TextInput
        accessibilityLabel={etiket}
        placeholderTextColor="#9aa5b1"
        style={[s.girdi, props.multiline && s.cokSatir]}
        {...props}
      />
      {ipucu ? <Text style={s.ipucu}>{ipucu}</Text> : null}
    </View>
  );
}

export function Dugme({ yazi, onPress, tur = 'ana', disabled }: {
  yazi: string; onPress: () => void; tur?: 'ana' | 'ikincil' | 'tehlike'; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.dugme, s[tur], (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={[s.dugmeYazi, tur !== 'ana' && { color: tur === 'tehlike' ? renk.hata : renk.ana }]}>{yazi}</Text>
    </Pressable>
  );
}

export function Cip({ yazi, secili, onPress }: { yazi: string; secili?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!secili }}
      onPress={onPress}
      style={[s.cip, secili && s.cipSecili]}
    >
      <Text style={[s.cipYazi, secili && { color: renk.beyaz }]}>{yazi}</Text>
    </Pressable>
  );
}

export function Bolum({ baslik, children }: { baslik: string; children: ReactNode }) {
  return (
    <View style={s.bolum}>
      <Text style={s.bolumBaslik} accessibilityRole="header">{baslik}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  alan: { marginBottom: 12 },
  etiket: { fontSize: 14, fontWeight: '600', color: renk.yazi, marginBottom: 4 },
  girdi: {
    minHeight: 48, borderWidth: 1, borderColor: renk.cizgi, borderRadius: 8,
    paddingHorizontal: 12, fontSize: 16, color: renk.yazi, backgroundColor: renk.beyaz,
  },
  cokSatir: { minHeight: 96, paddingTop: 10, textAlignVertical: 'top' },
  ipucu: { fontSize: 12, color: renk.soluk, marginTop: 4 },
  dugme: { minHeight: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ana: { backgroundColor: renk.ana },
  ikincil: { backgroundColor: renk.beyaz, borderWidth: 1, borderColor: renk.ana },
  tehlike: { backgroundColor: renk.beyaz, borderWidth: 1, borderColor: renk.hata },
  dugmeYazi: { color: renk.beyaz, fontSize: 16, fontWeight: '700' },
  cip: {
    minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: renk.ana,
    justifyContent: 'center', marginRight: 8, marginBottom: 8, backgroundColor: renk.beyaz,
  },
  cipSecili: { backgroundColor: renk.ana },
  cipYazi: { color: renk.ana, fontSize: 15, fontWeight: '600' },
  bolum: { backgroundColor: renk.beyaz, borderRadius: 12, padding: 16, marginBottom: 12 },
  bolumBaslik: { fontSize: 17, fontWeight: '700', color: renk.yazi, marginBottom: 12 },
});
