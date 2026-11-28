/** Pay with mobile money - Rally design (screen 165). Prompt is sent to the phone; user approves with their PIN. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Group, Row, Footer, Note, Pills, Cap } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';
import { packNgn, packTokens } from './buy-tokens';

const PROVIDERS = [['mtn', 'MTN MoMo'], ['airtel', 'Airtel Money'], ['9mobile', '9mobile']];
export default function PayMomo() {
  const { colors } = useTheme();
  const router = useRouter();
  const { packId } = useLocalSearchParams<{ packId: string }>();
  const packs = useApi<{ packs: any[] }>('/api/tokens/packs');
  const pack = packs.data?.packs.find((p) => p.id === packId);
  const [prov, setProv] = useState('mtn'); const [phone, setPhone] = useState(''); const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    try {
      const r = await api<any>('/api/tokens/purchase', { method: 'POST', body: JSON.stringify({ packId, paymentMethod: 'mobile_money', provider: prov, phone: '+234' + phone.replace(/\D/g, '').replace(/^0/, '') }) }); // TODO(api)
      Alert.alert('Check your phone', 'Approve the prompt with your PIN. It lasts 5 minutes.', [{ text: 'OK', onPress: () => router.replace(r?.purchase?.id ? { pathname: '/receipt/[id]', params: { id: r.purchase.id } } as any : '/buy-tokens' as any) }]);
    } catch (e: any) { Alert.alert('Payment', e.message || 'Could not send the prompt.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Pay with mobile money" footer={<Footer label="Send payment prompt" onPress={send} loading={busy} disabled={!pack || phone.replace(/\D/g, '').length < 10} />}>
      <Cap>Provider</Cap>
      <Pills value={prov} onChange={setProv} options={PROVIDERS.map(([v, l]) => ({ value: v, label: l }))} />
      <View style={{ marginTop: 16 }}><TextField label="Mobile money number" value={phone} onChangeText={(t) => setPhone(t.replace(/[^\d ]/g, ''))} keyboardType="phone-pad" placeholder="803 555 0142" left={<Text style={{ color: colors.text, fontWeight: '700' }}>+234</Text>} /></View>
      {!!pack && <Group><Row title={`${packTokens(pack).toLocaleString()} Tokens`} value={ngn(packNgn(pack))} /><Row title="Service fee" value="₦0" /><Row title="Total" right={<Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{ngn(packNgn(pack))}</Text>} last /></Group>}
      <View style={{ marginTop: 14 }}><Note icon="phone-portrait-outline" tone="mute">We send a prompt to your phone. Approve it with your PIN. The prompt lasts 5 minutes.</Note></View>
    </Page>
  );
}
