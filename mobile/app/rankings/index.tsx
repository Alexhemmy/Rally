/** Rankings - Rally design (screens 217, 218, 220). Money never moves a rank: lists use fan love, active fans and community only. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

type Scope = 'here' | 'from'; type Period = 'top' | 'rising' | 'new';
const COHORTS: [string, string][] = [['', 'All sizes'], ['s', 'Under 1K'], ['m', '1K to 10K'], ['l', '10K to 100K'], ['xl', 'Over 100K']];
export default function Rankings() {
  const { colors } = useTheme(); const router = useRouter();
  const [scope, setScope] = useState<Scope>('here'); const [period, setPeriod] = useState<Period>('top'); const [cohort, setCohort] = useState('');
  const q = useApi<any>(`/api/rankings?scope=${scope}&period=${period}${cohort ? `&cohort=${cohort}` : ''}`); // existing endpoint; TODO(api): filters and { items:[{handle,name,category,change}] }
  const list: any[] = q.data?.items || q.data?.rankings || [];
  return (
    <Page title="Rankings" onRefresh={q.reload} refreshing={q.loading} right={<Text onPress={() => router.push('/rank/mine' as any)} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '800', fontSize: 15 }}>My rank</Text>}>
      <Pills value={scope} onChange={setScope} options={[{ value: 'here', label: 'Most loved here' }, { value: 'from', label: 'From here' }]} />
      <View style={{ height: 10 }} />
      <Pills value={period} onChange={setPeriod} options={[{ value: 'top', label: 'Top' }, { value: 'rising', label: 'Rising' }, { value: 'new', label: 'Newcomers' }]} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 12 }} accessibilityRole="radiogroup">
        {COHORTS.map(([v, l]) => { const on = cohort === v; return <Pressable key={v} onPress={() => setCohort(v)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ paddingHorizontal: 14, height: 40, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? colors.gold + '22' : colors.panel2, borderWidth: on ? 1.5 : 0, borderColor: colors.gold }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 13.5 }}>{l}</Text></Pressable>; })}
      </View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : list.map((r, i) => {
        const ch = Number(r.change ?? 0);
        return (
          <Pressable key={r.handle || i} onPress={() => router.push({ pathname: '/favorite/[handle]', params: { handle: r.handle } } as any)} accessibilityRole="button" accessibilityLabel={`${i + 1}, ${r.name || r.handle}, ${r.category || ''}, ${ch > 0 ? 'up' : ch < 0 ? 'down' : 'no change'} ${Math.abs(ch)}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Text style={{ width: 22, color: i < 3 ? colors.gold : colors.mute, fontSize: 17, fontWeight: '900' }}>{i + 1}</Text>
            <Initials name={r.name || r.handle} size={42} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{r.name || r.handle}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{r.category}</Text></View>
            {ch !== 0 && <Text style={{ color: ch > 0 ? colors.teal : colors.coral, fontSize: 13.5, fontWeight: '800' }}>{ch > 0 ? '+' : '−'}{Math.abs(ch)}</Text>}
          </Pressable>);
      })}
      <Note icon="shield-checkmark-outline" tone="teal">Ranks use love from many fans, not how much money was spent. Favorites are ranked within a size group, so small creators are not buried under big names.</Note>
    </Page>
  );
}
