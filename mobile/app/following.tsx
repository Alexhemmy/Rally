/** Following - Rally design (screen 111) */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Pills, Loading, Failed } from '@/components/studio/Kit';
import { Avatar, EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Following() {
  const { colors } = useTheme();
  const router = useRouter();
  const [q, setQ] = useState(''); const [f, setF] = useState('all');
  const res = useApi<{ items: any[]; total?: number; live?: number; categories?: string[] }>('/api/users/me/following'); // TODO(api)
  const [off, setOff] = useState<Record<string, boolean>>({});
  const items = (res.data?.items || []).filter((i) => (!q || (i.displayName || '').toLowerCase().includes(q.toLowerCase())) && (f === 'all' || (f === 'live' ? i.live : i.category === f)));

  function toggle(h: string) {
    const unfollow = !off[h]; setOff((o) => ({ ...o, [h]: unfollow }));
    api(`/api/favorites/${h}/follow`, { method: unfollow ? 'DELETE' : 'POST' }).catch(() => setOff((o) => ({ ...o, [h]: !unfollow }))); // TODO(api)
  }

  return (
    <Page title="Following" onRefresh={res.reload} refreshing={res.loading}>
      <View style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 8 }}>
        <Ionicons name="search" size={18} color={colors.mute} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search Favorites you follow" placeholderTextColor={colors.dim} accessibilityLabel="Search following" style={{ flex: 1, color: colors.text, fontSize: 16 }} />
      </View>
      <View style={{ marginVertical: 12 }}>
        <Pills value={f} onChange={setF} options={[{ value: 'all', label: `All${res.data?.total ? ' ' + res.data.total : ''}` }, ...(res.data?.live ? [{ value: 'live', label: `Live now ${res.data.live}` }] : []), ...(res.data?.categories || []).map((c) => ({ value: c, label: c }))]} />
      </View>
      {res.loading && !res.data ? <Loading /> : res.error ? <Failed message={res.error} onRetry={res.reload} /> : !items.length ? <EmptyState icon="heart-outline" title="Nobody here yet" body="Follow Favorites to see them here." /> : items.map((i) => {
        const un = off[i.handle];
        return (
          <Pressable key={i.handle} onPress={() => router.push('/favorite/' + i.handle as any)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Avatar name={i.displayName} uri={i.avatarUrl || undefined} size={44} />
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{i.displayName}</Text><Text numberOfLines={1} style={{ color: i.live ? colors.coral : colors.mute, fontSize: 12.5 }}>{i.subtitle}</Text></View>
            <Pressable onPress={() => toggle(i.handle)} accessibilityRole="button" style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center', backgroundColor: un ? colors.gold : colors.panel2 }}><Text style={{ color: un ? colors.onPrimary : colors.mute, fontSize: 13, fontWeight: '700' }}>{un ? 'Follow' : 'Following'}</Text></Pressable>
          </Pressable>);
      })}
      <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'center', marginTop: 14 }}>Tap a Favorite to change their notifications or mute them.</Text>
    </Page>
  );
}
