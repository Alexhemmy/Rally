/** Combo Gifts (live) - Rally design (screen 192). ?handle=&giftId=&name=&cost=&streamId=. Spend limits are enforced by the server. */
import { useEffect, useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { KV } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { act } from '@/lib/act';

export default function ComboGift() {
  const { colors } = useTheme(); const { impact } = useHaptics();
  const { handle, giftId, name, cost, streamId } = useLocalSearchParams<{ handle: string; giftId: string; name?: string; cost?: string; streamId?: string }>();
  const per = Number(cost) || 10;
  const [n, setN] = useState(1); const [left, setLeft] = useState(4); const [busy, setBusy] = useState(false); const t = useRef<any>(null);
  useEffect(() => { t.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t.current); }, []);
  async function again() {
    setBusy(true); impact('medium');
    const r = await act('/api/gifts/send', 'POST', { favoriteHandle: handle, catalogItemId: giftId, streamId, combo: true }, 'Combo'); // TODO(api): combo flag
    setBusy(false);
    if (r !== undefined) { setN((x) => x + 1); setLeft(4); impact('success'); } else Alert.alert('Combo stopped', 'You may have reached your spend limit or run out of Tokens.');
  }
  return (
    <Page title="Combo Gift" footer={<Footer label={`Send again · ${per}`} onPress={again} loading={busy} disabled={left === 0} />}>
      <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 8 }}>Send the same Gift in a row to build a combo. Combos show on screen during a live.</Text>
      <View style={{ alignItems: 'center', padding: 22, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 14 }}>
        <View style={{ width: 88, height: 88, borderRadius: 26, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="heart" size={44} color="#fff" /></View>
        <Text accessibilityLabel={`Combo times ${n}`} style={{ color: colors.text, fontSize: 48, fontWeight: '900', marginTop: 8 }}>x {n}</Text>
        <Text style={{ color: colors.mute, fontSize: 13 }}>{left > 0 ? `Streak ends in ${left} seconds` : 'Streak ended'}</Text>
      </View>
      <KV rows={[['Gifts in combo', String(n)], ['Tokens', String(n * per)]]} />
      <View style={{ marginTop: 14 }}><Note>Spend alerts still apply. Combos stop at your daily limit.</Note></View>
    </Page>
  );
}
