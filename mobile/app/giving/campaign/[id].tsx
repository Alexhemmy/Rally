/** Campaign transparency, plus Report (205) - Rally design (screen 202) */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { KV, Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export default function Campaign() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giving/campaigns/${id}`); // TODO(api): { campaign:{title,by,beneficiary,raisedNgn,goalNgn,givers,feesNgn,sentNgn,updates:[{id,title,body}]} }
  const c = q.data?.campaign || q.data || {};
  return (
    <Page title="Campaign" onRefresh={q.reload} refreshing={q.loading} right={<Text onPress={() => router.push({ pathname: '/report-campaign', params: { id } } as any)} accessibilityRole="button" style={{ color: colors.mute, fontWeight: '700' }}>Report</Text>} footer={<Footer label="Give to this campaign" onPress={() => router.push({ pathname: '/giving/give', params: { id, title: c.title } } as any)} disabled={!c.id && !q.data} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>{c.title}</Text>
          <Text style={{ color: colors.mute, fontSize: 12.5, marginBottom: 8 }}>{[c.by && `by ${c.by}`, c.beneficiary && `for ${c.beneficiary}`].filter(Boolean).join(' ')}</Text>
          <Text style={{ color: colors.text, fontSize: 30, fontWeight: '900' }}>{ngn(c.raisedNgn)} <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '600' }}>of {ngn(c.goalNgn)}</Text></Text>
          <View style={{ marginVertical: 10 }}><Progress pct={c.goalNgn ? (c.raisedNgn / c.goalNgn) * 100 : 0} /></View>
          <Text style={{ color: colors.mute, fontSize: 13, textAlign: 'right' }}>{c.givers ?? 0} givers</Text>
        </View>
        <Cap>Where it goes</Cap>
        <KV rows={[['Raised', ngn(c.raisedNgn)], ['Rally fees', ngn(c.feesNgn ?? 0)], ['Sent to beneficiary', ngn(c.sentNgn ?? c.raisedNgn)]]} />
        <Cap>Updates</Cap>
        <Group>{(c.updates || []).map((u: any, i: number, a: any[]) => <Row key={u.id || i} icon="checkmark-circle-outline" title={u.title} body={u.body} last={i === a.length - 1} />)}</Group>
      </>)}
    </Page>
  );
}
