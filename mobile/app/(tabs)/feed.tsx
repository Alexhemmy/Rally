/** Moments - Rally design (screen 125): full-screen vertical pager with a right action rail.
 * Plays only the visible item, never loops forever past a break card (PRD: no infinite autoplay).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Image, Pressable, Share, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, GradientButton } from '@/components/ui';
import { VerifiedBadge } from '@/components/feed/PostCard';
import { GiftTray } from '@/components/GiftTray';
import { CommentsSheet } from '@/components/CommentsSheet';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { api } from '@/lib/api';
import { artFor } from '@/lib/art';
import { compact, MomentView, normalizeMoment } from '@/lib/moments';
import { useFeedPrefs } from '@/lib/feedPrefs';

type Tab = 'following' | 'rising';
const BREAK_EVERY = 12;
type Row = MomentView | { id: string; kind: 'break' };

function MomentVideo({ uri, muted, paused, trimStartMs, trimEndMs }: { uri: string; muted: boolean; paused: boolean; trimStartMs?: number | null; trimEndMs?: number | null }) {
  const startS = trimStartMs ? trimStartMs / 1000 : 0;
  const endS = trimEndMs ? trimEndMs / 1000 : 0;
  const player = useVideoPlayer({ uri, useCaching: true }, (p) => {
    p.loop = true;
    p.muted = muted;
    if (startS > 0) p.currentTime = startS;
    p.play();
  });

  useEffect(() => {
    player.muted = muted;
  }, [muted, player]);

  // Keep playback inside the trimmed range.
  useEffect(() => {
    if (!endS || endS <= startS) return;
    const iv = setInterval(() => {
      const t = player.currentTime;
      if (t >= endS) player.currentTime = startS;
      else if (t < startS - 0.5) player.currentTime = startS;
    }, 250);
    return () => clearInterval(iv);
  }, [player, startS, endS]);

  useEffect(() => {
    if (paused) player.pause();
    else {
      if (endS && player.currentTime >= endS) player.currentTime = startS;
      player.play();
    }
  }, [paused, player]);

  return (
    <VideoView
      player={player}
      style={{ position: 'absolute', width: '100%', height: '100%' }}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

/** Swipeable, auto-advancing photo pager for multi-photo Moments (slideshow). */
function PhotoReelPager({ uris, active }: { uris: string[]; active: boolean }) {
  const [page, setPage] = useState(0);
  const listRef = useRef<FlatList<any>>(null);

  useEffect(() => {
    if (!active || uris.length < 2) return;
    const iv = setInterval(() => {
      setPage((p) => {
        const next = (p + 1) % uris.length;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
    return () => clearInterval(iv);
  }, [active, uris.length]);

  useEffect(() => { if (!active) setPage(0); }, [active]);

  return (
    <View style={{ position: 'absolute', inset: 0 } as any}>
      <FlatList
        ref={listRef}
        data={uris}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(u) => u}
        onMomentumScrollEnd={(e) => setPage(Math.round((e.nativeEvent.contentOffset.x || 0) / (e.nativeEvent.layoutMeasurement.width || 1)))}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />
        )}
      />
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 60, flexDirection: 'row', justifyContent: 'center', gap: 5 }}>
        {uris.map((_, di) => (
          <View key={di} style={{ width: di === page ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: di === page ? '#fff' : 'rgba(255,255,255,0.55)' }} />
        ))}
      </View>
    </View>
  );
}

