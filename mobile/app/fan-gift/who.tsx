/** Who can gift me - Rally design (screen 188) */
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Page, HeaderLink, Note, Loading } from '@/components/studio/Kit';
import { Radios } from '@/components/studio/Kit2';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

type V = 'everyone' | 'following' | 'my_favorites' | 'nobody';
export default function WhoCanGiftMe() {
  const q = useApi<any>('/api/me/gift-privacy'); // TODO(api): { who }
  const [v, setV] = useState<V>('everyone'); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data?.who) setV(q.data.who); }, [q.data]);
  async function save() { setBusy(true); const r = await act('/api/me/gift-privacy', 'PUT', { who: v }, 'Fan Gifts'); setBusy(false); if (r !== undefined) Alert.alert('Saved', 'Your Fan Gift setting is updated.'); }
  return (
    <Page title="Who can gift me" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      {q.loading && !q.data ? <Loading /> : <Radios value={v} onChange={setV} options={[{ value: 'everyone', label: 'Everyone' }, { value: 'following', label: 'People I follow' }, { value: 'my_favorites', label: 'Supporters of my Favorites' }, { value: 'nobody', label: 'Nobody' }]} />}
      <Note>People you blocked can never send you Gifts. Change this any time.</Note>
    </Page>
  );
}
