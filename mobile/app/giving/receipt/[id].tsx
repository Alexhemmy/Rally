/** Giving receipt - Rally design (screen 203) */
import { Alert, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function GivingReceipt() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giving/receipts/${id}`); // TODO(api)
  const r = q.data?.receipt || q.data || {};
  const text = `Giving receipt ${r.reference || ''}: ${r.tokens ?? ''} Tokens to ${r.campaign || ''} on ${r.date || ''}.`;
  return (
    <Page title="Receipt" footer={<Footer label="Download receipt" onPress={() => r.pdfUrl ? Share.share({ message: r.pdfUrl }) : Alert.alert('Receipt', 'The PDF is not available yet.')} link="Share" onLink={() => Share.share({ message: text })} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="heart" tone="teal" title="Thank you" body={r.beneficiary ? `Your gift reached ${r.beneficiary}.` : undefined} />
        <KV rows={[['Gift', r.tokens != null ? `${r.tokens} Tokens` : undefined], ['To', r.campaign], ['Reference', r.reference], ['Date', r.date]]} />
      </>)}
    </Page>
  );
}
