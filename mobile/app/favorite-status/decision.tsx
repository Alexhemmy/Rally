/** Decision: declined with reasons (181) or approved on probation (182). ?outcome=declined|approved|conditional */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading } from '@/components/studio/Kit';
import { Hero, Bullets, KV } from '@/components/studio/Kit2';
import { useApi } from '@/lib/useApi';

export default function Decision() {
  const router = useRouter(); const { outcome } = useLocalSearchParams<{ outcome?: string }>();
  const q = useApi<any>('/api/favorite-requests/mine'); // TODO(api): { reasons:[], reapplyOn, probationDays, probationRules:[] }
  const d = q.data?.request || q.data || {};
  const declined = (outcome || d.status) === 'declined';
  if (q.loading && !q.data) return <Page title="Decision"><Loading /></Page>;
  return declined ? (
    <Page title="Decision" footer={<Footer label="Edit my profile" onPress={() => router.replace('/edit-profile' as any)} link="Appeal the decision" onLink={() => router.push('/appeals' as any)} />}>
      <Hero icon="warning-outline" tone="coral" title="Not this time" body="Here is why, and what to do next." />
      <Bullets title="What reviewers saw" items={d.reasons?.length ? d.reasons : ['No reasons were returned.']} />
      <KV rows={[['You can reapply', d.reapplyOn]]} />
    </Page>
  ) : (
    <Page title="Decision" footer={<Footer label="Go to my page" onPress={() => router.replace('/dashboard' as any)} />}>
      <Hero icon="checkmark" tone="teal" title="You are a Favorite, on probation" body={`Your page is live. For ${d.probationDays ?? 30} days we watch for rule breaks and scams.`} />
      <Bullets title="During probation" items={d.probationRules?.length ? d.probationRules : ['Gifts are held 7 days before you can cash out', 'Review check-in on day 30']} />
    </Page>
  );
}
