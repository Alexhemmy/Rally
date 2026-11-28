/** Browse - Rally design (screen 157): Industry / Category / Specialty tiles. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Loading, Failed } from '@/components/studio/Kit';
import { Segmented } from '@/components/ui';
import { artFor } from '@/lib/art';
import { compact } from '@/lib/moments';
import { useApi } from '@/lib/useApi';

export default function Browse() {
  const router = useRouter();
  const { field } = useLocalSearchParams<{ field?: string }>();
  const [lvl, setLvl] = useState<'industry' | 'category' | 'specialty'>(field ? 'category' : 'industry');
  const q = useApi<{ industries: any[] }>('/api/discover/taxonomy', );
  const all = q.data?.industries || [];
  // A field picked on Discover (for example music) narrows the list to that industry. TODO(api): match on industry slug.
  const picked = field ? all.filter((i: any) => String(i.slug || i.name || '').toLowerCase().includes(String(field).toLowerCase())) : all;
  const inds = picked.length ? picked : all;
  const tiles = lvl === 'industry' ? inds : lvl === 'category' ? inds.flatMap((i) => i.categories || []) : inds.flatMap((i) => i.specialties || []);
  return (
    <Page title="Browse" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Segmented value={lvl} onChange={setLvl} options={[{ value: 'industry', label: 'Industry' }, { value: 'category', label: 'Category' }, { value: 'specialty', label: 'Specialty' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {tiles.map((t) => (
            <Pressable key={t.id || t.slug} onPress={() => router.push({ pathname: '/spotlight/[slug]', params: { slug: t.slug || t.id, name: t.name } } as any)} accessibilityRole="button" accessibilityLabel={t.name} style={{ width: '48.5%', aspectRatio: 0.85 }}>
              <LinearGradient colors={artFor(t.slug || t.id)} style={{ flex: 1, borderRadius: 18, padding: 12, justifyContent: 'space-between' }}>
                <View style={{ alignSelf: 'flex-end', paddingHorizontal: 8, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{t.favoriteCount != null ? compact(t.favoriteCount) : ''}</Text></View>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>{t.name}</Text>
              </LinearGradient>
            </Pressable>))}
        </View>)}
    </Page>
  );
}
