/** Inbox - Rally design (screen 238). Filters group the existing /api/notifications by type. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Loading, Failed } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { timeAgo } from '@/lib/moments';
import { useApi } from '@/lib/useApi';

type F = 'all' | 'fan' | 'favorite' | 'system';
const FILTERS: [F, string][] = [['all', 'All'], ['fan', 'Fan'], ['favorite', 'Favorite'], ['system', 'System']];
const GROUP = (t: string): F => (/gift|club|payout|studio|favorite|supporter|giveaway/i.test(t) ? 'favorite' : /system|security|notice|penalty|appeal|account|update/i.test(t) ? 'system' : 'fan');
export default function Inbox() {
  const { colors } = useTheme(); const router = useRouter();
  const [f, setF] = useState<F>('all');
  const q = useApi<any>('/api/notifications'); // existing endpoint
  const all: any[] = q.data?.notifications || [];
  const list = all.filter((n) => f === 'all' || GROUP(String(n.type || '')) === f);
  async function open(n: any) { if (!n.isRead) { api('/api/notifications/' + n.id + '/read', { method: 'POST' }).then(q.reload).catch(() => {}); } if (n.link || n.href) router.push((n.link || n.href) as any); }
  return (
    <Page title="Inbox" hideBack onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12 }} accessibilityRole="tablist">
        {FILTERS.map(([k, l]) => { const on = f === k; return <Pressable key={k} onPress={() => setF(k)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ paddingHorizontal: 16, height: 40, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? colors.gold + '22' : colors.panel2, borderWidth: on ? 1.5 : 0, borderColor: colors.gold }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{l}</Text></Pressable>; })}
      </View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : list.length === 0 ? <Text style={{ color: colors.mute, textAlign: 'center', marginTop: 30, fontSize: 15 }}>You are all caught up.</Text> : list.map((n) => (
        <Pressable key={n.id} onPress={() => open(n)} accessibilityRole="button" accessibilityLabel={`${n.title}. ${timeAgo(n.createdAt)}${n.isRead ? '' : '. Unread'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="notifications-outline" size={20} color={colors.gold} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: n.isRead ? '600' : '800' }}>{n.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{timeAgo(n.createdAt)}</Text></View>
          {!n.isRead && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}
        </Pressable>))}
    </Page>
  );
}
