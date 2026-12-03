/** Home - Rally design (screens 73, 83-86)
 * Feed with For you · Following · Rising · Live. Newest first, no infinite autoplay.
 * States: loading skeleton, empty, offline (saved posts), all caught up.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton, Note } from '@/components/ui';
import { RallyLockup } from '@/components/RallyMark';
import { useTheme } from '@/components/ThemeProvider';
import { useLayout } from '@/constants/theme';
import { useHaptics } from '@/hooks/useHaptics';
import { useNetwork } from '@/hooks/useNetwork';
import { api, getToken } from '@/lib/api';
import { storage } from '@/lib/storage';
import { MomentView, normalizePost } from '@/lib/moments';
import { CommentsSheet } from '@/components/CommentsSheet';
import { PostCard } from '@/components/feed/PostCard';
import { GiftTray } from '@/components/GiftTray';
import { CoachTip } from '@/components/CoachTip';
import { NotInterestedSheet, PostOptionsSheet, SaveSheet, ShareSheet } from '@/components/feed/Sheets';

type Tab = 'foryou' | 'following' | 'rising' | 'live';
const TABS: { id: Tab; label: string }[] = [
  { id: 'foryou', label: 'For you' },
  { id: 'following', label: 'Following' },
  { id: 'rising', label: 'Rising' },
  { id: 'live', label: 'Live' },
];
const CACHE = (t: Tab) => 'rally_feed_cache_' + t;
const QUICK = ['Gospel', 'Afrobeats', 'Comedy'];

function Skeleton() {
  const { colors } = useTheme();
  const bar = (w: number | string, h = 12) => <View style={{ width: w as any, height: h, borderRadius: 8, backgroundColor: colors.panel2 }} />;
  return (
    <View style={{ paddingTop: 6 }} accessibilityLabel="Loading feed">
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.skelRow, { borderBottomColor: colors.line }]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.panel2 }} />
          <View style={{ flex: 1, gap: 10 }}>
            {bar('45%', 14)}
            {bar('90%')}
            {i === 0 ? <View style={{ height: 150, borderRadius: 16, backgroundColor: colors.panel2 }} /> : bar('70%')}
          </View>
        </View>
      ))}
    </View>
  );
}

export default function HomeTab() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { horizontalPad } = useLayout();
  const net = useNetwork();

  const [tab, setTab] = useState<Tab>(getToken() ? 'following' : 'foryou');
  const [items, setItems] = useState<MomentView[]>([]);
  const [loading, setLoading] = useState(true);
  const [giftFor, setGiftFor] = useState<MomentView | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [offlineShown, setOfflineShown] = useState(false);
  const [options, setOptions] = useState<MomentView | null>(null);
  const [sharing, setSharing] = useState<MomentView | null>(null);
  const [saving, setSaving] = useState<MomentView | null>(null);
  const [hiding, setHiding] = useState<MomentView | null>(null);
  const [undo, setUndo] = useState<MomentView | null>(null);
  const [original, setOriginal] = useState<Record<string, boolean>>({});
  const [commentsFor, setCommentsFor] = useState<MomentView | null>(null);
  const undoTimer = useRef<any>(null);

  const load = useCallback(async (t: Tab, pull = false) => {
    if (t === 'live') return;
    pull ? setRefreshing(true) : setLoading(true);
    try {
      // Home shows POSTS (photo/text/poll uploads). Moments (reels) live in the Moments tab.
      const path = t === 'following' ? '/api/posts/feed' : '/api/posts/discover';
      let res: { posts: any[] };
      try {
        res = await api<{ posts: any[] }>(path, t === 'foryou' || t === 'rising' ? { skipAuth: true } : {});
      } catch (e) {
        if (t !== 'following') throw e;
        res = await api<{ posts: any[] }>('/api/posts/discover', { skipAuth: true });
      }
      const list = (res.posts || []).map(normalizePost);
      setItems(list);
      setOfflineShown(false);
      storage.setString(CACHE(t), JSON.stringify(res.posts || []));
    } catch {
      // Network or server problem: show saved posts
      const saved = await storage.getString(CACHE(t));
      if (saved) {
        try { setItems(JSON.parse(saved).map(normalizePost)); } catch { setItems([]); }
        setOfflineShown(true);
      } else {
        setItems([]);
        setOfflineShown(!net.online);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [net.online]);

  useEffect(() => { load(tab); }, [tab]);

  function pickTab(t: Tab) {
    if (t === 'live') return router.push('/live' as any);
    if (t === tab) return;
    impact('selection');
    setItems([]);
    setTab(t);
  }

  const open = (m: MomentView) => router.push('/post/' + m.id as any);
  const toggleLike = (m: MomentView) => {
    impact('light');
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, likes: x.likes + 1 } : x)));
    api<{ reacted: boolean; reactionCount: number }>(`/api/posts/${m.id}/react`, { method: 'POST' })
      .then((r) => setItems((l) => l.map((x) => (x.id === m.id ? { ...x, likes: r.reactionCount } : x))))
      .catch(() => setItems((l) => l.map((x) => (x.id === m.id ? { ...x, likes: Math.max(0, x.likes - 1) } : x))));
  };

  function hide(m: MomentView, reason: string | null, muteDays?: number) {
    setHiding(null);
    setItems((l) => l.filter((x) => x.id !== m.id));
    setUndo(m);
    clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndo(null), 5000);
    // TODO(api): feedback and mute endpoints are assumed
    api(`/api/posts/${m.id}/not-interested`, { method: 'POST', body: JSON.stringify({ reason, muteDays }) }).catch(() => {});
  }
  function undoHide() {
    if (!undo) return;
    setItems((l) => [undo, ...l]);
    setUndo(null);
  }

  const header = useMemo(() => (
    <View>
      <View style={[styles.top, { paddingHorizontal: horizontalPad }]}>
        <RallyLockup size={24} />
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => router.push('/search' as any)} accessibilityRole="button" accessibilityLabel="Search" style={styles.hit}>
          <Ionicons name="search-outline" size={23} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => router.push('/notifications' as any)} accessibilityRole="button" accessibilityLabel="Notifications" style={styles.hit}>
          <Ionicons name="notifications-outline" size={23} color={colors.text} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: horizontalPad, paddingBottom: 10 }} style={{ flexGrow: 0 }}>
        {TABS.map((t) => {
          const on = t.id === tab;
          return (
            <Pressable key={t.id} onPress={() => pickTab(t.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={[styles.pill, { backgroundColor: on ? colors.text : colors.panel2 }]}>
              <Text style={{ color: on ? colors.ink : colors.mute, fontSize: 13.5, fontWeight: '700' }}>{t.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {offlineShown && (
        <View style={[styles.offline, { backgroundColor: colors.panel, borderColor: colors.line }]}>
          <Ionicons name="cloud-offline-outline" size={17} color={colors.gold} />
          <Text style={{ flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' }}>You are offline. Showing saved posts.</Text>
          <Pressable onPress={() => { net.recheck(); load(tab); }} hitSlop={10} accessibilityRole="button"><Text style={{ color: colors.gold, fontWeight: '700', fontSize: 13 }}>Retry</Text></Pressable>
        </View>
      )}
    </View>
  ), [tab, offlineShown, horizontalPad, colors]);

  const empty = loading ? <Skeleton /> : (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.panel, borderColor: colors.line }]}><Ionicons name="people-outline" size={34} color={colors.gold} /></View>
      <Text style={[styles.emptyTitle, { color: colors.text }]} accessibilityRole="header">{tab === 'following' ? 'Your feed is quiet' : 'Nothing here yet'}</Text>
      <Text style={[styles.emptyBody, { color: colors.mute }]}>Follow a few Favorites and their Moments and posts show up here.</Text>
      <View style={styles.quick}>
        {QUICK.map((q) => (
          <Pressable key={q} onPress={() => router.push({ pathname: '/search', params: { q } } as any)} style={[styles.quickChip, { borderColor: colors.line, backgroundColor: colors.panel }]}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{q}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ alignSelf: 'stretch', marginTop: 20 }}>
        <GradientButton label="Find Favorites" fullWidth onPress={() => router.push('/search' as any)} />
      </View>
      <Pressable onPress={() => pickTab('rising')} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: colors.mute, fontWeight: '600', fontSize: 13.5 }}>See what is rising</Text>
      </Pressable>
    </View>
  );

  const footer = !loading && items.length > 0 ? (
    <View style={[styles.caught, { backgroundColor: colors.panel, borderColor: colors.line }]}>
      <View style={[styles.caughtIcon, { backgroundColor: colors.teal }]}><Ionicons name="checkmark" size={26} color={colors.onTeal} /></View>
      <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 12 }}>You are all caught up</Text>
      <Text style={{ color: colors.mute, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6 }}>
        You have seen everything from the last 3 days. Rally does not loop old posts to keep you scrolling.
      </Text>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, alignSelf: 'stretch' }}>
        <View style={{ flex: 1 }}><GradientButton label="Explore Rising" variant="secondary" size="sm" fullWidth onPress={() => pickTab('rising')} /></View>
        <View style={{ flex: 1 }}><GradientButton label="Take a break" variant="secondary" size="sm" fullWidth onPress={() => router.push('/feed-settings' as any)} /></View>
      </View>
    </View>
  ) : null;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.ink }}>
      <FlatList
        data={items}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={header}
        stickyHeaderIndices={[0]}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(tab, true)} tintColor={colors.gold} colors={[colors.gold]} progressBackgroundColor={colors.panel} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: horizontalPad }}>
            <PostCard
              m={item}
              onOpen={open}
              onProfile={(m) => router.push('/favorite/' + m.handle as any)}
              onComments={(m) => setCommentsFor(m)}
              onGift={(m) => setGiftFor(m)}
              onLike={toggleLike}
              onSave={setSaving}
              onShare={setSharing}
              onMore={setOptions}
              showOriginal={!!original[item.id]}
              onToggleOriginal={(m) => setOriginal((o) => ({ ...o, [m.id]: !o[m.id] }))}
            />
          </View>
        )}
        // Keep memory low on mid-range phones
        initialNumToRender={4}
        windowSize={7}
        removeClippedSubviews
      />

      {undo && (
        <View style={[styles.undo, { backgroundColor: colors.panel, borderColor: colors.line }]} accessibilityLiveRegion="polite">
          <Text style={{ flex: 1, color: colors.text, fontWeight: '600', fontSize: 14 }}>Post hidden</Text>
          <Pressable onPress={undoHide} hitSlop={10} accessibilityRole="button"><Text style={{ color: colors.gold, fontWeight: '800', fontSize: 14 }}>Undo</Text></Pressable>
        </View>
      )}

      <CommentsSheet
        visible={!!commentsFor}
        onClose={() => setCommentsFor(null)}
        postId={commentsFor?.id}
        count={commentsFor?.comments ?? 0}
        onCountChange={(n) => commentsFor && setItems((l) => l.map((x) => (x.id === commentsFor.id ? { ...x, comments: n } : x)))}
        composerName={commentsFor?.displayName}
        favoriteHandle={commentsFor?.handle}
      />
      <GiftTray visible={!!giftFor} onClose={() => setGiftFor(null)} handle={giftFor?.handle || ''} name={giftFor?.displayName || ''} context={giftFor?.title ? 'During ' + giftFor.title : undefined} momentId={giftFor?.id} />
      <PostOptionsSheet
        m={options}
        onClose={() => setOptions(null)}
        onSave={() => setSaving(options)}
        onShare={() => setSharing(options)}
        onTranslate={() => options && setItems((l) => l.map((x) => (x.id === options.id ? { ...x, translatedFrom: x.translatedFrom ?? 'the original language' } : x)))}
        onWhy={() => Alert.alert('Why am I seeing this', 'You follow this Favorite, and Rally shows posts from people you follow in time order. Spending never changes what you see.')}
        onNotInterested={() => setHiding(options)}
        onMute={() => options && hide(options, 'Muted', 30)}
        onReport={() => router.push('/support' as any)}
        onDelete={(options as any)?.mine ? () => router.push({ pathname: '/delete-post', params: { id: options!.id } } as any) : undefined} // TODO(api): set `mine` in normalizeMoment when the author is the signed-in user
      />
      <CoachTip id="home" steps={['Tap + to post a Moment. You can also go live from here.', 'Moments shows short videos from Favorites you follow.', 'Inbox keeps Gifts, replies and updates in one place.']} />
      <ShareSheet m={sharing} onClose={() => setSharing(null)} />
      <SaveSheet m={saving} onClose={() => setSaving(null)} onSaved={() => saving && setItems((l) => l.map((x) => (x.id === saving.id ? { ...x, saved: true } : x)))} />
      <NotInterestedSheet m={hiding} onClose={() => setHiding(null)} onDone={(r, d) => hiding && hide(hiding, r, d)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { height: 52, flexDirection: 'row', alignItems: 'center' },
  hit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pill: { height: 34, paddingHorizontal: 14, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  offline: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 8, paddingHorizontal: 14, minHeight: 44, borderRadius: 14, borderWidth: 1 },
  skelRow: { flexDirection: 'row', gap: 12, paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1 },
  empty: { alignItems: 'center', paddingHorizontal: 28, paddingTop: 48 },
  emptyIcon: { width: 76, height: 76, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginTop: 20 },
  emptyBody: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  quick: { flexDirection: 'row', gap: 8, marginTop: 18 },
  quickChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, borderWidth: 1 },
  caught: { margin: 18, padding: 20, borderRadius: 22, borderWidth: 1, alignItems: 'center' },
  caughtIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  undo: { position: 'absolute', top: 64, left: 18, right: 18, flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1 },
});
