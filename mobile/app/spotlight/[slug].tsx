/** Spotlight - Rally design (screen 158): editor-chosen Favorites. Gifts do not affect this list. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar, EmptyState } from '@/components/ui';
import { VerifiedBadge } from '@/components/feed/PostCard';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Spotlight() {
  const { colors } = useTheme();
  const router = useRouter();
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const [when, setWhen] = useState('month');
  const q = useApi<{ items: any[] }>(`/api/discover/spotlight/${slug}?window=${when}`); // TODO(api)
  const [on, setOn] = useState<Record<string, boolean>>({});
  const toggle = (h: string) => { const v = !on[h]; setOn((o) => ({ ...o, [h]: v })); api(`/api/favorites/${h}/follow`, { method: v ? 'POST' : 'DELETE' }).catch(() => setOn((o) => ({ ...o, [h]: !v }))); };
  return (
    <Page title={`Spotlight: ${name || slug}`} onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Pills value={when} onChange={setWhen} options={[{ value: 'month', label: 'This month' }, { value: 'new', label: 'New voices' }, { value: 'near', label: 'Near you' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !(q.data?.items || []).length ? <EmptyState icon="sparkles-outline" title="No one yet" body="Editors add Favorites here every month." /> : q.data!.items.map((f) => (
        <Pressable key={f.handle} onPress={() => router.push('/favorite/' + f.handle as any)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Avatar name={f.displayName} uri={f.avatarUrl || undefined} size={44} />
          <View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Text numberOfLines={1} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700', flexShrink: 1 }}>{f.displayName}</Text>{f.verified && <VerifiedBadge size={14} />}</View><Text numberOfLines={1} style={{ color: colors.mute, fontSize: 12.5 }}>{f.subtitle}</Text></View>
          <Pressable onPress={() => toggle(f.handle)} accessibilityRole="button" style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center', backgroundColor: on[f.handle] ? colors.panel2 : colors.gold }}><Text style={{ color: on[f.handle] ? colors.mute : colors.onPrimary, fontSize: 13, fontWeight: '800' }}>{on[f.handle] ? 'Following' : 'Follow'}</Text></Pressable>
        </Pressable>))}
      <View style={{ marginTop: 14 }}><Note icon="sparkles-outline" tone="gold">Chosen by the Rally editors this month. Gifts do not affect this list.</Note></View>
    </Page>
  );
}
