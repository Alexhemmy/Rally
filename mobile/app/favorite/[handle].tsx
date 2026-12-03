/** Favorite profile - Rally design (screen 154: visitor view; signed-in view adds Follow).
 * Gift flow uses the shared Gift Tray (with note) and the guest gate. Supporter Wall kept.
 */
import { useEffect, useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Avatar, GradientButton, Note, EmptyState } from '@/components/ui';
import { VerifiedBadge } from '@/components/feed/PostCard';
import { GiftTray } from '@/components/GiftTray';
import { JoinSheet } from '@/components/JoinSheet';
import { Cap, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api, getToken } from '@/lib/api';
import { artFor } from '@/lib/art';
import { compact } from '@/lib/moments';
import { useApi } from '@/lib/useApi';

export default function FavoriteProfile() {
  const { colors } = useTheme();
  const router = useRouter();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/favorites/${handle}`);
  const mom = useApi<{ moments: any[] }>(`/api/favorites/${handle}/moments`); // TODO(api)
  const [gift, setGift] = useState(false); const [join, setJoin] = useState(false); const [follow, setFollow] = useState(false);
  const authed = !!getToken();
  const f = q.data?.favorite; const u = f?.user || f || {};
  const name = u.displayName || handle || '';
  useEffect(() => { if (f?.following != null) setFollow(!!f.following); }, [f?.following]);
  const sendGift = () => (authed ? setGift(true) : setJoin(true));
  function toggleFollow() { if (!authed) { setJoin(true); return; } const on = !follow; setFollow(on); api(`/api/favorites/${handle}/follow`, { method: on ? 'POST' : 'DELETE' }).catch(() => setFollow(!on)); } // TODO(api)
  const stat = (n: any, l: string) => <View style={{ flex: 1, alignItems: 'center' }}><Text style={{ color: colors.text, fontSize: 21, fontWeight: '800' }}>{n == null ? '—' : typeof n === 'number' ? compact(n) : n}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{l}</Text></View>;
  const wall: any[] = q.data?.supporterWall?.recent || [];

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']} refreshing={q.loading} onRefresh={q.reload}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44 }}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back"><Ionicons name="chevron-back" size={24} color={colors.text} /></Pressable>
        {authed ? <Pressable onPress={() => Share.share({ message: `${name} on Rally: rally.app/${handle}` })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Share"><Ionicons name="share-outline" size={22} color={colors.text} /></Pressable> : <Text onPress={() => router.push('/login')} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '700', fontSize: 15 }}>Log in</Text>}
      </View>
      {q.loading && !f ? <Loading /> : q.error && !f ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ alignItems: 'center', marginTop: 4 }}>
            <Avatar name={name} uri={u.avatarUrl || undefined} size={92} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}><Text accessibilityRole="header" style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>{name}</Text>{f?.verificationStatus === 'VERIFIED' && <VerifiedBadge size={18} />}</View>
            <Text style={{ color: colors.mute, fontSize: 14, marginTop: 2 }}>{[f?.specialtyLabel || f?.category?.name, f?.city].filter(Boolean).join(' · ')}</Text>
            {!!u.bio && <Text style={{ color: colors.text, fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 8 }}>{u.bio}</Text>}
          </View>
          <View style={{ flexDirection: 'row', marginVertical: 16 }}>{stat(f?.fanCount ?? f?.supporterCount, 'Fans')}{stat(f?.momentCount, 'Moments')}{stat(f?.rank ? '#' + f.rank : null, f?.rankLabel || 'Rank')}</View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><GradientButton label="Send a Gift" icon="gift-outline" onPress={sendGift} fullWidth /></View>
            <View><GradientButton label={follow ? 'Following' : 'Follow'} variant="secondary" onPress={toggleFollow} /></View>
          </View>
          {!authed && <Text style={{ color: colors.mute, fontSize: 12.5, textAlign: 'center', marginTop: 8 }}>Following is free. No payment to join.</Text>}
          <View style={{ marginTop: 10 }}><Group>
            <Row icon="chatbubbles-outline" title="Community room" onPress={() => router.push('/community/room/' + handle as any)} />
            <Row icon="trophy-outline" title="Top supporters" onPress={() => router.push('/supporters/' + handle as any)} />
            <Row icon="git-compare-outline" title="Compare" onPress={() => router.push('/compare?handles=' + handle as any)} last />
          </Group></View>
          {f?.fanClubActive && <View style={{ marginTop: 10 }}><Group><Row icon="ribbon-outline" title="Fan Club" body="Join for perks and early access" onPress={() => router.push('/fan-club/' + handle as any)} last /></Group></View>}
          {!!(mom.data?.moments || []).length && (<>
            <Cap>Moments</Cap>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {mom.data!.moments.slice(0, 6).map((m) => <Pressable key={m.id} onPress={() => router.push('/moments/' + m.id as any)} accessibilityRole="button" accessibilityLabel={m.title} style={{ width: '48.5%', aspectRatio: 0.85 }}><LinearGradient colors={artFor(m.id)} style={{ flex: 1, borderRadius: 14, padding: 10, justifyContent: 'flex-end' }}><Text numberOfLines={2} style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>{m.title}</Text></LinearGradient></Pressable>)}
            </View></>)}
          {!!wall.length && (<><Cap>Supporter wall</Cap><Group>{wall.slice(0, 5).map((w, i) => <Row key={w.id || i} title={w.isAnonymous ? 'Anonymous Fan' : w.fan?.displayName || w.displayName || 'Fan'} body={w.message || undefined} last={i === Math.min(wall.length, 5) - 1} />)}</Group></>)}
          {!authed && <View style={{ marginTop: 16 }}><Note icon="information-circle-outline" tone="mute">You can browse Favorites without an account. You need one to send a Gift or comment.</Note></View>}
          <GiftTray visible={gift} onClose={() => setGift(false)} handle={handle || ''} name={name} />
          <JoinSheet visible={join} onClose={() => setJoin(false)} name={name} next={'/favorite/' + handle} />
        </>
      )}
    </Screen>
  );
}
