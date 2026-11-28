/** Fund giveaway (escrow) - Rally design (screen 207). ?id= */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Loading, Failed } from '@/components/studio/Kit';
import { KV } from '@/components/studio/Kit2';
import { Note } from '@/components/studio/Kit';
import { act } from '@/lib/act';
import { useApi, ngn } from '@/lib/useApi';

export default function FundGiveaway() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giveaways/${id}/escrow`); // TODO(api): { prizeText, winners, endsText, payInNgn, feeNgn }
  const d = q.data?.escrow || q.data || {}; const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/giveaways/${id}/fund`, 'POST', undefined, 'Fund giveaway'); setBusy(false); if (r !== undefined) Alert.alert('Published', 'The prize is held by Rally until winners claim it.', [{ text: 'OK', onPress: () => router.back() }]); }
  return (
    <Page title="Fund giveaway" footer={<Footer label="Fund and publish" onPress={go} loading={busy} disabled={!d.payInNgn} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <KV rows={[['Prize', d.prizeText], ['Winners', d.winners != null ? String(d.winners) : undefined], ['Ends', d.endsText]]} />
        <Cap>Prize is held in escrow</Cap>
        <Note icon="lock-closed-outline" tone="mute">The prize is paid in now and held by Rally. It is released to winners, or returned to you if the giveaway is cancelled.</Note>
        <KV rows={[['Pay in', ngn(d.payInNgn)], ['Fee', ngn(d.feeNgn)]]} />
      </>)}
    </Page>
  );
}
