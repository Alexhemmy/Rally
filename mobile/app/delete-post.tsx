/** Delete this post - Rally design (screen 244). ?id=&kind=moment|post */
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Dialog, GhostButton } from '@/components/Dialog';
import { GradientButton } from '@/components/ui';
import { act } from '@/lib/act';

export default function DeletePost() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>(); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/moments/${id}`, 'DELETE', undefined, 'Delete'); setBusy(false); if (r !== undefined) router.dismiss?.(); }
  return (
    <Dialog icon="trash-outline" title="Delete this post?" body="This cannot be undone. Gifts already sent stay with you." onDismiss={() => router.back()}>
      <GradientButton label="Delete" onPress={go} loading={busy} variant="danger" fullWidth /><GhostButton label="Cancel" onPress={() => router.back()} />
    </Dialog>
  );
}
