/** Your entry score - Rally design (screen 210). Money never raises the weight. */
import { Text, View } from 'react-native';
import { Page, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function EntryScore() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/giveaways/entry-score'); // TODO(api): { band:'Low'|'Medium'|'High', level:0-5, factors:[{icon,title,value}] }
  const d = q.data || {}; const lvl = Math.min(5, Math.max(0, Number(d.level ?? 0)));
  return (
    <Page title="Your entry score" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View accessible accessibilityLabel={`Your entry weight: ${d.band}`} style={{ padding: 18, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, alignItems: 'center', marginTop: 10 }}>
          <Text style={{ color: colors.mute, fontSize: 13 }}>Your entry weight</Text>
          <Text style={{ color: colors.text, fontSize: 32, fontWeight: '900', marginVertical: 8 }}>{d.band || '—'}</Text>
          <View style={{ flexDirection: 'row', gap: 4, alignSelf: 'stretch' }}>{[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < lvl ? colors.gold : colors.panel2 }} />)}</View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 6 }}><Text style={{ color: colors.mute, fontSize: 12 }}>Low</Text><Text style={{ color: colors.mute, fontSize: 12 }}>High</Text></View>
        </View>
        <Cap>How it is worked out</Cap>
        <Group>{(d.factors || []).map((f: any, i: number, a: any[]) => <Row key={i} icon={f.icon || 'person-outline'} title={f.title} value={f.value} last={i === a.length - 1} />)}</Group>
        <View style={{ marginTop: 14 }}><Note>Spending Gifts never raises your chance. Everyone can enter.</Note></View>
      </>)}
    </Page>
  );
}
