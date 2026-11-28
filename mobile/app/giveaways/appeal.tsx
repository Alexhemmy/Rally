/** Exclusion appeal - Rally design (screen 211). ?entryId= */
import { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { Hero, Gap } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function EntryAppeal() {
  const router = useRouter(); const { entryId, reason } = useLocalSearchParams<{ entryId?: string; reason?: string }>();
  const [t, setT] = useState(''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/giveaways/appeals', 'POST', { entryId, message: t.trim() }, 'Appeal'); setBusy(false); if (r !== undefined) Alert.alert('Appeal sent', 'A reviewer answers within 3 business days.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Appeal" footer={<Footer label="Send appeal" onPress={go} loading={busy} disabled={!t.trim()} />}>
      <Hero icon="flag-outline" tone="coral" title="Entry excluded" body={reason || 'We found a problem with this entry.'} />
      <Gap />
      <TextField label="Tell us what happened" value={t} onChangeText={setT} multiline maxLength={500} style={{ height: 110, paddingTop: 12, textAlignVertical: 'top' }} />
      <Note icon="time-outline" tone="teal">A reviewer answers within 3 business days. The draw is not final until appeals finish.</Note>
    </Page>
  );
}