export default function MomentsTab() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { prefs } = useFeedPrefs();
  const [tab, setTab] = useState<Tab>('rising');
  const [rows, setRows] = useState<MomentView[]>([]);
  const [h, setH] = useState(0);
  const [cur, setCur] = useState(0);
  const [focused, setFocused] = useState(true);
  const [giftFor, setGiftFor] = useState<MomentView | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const [commentsFor, setCommentsFor] = useState<MomentView | null>(null);
  const [burst, setBurst] = useState<{ momentId: string; key: number } | null>(null);
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstAnim = useRef(new Animated.Value(0)).current;

  /** Single tap toggles playback; double tap likes the Moment. */
  function onReelTap(m: MomentView) {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (tapTimer.current) clearTimeout(tapTimer.current);
      lastTap.current = 0;
      if (!liked[m.id]) like(m);
      setBurst({ momentId: m.id, key: now });
      burstAnim.setValue(0);
      Animated.timing(burstAnim, { toValue: 1, duration: 650, useNativeDriver: true }).start(() => setBurst(null));
    } else {
      lastTap.current = now;
      if (tapTimer.current) clearTimeout(tapTimer.current);
      tapTimer.current = setTimeout(() => setPaused((p) => !p), 300);
    }
  }

  const load = useCallback(async (t: Tab) => {
    setLoading(true);
    try {
      const path = t === 'following' ? '/api/feed/following' : '/api/feed/explore'; // TODO(api): following feed assumed
      const r = await api<{ moments: any[] }>(path, { skipAuth: t === 'rising' }).catch(() => api<{ moments: any[] }>('/api/feed/explore', { skipAuth: true }));
      setRows((r.moments || []).map(normalizeMoment));
      setCur(0);
      setPaused(false);
    } catch { setRows([]); } finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    // Reload on tab change or first open only. Refetching on every focus
    // would recreate every video player and make revisits slow.
    setRows((curRows) => { if (curRows.length === 0) load(tab); return curRows; });
    return () => setFocused(false);
  }, [tab, load]));

  // Moments tab is a reel pager: video AND photo Moments.
  // Text/poll posts live in the posts Home feed.
  const reels = rows.filter((m) => m.kind === 'video' || m.kind === 'photo');
  const data: Row[] = reels.flatMap((m, i) => ((i + 1) % BREAK_EVERY === 0 ? [m, { id: 'break' + i, kind: 'break' as const }] : [m]));
  const onView = useRef(({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
  if (viewableItems[0]?.index != null) setCur(viewableItems[0].index);
}).current;

  function like(m: MomentView) {
    impact('light');
    const on = !liked[m.id]; setLiked((l) => ({ ...l, [m.id]: on }));
    api(`/api/moments/${m.id}/like`, { method: on ? 'POST' : 'DELETE' }).catch(() => setLiked((l) => ({ ...l, [m.id]: !on }))); // TODO(api)
  }
  const Rail = ({ icon, n, color, label, onPress, fill }: { icon: any; n?: number; color?: string; label: string; onPress: () => void; fill?: string }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={{ alignItems: 'center', marginBottom: 16 }}>
      {fill ? <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: fill, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={24} color={colors.onPrimary} /></View> : <Ionicons name={icon} size={30} color={color || '#fff'} />}
      {n !== undefined && <Text style={{ color: '#fff', fontSize: 12.5, fontWeight: '700', marginTop: 2 }}>{compact(n)}</Text>}
    </Pressable>
  );

  function renderItem({ item, index }: { item: Row; index: number }) {
    if (item.kind === 'break') {
      return (
        <View style={{ height: h, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: colors.ink }}>
          <Ionicons name="cafe-outline" size={44} color={colors.gold} />
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 14 }}>Take a quick break?</Text>
          <Text style={{ color: colors.mute, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 }}>You have watched a lot. Stretch, drink some water, then come back.</Text>
          <View style={{ marginTop: 22, width: '100%' }}><GradientButton label="Keep watching" onPress={() => setCur(index + 1)} fullWidth /></View>
        </View>
      );
    }
    const m = item as MomentView; const active = index === cur && focused;
    const colorsArt = artFor(m.id);
    return (
      <View style={{ height: h, backgroundColor: '#000' }}>
        <LinearGradient colors={[colorsArt[0], '#0C0D12']} style={{ position: 'absolute', inset: 0 } as any} />
        {m.kind === 'photo' && (m.mediaUrls && m.mediaUrls.length > 1) && active ? (
          <PhotoReelPager uris={m.mediaUrls} active={active} />
        ) : m.kind === 'photo' && (m.mediaUrls && m.mediaUrls.length > 1) ? (
          <Image source={{ uri: m.mediaUrls[0] }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />
        ) : !!m.mediaUrl ? <Image source={{ uri: m.mediaUrl }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
        {m.kind === 'video' && !!m.videoUrl && prefs.autoplay !== 'off' && Math.abs(index - cur) <= 2 && (
          // Adjacent items mount preloaded but paused; only the visible reel plays.
          <MomentVideo uri={m.videoUrl} muted={!prefs.sound || !!m.videoMuted} paused={paused || !active} trimStartMs={m.trimStartMs} trimEndMs={m.trimEndMs} />
        )}
        <Pressable onPress={() => onReelTap(m)} accessibilityRole="button" accessibilityLabel={paused ? 'Play Moment' : 'Pause Moment'} style={{ position: 'absolute', inset: 0 } as any} />
        {burst?.momentId === m.id && (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', opacity: burstAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }), transform: [{ scale: burstAnim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.6, 1.25, 1.6] }) }] } as any}>
            <Ionicons name="heart" size={110} color={colors.coral} />
          </Animated.View>
        )}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 320 }} />
        <View style={{ position: 'absolute', right: 12, bottom: 24, alignItems: 'center' }}>
          <Pressable onPress={() => router.push('/favorite/' + m.handle as any)} accessibilityRole="button" accessibilityLabel={`Open ${m.displayName}`} style={{ marginBottom: 20 }}>
            <Avatar uri={m.avatarUrl} name={m.displayName} size={46} />
            <View style={{ position: 'absolute', bottom: -7, alignSelf: 'center', width: 20, height: 20, borderRadius: 10, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={14} color="#fff" /></View>
          </Pressable>
          <Rail icon={liked[m.id] ? 'heart' : 'heart-outline'} color={liked[m.id] ? colors.coral : '#fff'} n={m.likes + (liked[m.id] ? 1 : 0)} label="Like" onPress={() => like(m)} />
          <Rail icon="chatbubble-outline" n={m.comments} label="Comments" onPress={() => setCommentsFor(m)} />
          <Rail icon="gift" fill={colors.gold} n={m.gifts} label="Send a Gift" onPress={() => setGiftFor(m)} />
          <Rail icon={m.saved ? 'bookmark' : 'bookmark-outline'} label="Save" onPress={() => { if (m.saved) return; setRows((l) => l.map((x) => (x.id === m.id ? { ...x, saved: true } : x))); api('/api/me/saved', { method: 'POST', body: JSON.stringify({ itemType: 'moment', itemId: m.id }) }).catch(() => setRows((l) => l.map((x) => (x.id === m.id ? { ...x, saved: false } : x)))); }} />
          <Rail icon="arrow-redo-outline" label="Share" onPress={() => Share.share({ message: `${m.title} on Rally` })} />
        </View>
        <View style={{ position: 'absolute', left: 16, right: 84, bottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>{m.displayName}</Text>
            {m.verified && <VerifiedBadge size={15} />}
            {!!m.tag && tab === 'rising' && <View style={{ paddingHorizontal: 8, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>RISING</Text></View>}
          </View>
          <Text numberOfLines={3} style={{ color: '#fff', fontSize: 15, lineHeight: 21, marginTop: 6 }}>{m.text}</Text>
          {!!m.soundTitle && <Pressable onPress={() => m.soundId && router.push('/sound/' + m.soundId as any)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}><Ionicons name="musical-notes" size={14} color="#fff" /><Text numberOfLines={1} style={{ color: '#fff', fontSize: 13 }}>{m.soundTitle}</Text></Pressable>}
          {!!m.tag && <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12.5, marginTop: 8 }}>Rising in {m.tag} this week · Why am I seeing this?</Text>}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {h > 0 && (
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          pagingEnabled
          snapToInterval={h}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: h, offset: h * i, index: i })}
          onViewableItemsChanged={onView}
          viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
          windowSize={5}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          removeClippedSubviews
          ListEmptyComponent={
            <View style={{ height: h, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
                {loading ? 'Loading Moments' : tab === 'following' ? 'Follow Favorites to fill this feed' : 'No Moments yet'}
              </Text>
            </View>
          }
        />
      )}
      <SafeAreaView edges={['top']} pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, height: 44 }}>
          {([['following', 'Following'], ['rising', 'Rising']] as [Tab, string][]).map(([k, l]) => (
            <Pressable
              key={k}
              onPress={() => setTab(k)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === k }}
              hitSlop={8}
            >
              <Text style={{ color: tab === k ? '#fff' : 'rgba(255,255,255,0.6)', fontSize: 16, fontWeight: tab === k ? '800' : '600' }}>
                {l}
              </Text>
              {tab === k && <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.gold, marginTop: 3 }} />}
            </Pressable>
          ))}
          <Pressable onPress={() => router.push('/live' as any)} accessibilityRole="tab" hitSlop={8}>
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, fontWeight: '600' }}>Live</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/search' as any)} accessibilityRole="button" accessibilityLabel="Search" hitSlop={8}>
            <Ionicons name="search" size={20} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>
      <CommentsSheet
        visible={!!commentsFor}
        onClose={() => setCommentsFor(null)}
        momentId={commentsFor?.id}
        count={commentsFor?.comments ?? 0}
        onCountChange={(n) => commentsFor && setRows((l) => l.map((x) => (x.id === commentsFor.id ? { ...x, comments: n } : x)))}
        composerName={commentsFor?.displayName}
        favoriteHandle={commentsFor?.handle}
      />
      <GiftTray
        visible={!!giftFor}
        onClose={() => setGiftFor(null)}
        handle={giftFor?.handle || ''}
        name={giftFor?.displayName || ''}
        momentId={giftFor?.id}
        context={giftFor?.title ? 'During ' + giftFor.title : undefined}
      />
    </View>
  );
}
