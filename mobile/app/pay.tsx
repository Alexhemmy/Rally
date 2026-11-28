/** Pay - Rally design (screen 107). Starts checkout with the existing POST /api/tokens/purchase. */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Cap, Group, Row, Footer, Note, Loading } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';
import { packNgn, packTokens } from './buy-tokens';
import { useHaptics } from '@/hooks/useHaptics';

const METHODS = [
  { id: 'card', icon: 'card-outline', title: 'Card', body: 'Visa, Mastercard, Verve' },
  { id: 'bank_transfer', icon: 'business-outline', title: 'Bank transfer', body: 'Pay from any Nigerian bank' },
  { id: 'ussd', icon: 'keypad-outline', title: 'USSD', body: 'Dial a code on your phone' },
  { id: 'momo', icon: 'phone-portrait-outline', title: 'Mobile money', body: 'MTN, Airtel, 9mobile' },
] as const;

export default function Pay() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { packId } = useLocalSearchParams<{ packId: string }>();
  const packs = useApi<{ packs: any[] }>('/api/tokens/packs');
  const pack = packs.data?.packs.find((p) => p.id === packId);
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('card');
  const [busy, setBusy] = useState(false);

  async function pay() {
    if (method === 'momo') { router.push({ pathname: '/pay-momo', params: { packId } } as any); return; }
    setBusy(true); impact('medium');
    try {
      const res = await api<{ checkout?: { authorizationUrl?: string }; purchase?: { id?: string; status: string; tokens?: number } }>('/api/tokens/purchase', { method: 'POST', body: JSON.stringify({ packId, paymentMethod: method }) });
      if (res.checkout?.authorizationUrl) { await Linking.openURL(res.checkout.authorizationUrl); Alert.alert('Complete your payment', 'Finish in the page that opened. Your balance updates when the payment clears.', [{ text: 'OK', onPress: () => router.replace('/buy-tokens' as any) }]); }
      else if (res.purchase?.status === 'completed') { impact('success'); router.replace({ pathname: '/receipt/[id]', params: { id: res.purchase.id || 'latest' } } as any); }
    } catch (e: any) { Alert.alert('Payment failed', e.message || 'Could not start checkout. Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Pay" footer={<Footer label={pack ? `Pay ${ngn(packNgn(pack))}` : 'Pay'} onPress={pay} loading={busy} disabled={!pack} />}>
      {!pack ? <Loading /> : (
        <>
          <View style={{ marginTop: 10 }}><Group>
            <Row title={`${packTokens(pack).toLocaleString()} Tokens`} value={ngn(packNgn(pack))} />
            <Row title="Fees" value="₦0" />
            <Row title="Total" right={<Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{ngn(packNgn(pack))}</Text>} last />
          </Group></View>
          <Cap>Pay with</Cap>
          <View style={{ gap: 10 }} accessibilityRole="radiogroup">
            {METHODS.map((m) => { const on = method === m.id; return (
              <Pressable key={m.id} onPress={() => setMethod(m.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 14, borderRadius: 18, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel }}>
                <Ionicons name={m.icon as any} size={22} color={colors.text} />
                <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{m.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{m.body}</Text></View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View>
              </Pressable>); })}
          </View>
          <View style={{ marginTop: 16 }}><Note icon="lock-closed-outline" tone="mute">Payments are processed securely. Rally never sees your full card number.</Note></View>
        </>
      )}
    </Page>
  );
}
