/** Add a credit (from Credits, screen 226) */
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { act } from '@/lib/act';

export default function AddCredit() {
  const router = useRouter(); const { momentId } = useLocalSearchParams<{ momentId?: string }>();
  const [who, setWho] = useState(''); const [role, setRole] = useState(''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/credits', 'POST', { handle: who.trim().replace(/^@/, ''), role: role.trim(), momentId }, 'Credit'); setBusy(false); if (r !== undefined) router.back(); } // TODO(api)
  return (
    <Page title="Add credit" footer={<Footer label="Send for confirmation" onPress={go} loading={busy} disabled={!who.trim() || !role.trim()} />}>
      <TextField label="Who" value={who} onChangeText={setWho} autoCapitalize="none" placeholder="@handle" />
      <TextField label="Role" value={role} onChangeText={setRole} maxLength={40} placeholder="Producer · Overflow" />
    </Page>
  );
}
