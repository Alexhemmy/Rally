/** 72-hour recovery: Tokens on their way back - Rally design (screen 187). ?id= */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function Recovered() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id?: string }>();
  const q = useApi<any>(id ? `/api/fan-gifts/${id}` : null); // TODO(api)
  const g = q.data?.gift || q.data || {};
  return (
    <Page title="Recover Tokens" footer={<Footer label="Done" onPress={() => router.replace('/buy-tokens' as any)} />}>
      {q.loading && !q.data && id ? <Loading /> : (<>
        <Hero icon="time-outline" tone="gold" title="Tokens on their way back" body={`Your Gift to ${g.toName || 'your fan'} was not accepted in 72 hours.`} />
        <KV rows={[['Gift', g.giftName], ['Returned', g.tokens != null ? `${g.tokens} Tokens` : undefined], ['Back in your Wallet', 'Now']]} />
      </>)}
    </Page>
  );
}
