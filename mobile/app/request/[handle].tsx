/** Request (video shout-out / song stems) - Rally design (screen 110) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Group, Row } from '@/components/studio/Kit';
import { Avatar, Segmented, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function RequestScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/favorites/${handle}/offers`); // TODO(api)
  const [kind, setKind] = useState<'shoutout' | 'stems'>('shoutout');
  const [who, setWho] = useState(''); const [what, setWhat] = useState(''); const [busy, setBusy] = useState(false);
  const offer = (q.data?.offers || []).find((o: any) => o.kind === kind);

  async function pay() {
    setBusy(true);
    try { const r = await api<any>('/api/store/requests', { method: 'POST', body: JSON.stringify({ favoriteHandle: handle, kind, recipient: who.trim(), brief: what.trim() }) }); router.replace({ pathname: '/receipt/[id]', params: { id: r?.order?.id || 'latest' } } as any); } // TODO(api)
    catch (e: any) { Alert.alert('Request', e.message || 'Could not send your request.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Request" footer={<Footer label={offer ? `Pay ${ngn(offer.priceNgn)}` : 'Pay'} onPress={pay} loading={busy} disabled={!offer || !who.trim() || !what.trim()} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 }}>
        <Avatar name={q.data?.displayName || handle} size={40} />
        <View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{q.data?.displayName || handle}</Text>{!!offer?.deliveryDays && <Text style={{ color: colors.mute, fontSize: 13 }}>Delivers in about {offer.deliveryDays} days</Text>}</View>
      </View>
      <Segmented value={kind} onChange={setKind} options={[{ value: 'shoutout', label: 'Video shout-out' }, { value: 'stems', label: 'Song stems' }]} />
      <View style={{ marginTop: 18 }}>
        <TextField label="Who is it for?" value={who} onChangeText={setWho} maxLength={60} placeholder="My mum, Funke" />
        <TextField label="What should they say?" value={what} onChangeText={setWhat} maxLength={280} multiline style={{ height: 120, paddingTop: 14, textAlignVertical: 'top' }} />
        <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'right', marginTop: -6, marginBottom: 12 }}>{what.length} / 280</Text>
      </View>
      <Group><Row title={kind === 'shoutout' ? 'Video shout-out' : 'Song stems'} value={ngn(offer?.priceNgn)} /><Row title="Due by" value={offer?.dueBy || '—'} last /></Group>
      <View style={{ marginTop: 14 }}><Note>Your money is held until they deliver. If they decline or are late, you are refunded in full.</Note></View>
    </Page>
  );
}
