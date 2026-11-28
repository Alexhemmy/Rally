/** Search results - Rally design (screen 82)
 * Field with clear, scope chips (Top, Favorites, Tags), live results from /api/discover/search.
 */
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Avatar, EmptyState } from '@/components/ui';
import { VerifiedBadge } from '@/components/feed/PostCard';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { api } from '@/lib/api';

type Favorite = {
  handle: string; displayName: string; avatarUrl?: string | null; bio?: string | null; following?: boolean;
  favoriteProfile?: { supporterCount?: number; verificationStatus?: string; category?: { name?: string } | null; city?: string | null } | null;
};
type Specialty = { id: string; slug: string; name: string; category?: string | null; industry?: string | null };
type Scope = 'top' | 'favorites' | 'tags';

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const params = useLocalSearchParams<{ q?: string }>();

  const [query, setQuery] = useState(params.q ?? '');
  const [focus, setFocus] = useState(false);
  const [scope, setScope] = useState<Scope>('top');
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(false);
  const [followed, setFollowed] = useState<Record<string, boolean>>({});

  const run = useCallback(async (q: string) => {
    if (!q.trim()) { setFavorites([]); setSpecialties([]); return; }
    setLoading(true);
    try {
      const r = await api<{ favorites: Favorite[]; specialties: Specialty[] }>('/api/discover/search?q=' + encodeURIComponent(q.trim()));
      setFavorites(r.favorites || []);
      setSpecialties(r.specialties || []);
    } catch { /* offline */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { const t = setTimeout(() => run(query), 300); return () => clearTimeout(t); }, [query, run]);

  function follow(h: string) {
    impact('light');
    const on = !followed[h];
    setFollowed((f) => ({ ...f, [h]: on }));
    // TODO(api): follow endpoint is assumed
    api(`/api/favorites/${h}/follow`, { method: on ? 'POST' : 'DELETE' }).catch(() => setFollowed((f) => ({ ...f, [h]: !on })));
  }

  const q = query.trim();
  const none = q.length > 0 && !loading && favorites.length === 0 && specialties.length === 0;
  const showFav = (scope === 'top' || scope === 'favorites') && favorites.length > 0;
  const showTags = (scope === 'top' || scope === 'tags') && specialties.length > 0;

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']} enableRefresh={false}>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <View style={[styles.field, { backgroundColor: colors.panel, borderColor: focus ? colors.gold : colors.line }]}>
          <Ionicons name="search" size={18} color={colors.mute} />
          <TextInput
            value={query} onChangeText={setQuery} autoFocus placeholder="Search Favorites, tags" placeholderTextColor={colors.dim}
            autoCapitalize="none" autoCorrect={false} returnKeyType="search" onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            accessibilityLabel="Search" style={{ flex: 1, color: colors.text, fontSize: 16, fontWeight: '500', paddingVertical: 0 }}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.mute} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.chips} accessibilityRole="tablist">
        {([['top', 'Top'], ['favorites', 'Favorites'], ['tags', 'Tags']] as [Scope, string][]).map(([id, label]) => {
          const on = scope === id;
          return (
            <Pressable key={id} onPress={() => setScope(id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={[styles.chip, { backgroundColor: on ? colors.text : colors.panel2 }]}>
              <Text style={{ color: on ? colors.ink : colors.mute, fontSize: 13, fontWeight: '700' }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {loading && <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />}

      {q.length === 0 ? (
        <EmptyState icon="search-outline" title="Find Favorites" body="Search by name, handle, category or tag." />
      ) : none ? (
        <EmptyState icon="search-outline" title="No matches" body={`No results for "${q}". Try a different name or tag.`} />
      ) : (
        <>
          {showFav && (
            <>
              <Text style={[styles.cap, { color: colors.mute }]}>FAVORITES</Text>
              {favorites.map((f) => {
                const on = followed[f.handle] ?? !!f.following;
                const sub = [f.bio || f.favoriteProfile?.category?.name, f.favoriteProfile?.city].filter(Boolean).join(' · ');
                return (
                  <Pressable key={f.handle} onPress={() => router.push('/favorite/' + f.handle as any)} accessibilityRole="button" style={[styles.row, { borderBottomColor: colors.line }]}>
                    <Avatar uri={f.avatarUrl} name={f.displayName || f.handle} size={44} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <Text numberOfLines={1} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700', flexShrink: 1 }}>{f.displayName || f.handle}</Text>
                        {f.favoriteProfile?.verificationStatus === 'VERIFIED' && <VerifiedBadge size={14} />}
                      </View>
                      {!!sub && <Text numberOfLines={1} style={{ color: colors.mute, fontSize: 12.5, marginTop: 1 }}>{sub}</Text>}
                    </View>
                    <Pressable onPress={() => follow(f.handle)} accessibilityRole="button" accessibilityState={{ selected: on }}
                      style={[styles.follow, { backgroundColor: on ? colors.panel2 : colors.gold }]}>
                      <Text style={{ color: on ? colors.mute : colors.onPrimary, fontSize: 13, fontWeight: '700' }}>{on ? 'Following' : 'Follow'}</Text>
                    </Pressable>
                  </Pressable>
                );
              })}
            </>
          )}
          {showTags && (
            <>
              <Text style={[styles.cap, { color: colors.mute }]}>TAGS</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {specialties.map((s) => (
                  <Pressable key={s.id} onPress={() => setQuery(s.name)} accessibilityRole="button" style={[styles.tag, { backgroundColor: colors.panel2 }]}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>#{s.slug || s.name}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 56 },
  back: { width: 36, height: 44, justifyContent: 'center' },
  field: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5 },
  chips: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  cap: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 14, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  follow: { height: 34, paddingHorizontal: 14, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tag: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 99 },
});
