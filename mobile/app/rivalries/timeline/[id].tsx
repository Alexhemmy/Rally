/** Sourced timeline - Rally design (screen 212). Every item is labelled Fact, Opinion or Rumour and needs a source. */
import { Linking, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const TONE: Record<string, any> = { fact: 'teal', opinion: 'gold', rumour: 'coral' };
export default function RivalryTimeline() {
  const { colors } = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/rivalries/${id}/timeline`); // TODO(api): { items:[{id,title,kind,meta,sourceUrl}] }
  const items: any[] = q.data?.items || [];
  return (
    <Page title="Rivalry timeline" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<View style={{ marginTop: 12 }}>
        {items.map((it, i) => { const k = String(it.kind || 'fact').toLowerCase(); const c = colors[TONE[k] as 'teal'] || colors.teal; return (
          <View key={it.id || i} style={{ flexDirection: 'row', gap: 12, minHeight: 66 }}>
            <View style={{ alignItems: 'center', width: 12 }}><View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c, marginTop: 5 }} />{i < items.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: colors.line }} />}</View>
            <View style={{ flex: 1, paddingBottom: 14, alignItems: 'flex-start' }}>
              <Text style={{ color: k === 'rumour' ? colors.teal : colors.text, fontSize: 15.5, fontWeight: '800' }}>{it.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}><Badge label={k} tone={TONE[k] || 'teal'} /><Text style={{ color: colors.mute, fontSize: 12.5 }}>{it.meta}{it.kind === 'rumour' ? '' : ' · '}</Text>{!!it.sourceUrl && k !== 'rumour' && <Text accessibilityRole="link" onPress={() => Linking.openURL(it.sourceUrl)} style={{ color: colors.gold, fontSize: 12.5, textDecorationLine: 'underline' }}>Source</Text>}</View>
            </View>
          </View>); })}
        <Note icon="flag-outline" tone="mute">Every item needs a source. Rumours are labelled and can be reported.</Note>
      </View>)}
    </Page>
  );
}
