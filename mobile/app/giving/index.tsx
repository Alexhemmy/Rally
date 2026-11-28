/** Give: verified causes and campaigns - Rally design (screen 199) */
import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Pills, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { useApi, ngn } from '@/lib/useApi';
import { useTheme } from '@/components/ThemeProvider';

export default function Give() {
  const { colors } = useTheme(); const router = useRouter();
  const [tab, setTab] = useState<'causes' | 'campaigns'>('causes');
  const q = useApi<any>(tab === 'causes' ? '/api/giving/beneficiaries' : '/api/giving/campaigns'); // TODO(api)
  const list: any[] = q.data?.items || q.data?.beneficiaries || q.data?.campaigns || [];
  return (
    <Page title="Give" onRefresh={q.reload} refreshing={q.loading} right={<Text onPress={() => router.push((tab === 'causes' ? '/giving/nominate' : '/giving/new-campaign') as any)} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '800', fontSize: 15 }}>{tab === 'causes' ? 'Nominate' : 'Start'}</Text>}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'causes', label: 'Causes' }, { value: 'campaigns', label: 'Campaigns' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <Group>{list.map((c, i) => <Row key={c.id || i} title={c.name || c.title} body={tab === 'causes' ? [c.category, c.checkedText].filter(Boolean).join(' · ') : [c.raisedNgn != null && `${ngn(c.raisedNgn)} of ${ngn(c.goalNgn)}`, c.endsText].filter(Boolean).join(' · ')} onPress={tab === 'campaigns' ? () => router.push({ pathname: '/giving/campaign/[id]', params: { id: c.id } } as any) : undefined} last={i === list.length - 1} right={tab === 'causes' ? <Badge label="Verified" /> : <Initials name={c.name || c.title || ''} size={36} />} />)}</Group>
        {tab === 'causes' && <Note>Every beneficiary is checked by Rally against official records before it appears.</Note>}
      </>)}
    </Page>
  );
}
