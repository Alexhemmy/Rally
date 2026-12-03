/** Post detail - Rally design (screens 74 photo post, 75 poll post)
 * Author, media or poll, counts, replies. Poll results show after you vote.
 */
import { useCallback, useEffect, useState } from 'react';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Alert, Image, Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GiftTray } from '@/components/GiftTray';
import { TopBar, Avatar, GradientButton, EmptyState } from '@/components/ui';
import { VerifiedBadge } from '@/components/feed/PostCard';
import { ShareSheet, SaveSheet } from '@/components/feed/Sheets';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { api } from '@/lib/api';
import { MomentView, compact, normalizeMoment, timeAgo } from '@/lib/moments';

type Reply = { id: string; handle: string; displayName: string; avatarUrl?: string | null; text: string; createdAt?: string | null };

export default function MomentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string; gift?: string; focus?: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();

  const [m, setM] = useState<MomentView | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [following, setFollowing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [voted, setVoted] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [tray, setTray] = useState(false);
  const [playing, setPlaying] = useState(false);

  const player = useVideoPlayer(m?.videoUrl ?? null, (p) => { p.loop = true; });
  useEffect(() => { if (playing) player.play(); else player.pause(); }, [playing, player]);

  const load = useCallback(async () => {
    setState('loading');
    try {
      // TODO(api): single-moment and comments endpoints are assumed
      const r: any = await api(`/api/moments/${id}`);
      const mm = normalizeMoment(r.moment ?? r);
      setM(mm);
      setVoted(mm.poll?.voted ?? null);
      setState('ok');
      api<{ comments: any[] }>(`/api/moments/${id}/comments`)
        .then((c) => setReplies((c.comments || []).map((x: any) => ({
          id: String(x.id), handle: x.user?.handle ?? 'fan', displayName: x.user?.displayName ?? x.user?.handle ?? 'Fan',
          avatarUrl: x.user?.avatarUrl, text: x.body ?? x.text ?? '', createdAt: x.createdAt,
        }))))
        .catch(() => {});
    } catch {
      setState('error');
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function vote(optionId: string) {
    if (voted || !m?.poll) return;
    impact('medium');
    setVoted(optionId);
    setM({ ...m, poll: { ...m.poll, total: m.poll.total + 1, options: m.poll.options.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o)) } });
    api(`/api/moments/${id}/poll/vote`, { method: 'POST', body: JSON.stringify({ optionId }) }).catch(() => setVoted(null));
  }

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="Post" />

      {state === 'loading' && <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} />}
      {state === 'error' && (
        <View style={{ marginTop: 24 }}>
          <EmptyState icon="cloud-offline-outline" title="Could not load this post" body="Check your connection and try again." action={<GradientButton label="Try again" onPress={load} />} />
        </View>
      )}

      {state === 'ok' && m && (
        <>
          {/* Author */}
          <View style={styles.author}>
            <Pressable onPress={() => router.push('/favorite/' + m.handle as any)} accessibilityRole="button"><Avatar uri={m.avatarUrl} name={m.displayName} size={44} /></Pressable>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }} numberOfLines={1}>{m.displayName}</Text>
                {m.verified && <VerifiedBadge />}
              </View>
              <Text style={{ color: colors.mute, fontSize: 12.5 }}>@{m.handle}{m.createdAt ? ' · ' + timeAgo(m.createdAt) : ''}</Text>
            </View>
            <Pressable onPress={() => { impact('light'); setFollowing((f) => !f); }} accessibilityRole="button" accessibilityState={{ selected: following }}
              style={[styles.follow, { backgroundColor: following ? colors.panel2 : colors.gold }]}>
              <Text style={{ color: following ? colors.mute : colors.onPrimary, fontWeight: '700', fontSize: 13 }}>{following ? 'Following' : 'Follow'}</Text>
            </Pressable>
          </View>

          {/* Poll */}
          {m.kind === 'poll' && m.poll ? (
            <View>
              <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800', lineHeight: 25, marginBottom: 14 }}>{m.poll.question}</Text>
              {m.poll.options.map((o) => {
                const pct = m.poll!.total ? Math.round((o.votes / m.poll!.total) * 100) : 0;
                const mine = voted === o.id;
                return (
                  <Pressable key={o.id} disabled={!!voted} onPress={() => vote(o.id)} accessibilityRole="button" accessibilityLabel={o.label + (voted ? `, ${pct} percent` : '')}
                    style={[styles.opt, { backgroundColor: colors.panel, borderColor: mine ? colors.gold : colors.line }]}>
                    {voted && <View style={[styles.fill, { width: `${pct}%`, backgroundColor: mine ? colors.gold + '55' : colors.panel2 }]} />}
                    <Text style={{ flex: 1, color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{o.label}</Text>
                    {voted && <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, fontVariant: ['tabular-nums'] }}>{pct}%</Text>}
                  </Pressable>
                );
              })}
              <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 4 }}>
                {compact(m.poll.total)} votes{m.poll.endsAt ? ' · ends ' + new Date(m.poll.endsAt).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : ''}{voted ? ' · You voted' : ''}
              </Text>
            </View>
          ) : (
            <>
              {!!m.text && <Text style={{ color: colors.text, fontSize: 15.5, lineHeight: 22, fontWeight: '500', marginBottom: 12 }}>{m.text}</Text>}
              {m.kind !== 'text' && (
                <View style={[styles.media, { backgroundColor: colors.panel2 }]}>
                  {m.kind === 'video' && m.videoUrl ? (
                    <Pressable onPress={() => setPlaying((p) => !p)} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={playing ? 'Pause video' : 'Play video'}>
                      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
                      {!playing && <View style={[styles.play, { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, margin: 'auto' } as any]}><Ionicons name="play" size={26} color="#15151B" style={{ marginLeft: 3 }} /></View>}
                    </Pressable>
                  ) : m.mediaUrl ? <Image source={{ uri: m.mediaUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" /> :
                    <LinearGradient colors={['#E8521F', '#B8400F']} style={StyleSheet.absoluteFill} />}
                  {m.kind === 'video' && !m.videoUrl && <View style={styles.play}><Ionicons name="play" size={26} color="#15151B" style={{ marginLeft: 3 }} /></View>}
                  {m.mediaCount > 1 && <View style={styles.pager}><Text style={styles.pagerText}>{page + 1}/{m.mediaCount}</Text></View>}
                </View>
              )}
              {m.mediaCount > 1 && (
                <View style={styles.dots}>{Array.from({ length: m.mediaCount }).map((_, i) => (
                  <View key={i} onTouchEnd={() => setPage(i)} style={[styles.dot, { backgroundColor: i === page ? colors.gold : colors.line }]} />
                ))}</View>
              )}
            </>
          )}

          {/* Counts + actions */}
          <View style={[styles.actions, { borderTopColor: colors.line, borderBottomColor: colors.line }]}>
            <Act icon="chatbubble-outline" n={m.comments} color={colors.mute} label="Comments" />
            <Act icon="heart-outline" n={m.likes} color={colors.mute} label="Like" onPress={() => impact('light')} />
            <Act icon="gift-outline" n={m.gifts} color={colors.gold} label="Send a Gift" onPress={() => setTray(true)} />
            <View style={{ flex: 1 }} />
            <Act icon={m.saved ? 'bookmark' : 'bookmark-outline'} color={m.saved ? colors.gold : colors.mute} label="Save" onPress={() => setSaving(true)} />
            <Act icon="share-outline" color={colors.mute} label="Share" onPress={() => setSharing(true)} />
          </View>

          {/* Replies */}
          <Text style={[styles.cap, { color: colors.mute }]}>REPLIES</Text>
          {replies.length === 0 ? (
            <Text style={{ color: colors.mute, fontSize: 14, paddingVertical: 14 }}>No replies yet. Start the conversation.</Text>
          ) : replies.map((r) => (
            <View key={r.id} style={styles.reply}>
              <Avatar uri={r.avatarUrl} name={r.displayName} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{r.displayName}<Text style={{ color: colors.mute, fontWeight: '500', fontSize: 12.5 }}>  @{r.handle}{r.createdAt ? ' · ' + timeAgo(r.createdAt) : ''}</Text></Text>
                <Text style={{ color: colors.text, fontSize: 14.5, lineHeight: 20, marginTop: 2 }}>{r.text}</Text>
              </View>
            </View>
          ))}

          <GiftTray visible={tray} onClose={() => setTray(false)} handle={m.handle} name={m.displayName} context={m.title ? 'During ' + m.title : undefined} momentId={m.id} onSent={() => setM({ ...m, gifts: m.gifts + 1 })} />
          <ShareSheet m={sharing ? m : null} onClose={() => setSharing(false)} />
          <SaveSheet m={saving ? m : null} onClose={() => setSaving(false)} onSaved={() => setM({ ...m, saved: true })} />
        </>
      )}
    </Screen>
  );
}

function Act({ icon, n, color, label, onPress }: { icon: any; n?: number; color: string; label: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} style={styles.act}>
      <Ionicons name={icon} size={21} color={color} />
      {n !== undefined && <Text style={{ color, fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{compact(n)}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  author: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6, marginBottom: 14 },
  follow: { paddingHorizontal: 14, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  media: { borderRadius: 20, overflow: 'hidden', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  play: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  pager: { position: 'absolute', right: 12, top: 12, backgroundColor: 'rgba(12,13,18,0.6)', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  pagerText: { color: '#fff', fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  opt: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, marginBottom: 10, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 14, paddingVertical: 4, borderTopWidth: 1, borderBottomWidth: 1 },
  act: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, minWidth: 44, paddingHorizontal: 8 },
  cap: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 18, marginBottom: 8 },
  reply: { flexDirection: 'row', gap: 10, paddingVertical: 10 },
});
