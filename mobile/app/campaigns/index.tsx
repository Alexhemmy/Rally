/** Campaigns - Rally design (screen 19 list). Funds go only to verified beneficiaries. */
import { Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Page, HeaderLink, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export default function CampaignsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  // TODO(api): same list the Give tab uses: { campaigns:[{ id, title, beneficiary, raisedNgn, goalNgn, endsText }] }
  const q = useApi<any>('/api/giving/campaigns');
  const list: any[] = q.data?.campaigns || q.data?.items || [];
  return (
    <Page title="Campaigns" onRefresh={q.reload} refreshing={q.loading} right={<HeaderLink label="Start" onPress={() => router.push('/giving/new-campaign' as any)} />}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Funds go only to verified beneficiaries.</Text>
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : list.length === 0 ? (
        <EmptyState icon="heart-outline" title="No campaigns yet" body="Check back later for new fundraising drives." />
      ) : (
        <Group>
          {list.map((c, i) => (
            <Row key={c.id || i} title={c.title || c.name}
              body={[c.beneficiary, c.raisedNgn != null && c.goalNgn != null && `${ngn(c.raisedNgn)} of ${ngn(c.goalNgn)}`, c.endsText].filter(Boolean).join(' · ')}
              right={<Initials name={c.title || c.name || ''} size={36} />}
              onPress={() => router.push({ pathname: '/campaigns/[id]', params: { id: c.id } } as any)} last={i === list.length - 1} />
          ))}
        </Group>
      )}
      <View style={{ marginTop: 16 }}><Note>Every beneficiary is checked by Rally against official records before it appears.</Note></View>
    </Page>
  );
}
