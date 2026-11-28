/** Favorite studio with probation banner - Rally design (screen 183). Rendered as a pushed screen; the dashboard home shows the same banner. */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Tile, Cap, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Probation() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/favorites/me/probation'); // TODO(api): { daysLeft, totalDays, held, cleared, today:[{id,title,clears,points}] }
  const d = q.data || {}; const n = (x: any) => (x == null ? '—' : Number(x).toLocaleString());
  const pct = d.totalDays ? ((d.totalDays - (d.daysLeft ?? 0)) / d.totalDays) * 100 : 0;
  return (
    <Page title="Favorite studio" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ padding: 16, borderRadius: 20, borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.gold + '14', marginTop: 10 }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Ionicons name="time-outline" size={22} color={colors.gold} /><Text style={{ color: colors.text, fontSize: 16.5, fontWeight: '800' }}>Probation: {d.daysLeft ?? '—'} days left</Text></View>
          <Text style={{ color: colors.mute, fontSize: 13, marginTop: 4, marginBottom: 12 }}>Gifts clear after 7 days. Keep following the rules.</Text>
          <Progress pct={pct} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}><Tile label="Held" value={n(d.held)} /><Tile label="Cleared" value={n(d.cleared)} /></View>
        <Cap>Today</Cap>
        <Group>{(d.today || []).map((t: any, i: number, a: any[]) => <Row key={t.id || i} icon="gift-outline" title={t.title} body={t.clears} last={i === a.length - 1} right={<Text style={{ color: colors.text, fontWeight: '800' }}>{n(t.points)} GP</Text>} />)}</Group>
      </>)}
    </Page>
  );
}
