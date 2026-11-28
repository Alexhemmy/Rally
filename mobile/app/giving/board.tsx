/** Giving board - Rally design (screen 204). Ranked by number of causes backed, never by amount. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function GivingBoard() {
  const { colors } = useTheme();
  const [p, setP] = useState<'month' | 'all'>('month');
  const q = useApi<any>(`/api/giving/board?period=${p}`); // TODO(api): { items:[{id,name,causes}] }
  const list: any[] = q.data?.items || [];
  return (
    <Page title="Giving board" onRefresh={q.reload} refreshing={q.loading}>
      <Pills value={p} onChange={setP} options={[{ value: 'month', label: 'This month' }, { value: 'all', label: 'All time' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : list.map((r, i) => (
        <View key={r.id || i} accessible accessibilityLabel={`${i + 1}, ${r.name}, ${r.causes} causes`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Text style={{ width: 22, color: i < 3 ? colors.gold : colors.mute, fontSize: 17, fontWeight: '900' }}>{i + 1}</Text>
          <Initials name={r.name} size={42} />
          <View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{r.name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{r.causes} causes</Text></View>
        </View>))}
      <Note icon="heart" tone="teal">Ranked by number of causes you backed, not by amount. Fans can hide their name.</Note>
    </Page>
  );
}
