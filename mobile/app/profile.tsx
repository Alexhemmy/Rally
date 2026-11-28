/** My profile - Rally design (screen 104), opened from the Me hub: profile header, stats, Badges / Collections / Activity. */
import { useCallback, useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Avatar, GradientButton, Segmented, EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';
import { getToken } from '@/lib/api';
import { timeAgo } from '@/lib/moments';

const BADGE_ICON: Record<string, [any, 'gold' | 'teal' | 'violet' | 'coral']> = { day_one: ['star', 'gold'], loyal: ['heart', 'teal'], voice: ['chatbubble', 'violet'], streak: ['flame', 'coral'] };

export default function ProfileScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [tab, setTab] = useState<'badges' | 'collections' | 'activity'>('badges');
  const authed = !!getToken();
  const me = useApi<any>(authed ? '/api/auth/me' : null);
  const act = useApi<{ items: any[] }>(authed && tab === 'activity' ? '/api/users/me/activity' : null); // TODO(api)
  const col = useApi<{ collections: any[] }>(authed && tab === 'collections' ? '/api/collections/me' : null);
  useFocusEffect(useCallback(() => { if (authed) me.reload(); }, [authed]));

  const u = me.data?.user || me.data;
  const s = u?.stats || {};
  const badges: any[] = u?.badges || [];

  if (!authed) {
    return (
      <Screen><EmptyState icon="person-outline" title="Join Rally" body="Log in to see your profile, badges and activity." action={<GradientButton label="Log in" onPress={() => router.push('/login')} />} /></Screen>
    );
  }

  const Stat = ({ n, l, onPress }: { n?: number; l: string; onPress?: () => void }) => (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: 'center' }} accessibilityRole={onPress ? 'button' : 'text'}>
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{n ?? '—'}</Text>
      <Text style={{ color: colors.mute, fontSize: 13 }}>{l}</Text>
    </Pressable>
  );

  return (
    <Screen scroll refreshing={me.loading} onRefresh={me.reload}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 18, height: 44, alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={{ marginRight: 'auto' }}><Ionicons name="chevron-back" size={24} color={colors.text} /></Pressable>
        <Pressable onPress={() => Share.share({ message: `Find me on Rally: @${u?.handle}` })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Share profile"><Ionicons name="share-outline" size={22} color={colors.text} /></Pressable>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Avatar name={u?.displayName || '?'} uri={u?.avatarUrl || undefined} size={96} />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 10 }}>{u?.displayName || ' '}</Text>
        <Text style={{ color: colors.mute, fontSize: 14, marginTop: 2 }}>@{u?.handle}{u?.city ? ` · ${u.city}` : ''}</Text>
        {!!u?.supporterLevel && <View style={{ marginTop: 8, paddingHorizontal: 12, height: 24, borderRadius: 12, borderWidth: 1, borderColor: colors.gold, justifyContent: 'center' }}><Text style={{ color: colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>{String(u.supporterLevel).toUpperCase()} SUPPORTER</Text></View>}
        {!!u?.bio && <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 10 }}>{u.bio}</Text>}
      </View>
      <View style={{ flexDirection: 'row', marginVertical: 18 }}>
        <Stat n={s.following} l="Following" onPress={() => router.push('/following' as any)} />
        <Stat n={s.badges ?? badges.length} l="Badges" />
        <Stat n={s.collections} l="Collections" onPress={() => router.push('/collections' as any)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
        <View style={{ flex: 1 }}><GradientButton label="Edit profile" variant="secondary" onPress={() => router.push('/edit-profile' as any)} fullWidth /></View>
        <View style={{ flex: 1 }}><GradientButton label="Share" variant="secondary" onPress={() => Share.share({ message: `Find me on Rally: @${u?.handle}` })} fullWidth /></View>
      </View>
      <Segmented value={tab} onChange={setTab} options={[{ value: 'badges', label: 'Badges' }, { value: 'collections', label: 'Collections' }, { value: 'activity', label: 'Activity' }]} />
      <View style={{ marginTop: 16 }}>
        {tab === 'badges' && (badges.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {badges.map((b: any) => { const [ic, tone] = BADGE_ICON[b.slug] || ['ribbon', 'gold']; const c = (colors as any)[tone]; return (
              <View key={b.slug || b.id} style={{ alignItems: 'center', width: 76 }} accessibilityLabel={b.name}>
                <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={ic} size={26} color="#1A1206" /></View>
                <Text numberOfLines={1} style={{ color: colors.mute, fontSize: 12, marginTop: 5 }}>{b.name}</Text>
              </View>); })}
          </View>
        ) : <EmptyState icon="ribbon-outline" title="No badges yet" body="Badges come from showing up: following, commenting and supporting." />)}
        {tab === 'collections' && (col.data?.collections?.length ? col.data.collections.map((c: any) => (
          <Pressable key={c.id} onPress={() => router.push('/collections' as any)} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{c.name}</Text><Text style={{ color: colors.mute }}>{c.itemCount ?? c.items?.length ?? 0}</Text>
          </Pressable>)) : <EmptyState icon="bookmark-outline" title="No collections" body="Save Moments to a collection and they will show here." />)}
        {tab === 'activity' && (act.data?.items?.length ? act.data.items.map((a: any, i: number) => (
          <View key={a.id || i} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <Text style={{ color: colors.text, fontSize: 15 }}>{a.text}</Text><Text style={{ color: colors.dim, fontSize: 12.5, marginTop: 2 }}>{a.createdAt ? timeAgo(a.createdAt) : ''}</Text>
          </View>)) : <EmptyState icon="time-outline" title="No activity yet" body="Your likes, comments and Gifts will show here." />)}
      </View>
    </Screen>
  );
}
