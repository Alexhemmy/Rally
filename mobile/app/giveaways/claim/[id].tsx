/** Claim your prize - Rally design (screen 208) */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function ClaimPrize() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giveaways/wins/${id}`); // TODO(api): { win:{name,prizeText,host,claimBy,daysLeft,needs} }
  const w = q.data?.win || q.data || {};
  return (
    <Page title="Claim your prize" footer={<Footer label="Verify and claim" onPress={() => router.push('/dashboard/verify' as any)} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="trophy-outline" tone="gold" title="You won" body={`${w.name ? w.name + ', you' : 'You'} won ${w.prizeText || 'a prize'}${w.host ? ` in ${w.host}'s giveaway` : ''}.`} />
        <KV rows={[['Claim by', w.claimBy], ['Needed', w.needs || 'ID check and payout account']]} />
        <Note icon="time-outline" tone="teal">You have {w.daysLeft ?? 14} days to claim. After that the prize goes to the next draw.</Note>
      </>)}
    </Page>
  );
}
