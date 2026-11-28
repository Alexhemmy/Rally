/** Saved - Rally design (screen 150) */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Page, Pills, Loading, Failed } from '@/components/studio/Kit';
import { EmptyState } from '@/components/ui';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function Saved() {
  const router = useRouter();
  const [f, setF] = useState('all');
  const q = useApi<{ items: any[] }>(`/api/users/me/saved?type=${f}`); // TODO(api)
  const items = q.data?.items || [];
  return (
    <Page title="Saved" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Pills value={f} onChange={setF} options={[{ value: 'all', label: 'All' }, { value: 'moments', label: 'Moments' }, { value: 'posts', label: 'Posts' }, { value: 'sounds', label: 'Sounds' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="bookmark-outline" title="Nothing saved" body="Tap the bookmark on a Moment to keep it here." /> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {items.map((i) => <Pressable key={i.id} onPress={() => router.push((i.type === 'sound' ? '/sound/' : '/moments/') + i.id as any)} accessibilityRole="button" accessibilityLabel={i.title} style={{ width: '48.5%', aspectRatio: 0.8 }}><LinearGradient colors={artFor(i.id)} style={{ flex: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>{i.type === 'sound' && <Ionicons name="musical-notes" size={28} color="#fff" />}</LinearGradient></Pressable>)}
        </View>)}
    </Page>
  );
}
