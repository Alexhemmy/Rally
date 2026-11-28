/** Rank card: "My rank" - Rally design (screen 221) */
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function MyRank() {
  const { colors } = useTheme(); const router = useRouter();
  const q = useApi<any>('/api/rankings/me'); // TODO(api): { rank, label, change, factors:[{name,level,pct}] }  (no money factor allowed)
  const d = q.data || {};
  return (
    <Page title="My rank" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="See full breakdown" onPress={() => router.push('/dashboard/insights' as any)} link="Ranking settings" onLink={() => router.push('/rank/settings' as any)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View accessible accessibilityLabel={`${d.label || 'Rank'}, number ${d.rank}`} style={{ alignItems: 'center', padding: 20, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <Text style={{ color: colors.mute, fontSize: 13 }}>{d.label}</Text>
          <Text style={{ color: colors.text, fontSize: 56, fontWeight: '900', letterSpacing: -2 }}>{d.rank != null ? `#${d.rank}` : '—'}</Text>
          {!!d.change && <Text style={{ color: d.change > 0 ? colors.teal : colors.coral, fontSize: 15, fontWeight: '800' }}>{d.change > 0 ? `Up ${d.change}` : `Down ${Math.abs(d.change)}`} this week</Text>}
        </View>
        <Cap>Why</Cap>
        {(d.factors || []).map((f: any) => <View key={f.name} style={{ marginBottom: 14 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}><Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{f.name}</Text><Text style={{ color: colors.mute, fontWeight: '700' }}>{f.level}</Text></View><Progress pct={f.pct} /></View>)}
        <Note>No money component. Gifts do not move your rank.</Note>
      </>)}
    </Page>
  );
}
