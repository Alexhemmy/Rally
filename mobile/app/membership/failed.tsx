/** Failed renewal retry - Rally design (screen 195). ?handle= */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function FailedRenewal() {
  const router = useRouter(); const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/fan-club/${handle}/membership`);
  const m = q.data?.membership || {}; const [busy, setBusy] = useState(false);
  async function retry() { setBusy(true); const r = await act(`/api/fan-club/${handle}/membership/retry`, 'POST', undefined, 'Renewal'); setBusy(false); if (r !== undefined) { Alert.alert('Renewed', 'Your membership is active again.', [{ text: 'OK', onPress: () => router.back() }]); } } // TODO(api)
  return (
    <Page title="Payment issue" footer={<Footer label="Retry now" onPress={retry} loading={busy} link="Buy Tokens" onLink={() => router.push('/buy-tokens' as any)} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="warning-outline" tone="coral" title="We could not renew" body={`Your ${m.tier || ''} membership payment was declined.`} />
        <KV rows={[['Plan', m.tier ? `${m.tier}${m.price != null ? ` · ${m.price} Tokens` : ''}` : undefined], ['Retry', m.retryText || 'Tomorrow, automatic'], ['Access ends', m.endsText]]} />
        <Note icon="card-outline" tone="teal">Add enough Tokens or update your payment method to keep your perks.</Note>
      </>)}
    </Page>
  );
}
