/** Result - Rally design (screen 143) */
import { Share, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function RivalryResult() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/rivalries/faceoffs/${id}`); // TODO(api)
  const r = q.data?.faceOff || q.data || {};
  const a = r.a || {}, b = r.b || {}; const total = (a.votes || 0) + (b.votes || 0) || 1; const pa = Math.round(((a.votes || 0) / total) * 100);
  const Side = ({ s, win }: { s: any; win: boolean }) => <View style={{ alignItems: 'center' }}><View style={win ? { borderWidth: 3, borderColor: colors.gold, borderRadius: 40, padding: 2 } : undefined}><Avatar name={s.displayName || '?'} size={64} /></View>{win && <Text style={{ color: colors.gold, fontSize: 10.5, fontWeight: '900', letterSpacing: 0.6, marginTop: 4 }}>WINNER</Text>}<Text style={{ color: colors.text, fontSize: 14, fontWeight: '700', marginTop: win ? 0 : 6 }}>{(s.displayName || '').split(' ')[0]}</Text></View>;
  return (
    <Page title="Result" footer={<Footer label="Share result" onPress={() => Share.share({ message: `${a.displayName} ${pa}% vs ${b.displayName} ${100 - pa}% on Rally: ${r.topic}` })} link="Rematch" onLink={() => router.push('/rivalries/new' as any)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', marginTop: 18 }}><Side s={a} win={pa >= 50} /><Text style={{ color: colors.gold, fontSize: 22, fontWeight: '900' }}>VS</Text><Side s={b} win={pa < 50} /></View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }}><Text style={{ color: colors.text, fontSize: 34, fontWeight: '900' }}>{pa}%</Text><Text style={{ color: colors.text, fontSize: 34, fontWeight: '900' }}>{100 - pa}%</Text></View>
          <View accessibilityLabel={`${a.displayName} ${pa} percent, ${b.displayName} ${100 - pa} percent`} style={{ height: 10, borderRadius: 5, backgroundColor: colors.violet, overflow: 'hidden', marginTop: 6 }}><View style={{ width: `${pa}%`, height: 10, backgroundColor: colors.gold }} /></View>
          <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 6 }}>{total.toLocaleString()} votes{r.endedAt ? ` · Ended ${r.endedAt}` : ''}</Text>
          <View style={{ marginTop: 16 }}><Group><Row title={`${(a.displayName || 'A').split(' ')[0]}'s fandom`} value={`${(a.votes || 0).toLocaleString()} votes`} /><Row title={`${(b.displayName || 'B').split(' ')[0]}'s fandom`} value={`${(b.votes || 0).toLocaleString()} votes`} /><Row title="Your vote" value={r.myVote || '—'} last /></Group></View>
          <View style={{ marginTop: 14 }}><Note icon="trophy-outline">Both Favorites earn a Rivalry badge. Votes were free and one per fan.</Note></View>
        </>
      )}
    </Page>
  );
}
