/** Rivalry request (opt-in notice to the Favorite) - Rally design (screen 213) */
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function RivalryRequest() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/rivalries/faceoffs/${id}`); // existing shape from Challenge; TODO(api) heat, hours, corrections
  const c = q.data?.faceOff || q.data || {};
  async function decide(a: 'accept' | 'decline') { const r = await act(`/api/rivalries/faceoffs/${id}/${a}`, 'POST', undefined, 'Rivalry'); if (r !== undefined) router.replace((a === 'accept' ? '/rivalries' : '/(tabs)/you') as any); }
  return (
    <Page title="Rivalry request" footer={<Footer label="Accept" onPress={() => decide('accept')} link="Decline" onLink={() => decide('decline')} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="flame" tone="gold" title={`${c.fromName || c.challenger?.displayName || 'Someone'} wants a Face-Off`} body="Rivalry is friendly banter. You choose if you play." />
        <KV rows={[['Heat', c.heatText || (c.heat ? `Level ${c.heat}` : undefined)], ['Length', c.hours ? (c.hours % 24 === 0 ? `${c.hours / 24} days` : `${c.hours} hours`) : undefined], ['Corrections', '48 hours']]} />
        <Note icon="time-outline" tone="teal">If anything said about you is wrong you have 48 hours to correct it.</Note>
      </>)}
    </Page>
  );
}
