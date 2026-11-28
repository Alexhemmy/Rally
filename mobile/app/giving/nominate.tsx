/** Nominate a beneficiary - Rally design (screens 199-200) */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function Nominate() {
  const router = useRouter(); const [f, setF] = useState({ name: '', reg: '', site: '', why: '' }); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (t: string) => setF({ ...f, [k]: t });
  async function go() { setBusy(true); const r = await act('/api/giving/nominations', 'POST', { organisation: f.name.trim(), registrationNumber: f.reg.trim(), website: f.site.trim(), reason: f.why.trim() }, 'Nomination'); setBusy(false); if (r !== undefined) Alert.alert('Submitted', 'We check registration and bank details before it goes live.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Nominate a cause" footer={<Footer label="Submit nomination" onPress={go} loading={busy} disabled={!f.name.trim() || !f.reg.trim() || !f.why.trim()} />}>
      <TextField label="Organisation name" value={f.name} onChangeText={set('name')} />
      <TextField label="Registration number" value={f.reg} onChangeText={set('reg')} autoCapitalize="characters" />
      <TextField label="Website" value={f.site} onChangeText={set('site')} autoCapitalize="none" keyboardType="url" />
      <TextField label="Why this cause" value={f.why} onChangeText={set('why')} multiline maxLength={200} style={{ height: 90, paddingTop: 12, textAlignVertical: 'top' }} />
      <Note>We verify registration and bank details before anything goes live. You cannot direct money to a cause that is not verified.</Note>
    </Page>
  );
}
