/** Delivery proof and refund - Rally design (screen 198) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading, Failed } from '@/components/studio/Kit';
import { Badge, Timeline } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function Order() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/orders/${id}`); // TODO(api): { order:{title,ref,tokens,status,steps,refundBy} }
  const o = q.data?.order || q.data || {}; const [busy, setBusy] = useState(false);
  async function confirm() { setBusy(true); const r = await act(`/api/orders/${id}/confirm`, 'POST', undefined, 'Order'); setBusy(false); if (r !== undefined) { Alert.alert('Thanks', 'Delivery confirmed.'); q.reload(); } }
  return (
    <Page title="Order" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="Confirm delivery" onPress={confirm} loading={busy} disabled={o.status === 'delivered'} link="Report a problem" onLink={() => router.push({ pathname: '/refund/[id]', params: { id } } as any)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{o.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{[o.ref && `Order ${o.ref}`, o.tokens != null && `${o.tokens} Tokens`].filter(Boolean).join(' · ')}</Text></View>
          {!!o.status && <Badge label={o.status} tone={o.status === 'shipped' ? 'gold' : 'teal'} />}
        </View>
        <Timeline steps={o.steps || []} />
        <Note>{o.refundBy ? `No proof of delivery by ${o.refundBy}? You are refunded automatically.` : 'No proof of delivery in time? You are refunded automatically.'}</Note>
      </>)}
    </Page>
  );
}
