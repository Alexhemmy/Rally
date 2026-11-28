/** Limited-edition drop - Rally design (screen 190). No fake countdowns: shows real supply and end date only. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, KV, Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function LimitedDrop() {
  const { colors } = useTheme(); const router = useRouter();
  const q = useApi<any>('/api/gifts/drop/draft'); // TODO(api): { drop:{id,name,price,supply,sold,perFan,endsText} }
  const d = q.data?.drop || q.data || {}; const [busy, setBusy] = useState(false);
  const [a, b] = artFor(d.name || 'drop');
  async function live() { setBusy(true); const r = await act(`/api/gifts/drop/${d.id}/live`, 'POST', undefined, 'Drop'); setBusy(false); if (r !== undefined) { Alert.alert('Live', 'Your drop is live.', [{ text: 'OK', onPress: () => router.back() }]); } }
  return (
    <Page title="Limited drop" footer={<Footer label="Set drop live" onPress={live} loading={busy} disabled={!d.id} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <LinearGradient colors={[a, b]} style={{ width: 76, height: 76, borderRadius: 20 }} />
          <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}><Badge label="Limited" tone="gold" /><Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>{d.name}</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{d.endsText}</Text></View>
        </View>
        <KV rows={[['Price', d.price != null ? `${d.price} Tokens` : undefined], ['Available', d.supply != null ? `${d.supply - (d.sold ?? 0)} of ${d.supply}` : undefined], ['Per fan', d.perFan ? `Up to ${d.perFan}` : undefined]]} />
        {d.supply ? <View style={{ marginTop: 14 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}><Text style={{ color: colors.text, fontWeight: '800' }}>Sold</Text><Text style={{ color: colors.text, fontWeight: '800' }}>{d.sold ?? 0} sold</Text></View><Progress pct={((d.sold ?? 0) / d.supply) * 100} /></View> : null}
        <View style={{ marginTop: 14 }}><Note icon="warning-outline" tone="gold">Limited Gifts show a supply count. No pressure tactics: no fake countdowns.</Note></View>
      </>)}
    </Page>
  );
}
