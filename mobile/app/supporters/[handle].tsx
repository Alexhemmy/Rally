/** Supporter wall - mockup 35. Public wall of a Favorite's supporters. Rank and level only: amounts are never shown, and spend never decides rank. ?handle= (Favorite) */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { Switch2 } from '@/components/studio/Kit3';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

type Period = 'weekly' | 'monthly' | 'all';
type Sup = { id: string; rank?: number; name?: string; anonymous?: boolean; level?: string; note?: string };

export default function SupporterWall() {
  const { colors } = useTheme(); const router = useRouter();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const [period, setPeriod] = useState<Period>('monthly');
  // TODO(api): { favorite:{name}, items:[{id,rank,name,anonymous,level,note}], me:{rank,level,anonymous} }. Server must not send amounts; this screen never reads any.
  const q = useApi<any>(`/api/favorites/${handle}/supporter-wall?period=${period}`);
  const d = q.data || {};
  const items: Sup[] = (d.items || []).map((s: any, i: number) => ({ id: s.id ?? String(i), rank: s.rank ?? i + 1, name: s.name, anonymous: s.anonymous, level: s.level, note: s.note }));
  const top = items.slice(0, 3); const rest = items.slice(3);
  const first = String(d.favorite?.name || handle || '').split(' ')[0];
  const tone = (l?: string): 'violet' | 'gold' | 'coral' | 'mute' => { const k = String(l || '').toLowerCase(); return k === 'diamond' ? 'violet' : k === 'gold' ? 'gold' : k === 'bronze' ? 'coral' : 'mute'; };
  const nm = (s: Sup) => (s.anonymous ? 'Anonymous Fan' : s.name || 'Supporter');
  const Face = ({ s, size }: { s: Sup; size: number }) => s.anonymous
    ? <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.mute, fontWeight: '800', fontSize: size * 0.34 }}>?</Text></View>
    : <Initials name={s.name || '?'} size={size} />;
  // podium order 2, 1, 3
  const slots = [{ s: top[1], h: 108, c: '#CFD3E0', n: 2 }, { s: top[0], h: 156, c: colors.gold, n: 1 }, { s: top[2], h: 80, c: '#D98E63', n: 3 }];

  return (
    <Page title={first ? `${first}'s supporters` : 'Supporters'} onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginTop: 12 }}><Switch2 value={period} onChange={setPeriod} options={[{ value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }, { value: 'all', label: 'All-time' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? (
        <EmptyState icon="people-outline" title="No supporters on the wall yet" body="When fans show up for this Favorite, they appear here by rank and level." />
      ) : (<>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 22 }}>
          {slots.map((p) => p.s ? (
            <View key={p.n} style={{ flex: 1, alignItems: 'center' }} accessible accessibilityLabel={`Rank ${p.n}, ${nm(p.s)}${p.s.level ? ', ' + p.s.level : ''}`}>
              <Face s={p.s} size={p.n === 1 ? 64 : 58} />
              <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '800', fontSize: 14.5, marginTop: 6 }}>{nm(p.s)}</Text>
              <View style={{ marginTop: 4, marginBottom: 8, minHeight: 22 }}>{!!p.s.level && <Badge label={p.s.level} tone={tone(p.s.level)} />}</View>
              <View style={{ alignSelf: 'stretch', height: p.h, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: p.c, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.onPrimary, fontSize: 26, fontWeight: '900' }}>{p.n}</Text>
              </View>
            </View>
          ) : <View key={p.n} style={{ flex: 1 }} />)}
        </View>

        <View style={{ marginTop: 16 }}>
          {rest.map((s, i) => (
            <View key={s.id} accessible accessibilityLabel={`Rank ${s.rank}, ${nm(s)}${s.note ? ', ' + s.note : ''}${s.level ? ', ' + s.level : ''}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Text style={{ width: 24, color: colors.gold, fontSize: 19, fontWeight: '900' }}>{s.rank}</Text>
              <Face s={s} size={40} />
              <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{nm(s)}</Text>{!!s.note && <Text style={{ color: colors.mute, fontSize: 13.5 }}>{s.note}</Text>}</View>
              {!!s.level && <Badge label={s.level} tone={tone(s.level)} />}
            </View>))}
        </View>
      </>)}

      <View style={{ marginTop: 14 }}><Note icon="eye-outline">The wall shows rank and level only. Amounts are never shown.</Note></View>

      {!!d.me && (
        <Pressable onPress={() => router.push('/privacy-safety' as any)} accessibilityRole="button" accessibilityLabel={`You, rank ${d.me.rank ?? 'not ranked'}. ${d.me.anonymous ? 'Shown as anonymous' : 'Shown by name'}. Change visibility`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, padding: 14, borderRadius: 20, borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.panel, marginTop: 14 }}>
          <Initials name="You" size={44} />
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>You</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{d.me.anonymous ? 'Shown as anonymous' : 'Shown by name'} · change anytime</Text></View>
          {d.me.rank != null && <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900' }}>#{d.me.rank}</Text>}
          {!!d.me.level && <Badge label={d.me.level} tone={tone(d.me.level)} />}
        </Pressable>
      )}
    </Page>
  );
}
