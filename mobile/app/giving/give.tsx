/** Give to a campaign (Tokens) - used by the Campaign screen. ?id=&title= */
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Pills, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function GiveToCampaign() {
  const router = useRouter(); const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const [amt, setAmt] = useState('100'); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r: any = await act(`/api/giving/campaigns/${id}/give`, 'POST', { tokens: Number(amt) }, 'Give'); setBusy(false); if (r !== undefined) router.replace({ pathname: '/giving/receipt/[id]', params: { id: r?.receipt?.id || r?.id || 'latest' } } as any); } // TODO(api)
  return (
    <Page title={title || 'Give'} footer={<Footer label={`Give ${amt || 0} Tokens`} onPress={go} loading={busy} disabled={Number(amt) <= 0} />}>
      <Pills value={amt} onChange={setAmt} options={['50', '100', '500', '1000'].map((v) => ({ value: v, label: `${v}` }))} />
      <TextField label="Other amount (Tokens)" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, ''))} keyboardType="number-pad" />
      <Note>100% goes to the beneficiary. Giving never changes anyone's rank.</Note>
    </Page>
  );
}
