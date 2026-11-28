/** Report a campaign - Rally design (screen 205, built early because the Campaign screen links to it). ?id= */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { Radios } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function ReportCampaign() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const [why, setWhy] = useState('scam'); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/giving/campaigns/${id}/report`, 'POST', { reason: why, note: note.trim() }, 'Report'); setBusy(false); if (r !== undefined) Alert.alert('Report sent', 'We review every report. Giving may pause while we check.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Report a campaign" footer={<Footer label="Send report" onPress={go} loading={busy} />}>
      <Radios value={why} onChange={setWhy} options={[{ value: 'scam', label: 'Looks like a scam' }, { value: 'misuse', label: 'Money is not reaching the cause' }, { value: 'fake', label: 'False or misleading claims' }, { value: 'other', label: 'Something else' }]} />
      <TextField label="Details (optional)" value={note} onChangeText={setNote} multiline maxLength={300} style={{ height: 100, paddingTop: 12, textAlignVertical: 'top' }} />
      <Note>Reports are private. We never tell the campaign who reported it.</Note>
    </Page>
  );
}
