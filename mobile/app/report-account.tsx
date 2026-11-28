/** Report an impersonating account - Rally design (screen 243). ?handle= */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { Radios } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function ReportAccount() {
  const router = useRouter(); const p = useLocalSearchParams<{ handle?: string }>();
  const [why, setWhy] = useState('me'); const [acct, setAcct] = useState(p.handle ? '@' + p.handle.replace(/^@/, '') : ''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/reports/account', 'POST', { type: 'impersonation', target: why, account: acct.trim().replace(/^@/, '') }, 'Report'); setBusy(false); if (r !== undefined) Alert.alert('Report sent', 'Thank you. We may ask for ID.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Report an account" footer={<Footer label="Send report" onPress={go} loading={busy} disabled={!acct.trim()} />}>
      <Radios value={why} onChange={setWhy} options={[{ value: 'me', label: 'Pretending to be me' }, { value: 'someone', label: 'Pretending to be someone I know' }, { value: 'brand', label: 'Pretending to be a brand' }]} />
      <TextField label="Account" value={acct} onChangeText={setAcct} autoCapitalize="none" placeholder="@handle" />
      <Note>We may ask for ID. Reports are private. The other account is not told who reported.</Note>
    </Page>
  );
}
