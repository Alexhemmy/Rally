/** Fan Moments review queue - Rally design (screen 232) */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Page, Pills, Loading, Failed } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function FanMoments() {
  const { colors } = useTheme(); const [tab, setTab] = useState<'review' | 'approved'>('review');
  const q = useApi<any>(`/api/favorites/me/fan-moments?status=${tab}`); // TODO(api): { items:[{id,title,by}] }
  const list: any[] = q.data?.items || [];
  async function decide(id: string, a: 'approve' | 'decline') { const r = await act(`/api/favorites/me/fan-moments/${id}/${a}`, 'POST', undefined, 'Fan Moments'); if (r !== undefined) q.reload(); }
  return (
    <Page title="Fan Moments" onRefresh={q.reload} refreshing={q.loading}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'review', label: tab === 'review' && list.length ? `To review ${list.length}` : 'To review' }, { value: 'approved', label: 'Approved' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : list.map((m) => { const [a, b] = artFor(m.id); return (
        <View key={m.id} style={{ padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><LinearGradient colors={[a, b]} style={{ width: 56, height: 64, borderRadius: 14 }} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{m.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>by {m.by}</Text></View></View>
          {tab === 'review' && <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Pressable onPress={() => decide(m.id, 'approve')} accessibilityRole="button" accessibilityLabel={`Approve ${m.title}`} style={{ flex: 1, height: 46, borderRadius: 16, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontWeight: '800' }}>Approve</Text></Pressable>
            <Pressable onPress={() => decide(m.id, 'decline')} accessibilityRole="button" accessibilityLabel={`Decline ${m.title}`} style={{ flex: 1, height: 46, borderRadius: 16, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.text, fontWeight: '800' }}>Decline</Text></Pressable>
          </View>}
        </View>); })}
    </Page>
  );
}
