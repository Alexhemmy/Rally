/** Account notice: warning with next step - Rally design (screen 240). ?id= */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function AccountNotice() {
  const router = useRouter(); const { id } = useLocalSearchParams<{ id?: string }>();
  const q = useApi<any>(id ? `/api/account/notices/${id}` : '/api/account/notices/latest'); // TODO(api): { notice:{summary,what,penalty,nextStep,appealable} }
  const n = q.data?.notice || q.data || {};
  return (
    <Page title="Account notice" footer={<Footer label="I understand" onPress={() => router.back()} link={n.appealable === false ? undefined : 'Appeal'} onLink={() => router.push({ pathname: '/appeals', params: { noticeId: n.id || id } } as any)} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="warning-outline" tone="coral" title={`Your account has a ${String(n.penalty || 'warning').toLowerCase()}`} body={n.summary || 'Something broke the community rules.'} />
        <KV rows={[['What', n.what], ['Penalty', n.penalty], ['Next step', n.nextStep]]} />
        <Note>Penalties go up in steps: warning, mute, banter ban, gifting ban, suspension.</Note>
      </>)}
    </Page>
  );
}
