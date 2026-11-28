/** Your level - Rally design (screen 148). Spending Tokens earns no points. */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { ProgressBar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const ICON: Record<string, any> = { watch: 'play-circle-outline', threads: 'chatbox-outline', daily: 'calendar-outline', fair: 'people-outline' };
export default function Levels() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/users/me/level'); // TODO(api)
  const d = q.data || {};
  return (
    <Page title="Your level" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <View style={{ width: 84, height: 84, borderRadius: 26, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="trophy" size={40} color={colors.onPrimary} /></View>
            <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 12 }}>{d.level || 'Supporter'}</Text>
            <Text style={{ color: colors.mute, fontSize: 14, marginTop: 2 }}>{d.points != null && d.nextAt ? `${d.points.toLocaleString()} of ${d.nextAt.toLocaleString()} points to ${d.next || 'the next level'}` : ''}</Text>
          </View>
          <View style={{ marginTop: 16 }}><ProgressBar value={d.nextAt ? Math.min(1, (d.points || 0) / d.nextAt) : 0} /></View>
          <Cap>How you earn points</Cap>
          <Group>{(d.sources || []).map((s: any, i: number, a: any[]) => <Row key={s.id} icon={ICON[s.id] || 'star-outline'} title={s.title} body={s.body} last={i === a.length - 1} right={<Text style={{ color: colors.teal, fontWeight: '800', fontSize: 15 }}>+{s.points}</Text>} />)}</Group>
          <View style={{ marginTop: 14 }}><Note>Spending Tokens earns no points and never raises your level.</Note></View>
        </>
      )}
    </Page>
  );
}
