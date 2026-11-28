/** Supporters - Rally design (screen 96) */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar, EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type Sup = { id: string; name: string; subtitle?: string; level?: string; thanked?: boolean; anonymous?: boolean };
const LEVEL_TONE: Record<string, string> = { DIAMOND: 'violet', GOLD: 'gold', BRONZE: 'coral' };

export default function Supporters() {
  const { colors } = useTheme();
  const [f, setF] = useState<'top' | 'new' | 'club' | 'pending'>('top');
  const [q, setQ] = useState('');
  const res = useApi<{ items: Sup[] }>(`/api/favorites/me/supporters?filter=${f}&q=${encodeURIComponent(q)}`); // TODO(api)
  const [thanked, setThanked] = useState<Record<string, boolean>>({});
  const items = res.data?.items || [];

  async function thank(id: string) {
    setThanked((t) => ({ ...t, [id]: true }));
    api(`/api/favorites/me/supporters/${id}/thank`, { method: 'POST' }).catch(() => setThanked((t) => ({ ...t, [id]: false }))); // TODO(api)
  }

  return (
    <Page title="Supporters" onRefresh={res.reload} refreshing={res.loading}>
      <View style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 8 }}>
        <Ionicons name="search" size={18} color={colors.mute} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search supporters" placeholderTextColor={colors.dim} accessibilityLabel="Search supporters" style={{ flex: 1, color: colors.text, fontSize: 16 }} />
      </View>
      <View style={{ marginVertical: 12 }}><Pills value={f} onChange={setF} options={[{ value: 'top', label: 'Top' }, { value: 'new', label: 'New' }, { value: 'club', label: 'Fan Club' }, { value: 'pending', label: 'Not thanked' }]} /></View>
      {res.loading && !res.data ? <Loading /> : res.error ? <Failed message={res.error} onRetry={res.reload} /> : !items.length ? <EmptyState icon="people-outline" title="No supporters yet" body="Fans who send Gifts or join your Fan Club will appear here." /> : items.map((s) => {
        const done = thanked[s.id] ?? s.thanked;
        const tone = (colors as any)[LEVEL_TONE[s.level || ''] || 'mute'];
        return (
          <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}>
            <Avatar name={s.anonymous ? '?' : s.name} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{s.anonymous ? 'Anonymous Fan' : s.name}</Text>
              {!!s.subtitle && <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 1 }}>{s.subtitle}</Text>}
            </View>
            {s.level && !(!done && f !== 'top') && <View style={{ paddingHorizontal: 9, height: 24, borderRadius: 12, borderWidth: 1, borderColor: tone, justifyContent: 'center', marginRight: done ? 0 : 6 }}><Text style={{ color: tone, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5 }}>{s.level}</Text></View>}
            {!done && <Pressable onPress={() => thank(s.id)} accessibilityRole="button" accessibilityLabel={`Thank ${s.name}`} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: colors.gold, justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '800' }}>Thank</Text></Pressable>}
          </View>
        );
      })}
      <View style={{ marginTop: 14 }}><Note icon="eye-outline" tone="mute">You see names and levels. Anonymous fans stay anonymous to you.</Note></View>
    </Page>
  );
}
