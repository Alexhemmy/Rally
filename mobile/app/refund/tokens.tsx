/** Request a refund (unspent Tokens) - Rally design (screen 163) */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Footer, Group, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

const WHY = [['mistake', 'I bought by mistake'], ['twice', 'Payment taken twice'], ['missing', 'Tokens did not arrive'], ['other', 'Other']];
export default function RefundTokens() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<any>('/api/tokens/refundable'); // TODO(api): latest eligible purchase
  const p = q.data?.purchase || q.data || {};
  const [why, setWhy] = useState('mistake'); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); try { await api('/api/tokens/refunds', { method: 'POST', body: JSON.stringify({ purchaseId: p.id, reason: why }) }); Alert.alert('Refund requested', `We will send it back to ${p.method || 'your original payment method'}. Usually 3 to 5 days.`, [{ text: 'OK', onPress: () => router.back() }]); } catch (e: any) { Alert.alert('Refund', e.message || 'Could not request.'); } finally { setBusy(false); } }
  return (
    <Page title="Request a refund" footer={<Footer label="Request refund" onPress={go} loading={busy} disabled={!p.id} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontWeight: '900' }}>T</Text></View>
        <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{p.tokens != null ? `${Number(p.tokens).toLocaleString()} Tokens` : 'No eligible purchase'}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{[p.when, ngn(p.amountNgn), p.method].filter((x) => x && x !== '—').join(' · ')}</Text></View>
        {!!p.id && <View style={{ paddingHorizontal: 8, height: 22, borderRadius: 11, backgroundColor: colors.teal + '26', justifyContent: 'center' }}><Text style={{ color: colors.teal, fontSize: 10, fontWeight: '900' }}>ELIGIBLE</Text></View>}
      </View>
      <Cap>Why are you asking?</Cap>
      <View accessibilityRole="radiogroup">{WHY.map(([k, l]) => { const on = why === k; return <Pressable key={k} onPress={() => setWhy(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, height: 52 }}><View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{l}</Text></Pressable>; })}</View>
      <View style={{ marginTop: 10 }}><Note icon="information-circle-outline" tone="mute">Unspent Tokens can be refunded within 14 days. Tokens already sent as Gifts cannot be refunded.</Note></View>
      <View style={{ marginTop: 12 }}><Group><Row title="Refund to" value={p.method} /><Row title="Usually takes" value="3 to 5 days" last /></Group></View>
    </Page>
  );
}
