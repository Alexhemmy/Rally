/** Proof of payout - Rally design (screen 209) */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function PayoutProof() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giveaways/wins/${id}/proof`); // TODO(api)
  const p = q.data?.proof || q.data || {};
  return (
    <Page title="Payout proof" footer={<Footer label="View on giveaway page" onPress={() => router.push('/giveaways' as any)} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="checkmark" tone="teal" title="Prize paid" body={p.amountText ? `${p.amountText} sent to your account.` : undefined} />
        <KV rows={[['Reference', p.reference], ['Paid by', p.paidBy], ['Date', p.date]]} />
        <Note>Rally publishes proof of payout on the giveaway page.</Note>
      </>)}
    </Page>
  );
}
