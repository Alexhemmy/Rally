/** Strike history - Rally design (screen 241) */
import { Text, View } from 'react-native';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Strikes() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/account/strikes'); // TODO(api): { items:[{id,title,meta,active}] }
  const items: any[] = q.data?.items || [];
  return (
    <Page title="Strike history" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<View style={{ marginTop: 14 }}>
        {items.length === 0 && <Text style={{ color: colors.mute, fontSize: 15 }}>No strikes. Keep it up.</Text>}
        {items.map((s, i) => (
          <View key={s.id || i} style={{ flexDirection: 'row', gap: 12, minHeight: 54 }}>
            <View style={{ alignItems: 'center', width: 12 }}><View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: s.active ? colors.coral : colors.teal, marginTop: 5 }} />{i < items.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: colors.line }} />}</View>
            <View style={{ flex: 1, paddingBottom: 12 }}><Text style={{ color: s.active ? colors.teal : colors.text, fontSize: 15.5, fontWeight: '800' }}>{s.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{s.meta}</Text></View>
          </View>))}
        <Note icon="time-outline" tone="teal">Strikes fade after 6 months without new ones.</Note>
      </View>)}
    </Page>
  );
}
