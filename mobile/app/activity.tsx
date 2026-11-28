/** Activity - Rally design (screen 149): Watched / Liked / Comments. */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { EmptyState, Segmented } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function Activity() {
  const { colors } = useTheme();
  const router = useRouter();
  const [tab, setTab] = useState<'watched' | 'liked' | 'comments'>('watched');
  const q = useApi<{ items: any[] }>(`/api/users/me/activity?type=${tab}`); // TODO(api)
  const items = q.data?.items || [];
  function clear() { Alert.alert('Clear watch history?', 'This also resets what we learn about your taste.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: async () => { try { await api('/api/users/me/activity/watched', { method: 'DELETE' }); q.reload(); } catch (e: any) { Alert.alert('Could not clear', e.message || ''); } } }]); }
  return (
    <Page title="Activity" onRefresh={q.reload} refreshing={q.loading} footer={tab === 'watched' ? <Footer label="Clear watch history" onPress={clear} disabled={!items.length} /> : undefined}>
      <View style={{ marginVertical: 12 }}><Segmented value={tab} onChange={setTab} options={[{ value: 'watched', label: 'Watched' }, { value: 'liked', label: 'Liked' }, { value: 'comments', label: 'Comments' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="time-outline" title="Nothing here yet" body="What you watch, like and comment on shows here." /> : items.map((i) => (
        <Pressable key={i.id} onPress={() => router.push('/moments/' + (i.momentId || i.id) as any)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72 }}>
          <LinearGradient colors={artFor(i.id)} style={{ width: 56, height: 56, borderRadius: 12 }} />
          <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{i.title || i.text}</Text><Text numberOfLines={1} style={{ color: colors.mute, fontSize: 12.5 }}>{[i.author, i.when].filter(Boolean).join(' · ')}</Text></View>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.dim} />
        </Pressable>))}
      <View style={{ marginTop: 14 }}><Note icon="eye-outline" tone="mute">Only you can see this. It helps tune your feed, and you can clear it any time.</Note></View>
    </Page>
  );
}
