/** PostCard - Rally design (screens 73-74, 80)
 * Avatar + name + verified + handle · time, text, media (video thumbnail or photo), action row.
 * Gifts are gold. Videos never autoplay in the list: tap opens the post.
 */
import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { compact, mmss, timeAgo, MomentView } from '@/lib/moments';

type Props = {
  m: MomentView;
  onOpen: (m: MomentView) => void;
  onGift: (m: MomentView) => void;
  onComments: (m: MomentView) => void;
  onLike: (m: MomentView) => void;
  onSave: (m: MomentView) => void;
  onShare: (m: MomentView) => void;
  onMore: (m: MomentView) => void;
  onProfile: (m: MomentView) => void;
  showOriginal?: boolean;
  onToggleOriginal?: (m: MomentView) => void;
};

export function VerifiedBadge({ size = 15 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="checkmark" size={size * 0.72} color="#fff" />
    </View>
  );
}

function Action({ icon, label, color, onPress, a11y }: { icon: any; label?: string; color: string; onPress: () => void; a11y: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={a11y} style={styles.action}>
      <Ionicons name={icon} size={19} color={color} />
      {label ? <Text style={[styles.actionText, { color }]}>{label}</Text> : null}
    </Pressable>
  );
}

export const PostCard = memo(function PostCard({ m, onOpen, onGift, onComments, onLike, onSave, onShare, onMore, onProfile, showOriginal, onToggleOriginal }: Props) {
  const { colors } = useTheme();
  const when = timeAgo(m.createdAt);

  return (
    <View style={[styles.card, { borderBottomColor: colors.line }]}>
      <Pressable onPress={() => onProfile(m)} accessibilityRole="button" accessibilityLabel={m.displayName + ' profile'}>
        <Avatar uri={m.avatarUrl} name={m.displayName} size={44} />
      </Pressable>

      <View style={{ flex: 1 }}>
        <View style={styles.head}>
          <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>{m.displayName}</Text>
          {m.verified && <VerifiedBadge />}
          <Text numberOfLines={1} style={[styles.meta, { color: colors.mute }]}>@{m.handle}{when ? ' · ' + when : ''}</Text>
          <Pressable onPress={() => onMore(m)} hitSlop={10} accessibilityRole="button" accessibilityLabel="More options" style={styles.more}>
            <Ionicons name="ellipsis-horizontal" size={18} color={colors.mute} />
          </Pressable>
        </View>

        <Pressable onPress={() => onOpen(m)} accessibilityRole="button" accessibilityLabel="Open post">
          {!!m.text && <Text style={[styles.text, { color: colors.text }]}>{m.text}</Text>}
          {m.translatedFrom ? (
            <View style={styles.tr}>
              <Ionicons name="language" size={13} color={colors.teal} />
              <Text style={{ color: colors.teal, fontSize: 12, fontWeight: '600' }}>Translated from {m.translatedFrom}</Text>
              <Text onPress={() => onToggleOriginal?.(m)} style={{ color: colors.mute, fontSize: 12, fontWeight: '600' }}>{showOriginal ? 'Show translation' : 'Show original'}</Text>
            </View>
          ) : null}

          {m.kind !== 'text' && m.kind !== 'poll' && (
            <View style={[styles.media, { backgroundColor: colors.panel2 }]}>
              {m.mediaUrl ? (
                <Image source={{ uri: m.mediaUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              ) : (
                <LinearGradient colors={['#7A2A6B', '#E8921F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              )}
              {m.kind === 'video' && (
                <>
                  <View style={styles.play}><Ionicons name="play" size={20} color="#15151B" style={{ marginLeft: 2 }} /></View>
                  {!!m.durationSec && <View style={styles.dur}><Text style={styles.durText}>{mmss(m.durationSec)}</Text></View>}
                </>
              )}
              {m.mediaCount > 1 && <View style={styles.dur}><Text style={styles.durText}>1/{m.mediaCount}</Text></View>}
            </View>
          )}
        </Pressable>

        <View style={styles.actions}>
          <Action icon="chatbubble-outline" label={compact(m.comments)} color={colors.mute} onPress={() => onComments(m)} a11y="Comments" />
          <Action icon="heart-outline" label={compact(m.likes)} color={colors.mute} onPress={() => onLike(m)} a11y="Like" />
          <Action icon="gift-outline" label={compact(m.gifts)} color={colors.gold} onPress={() => onGift(m)} a11y="Send a Gift" />
          <View style={{ flex: 1 }} />
          <Action icon={m.saved ? 'bookmark' : 'bookmark-outline'} color={m.saved ? colors.gold : colors.mute} onPress={() => onSave(m)} a11y="Save" />
          <Action icon="share-outline" color={colors.mute} onPress={() => onShare(m)} a11y="Share" />
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 24 },
  name: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  meta: { fontSize: 13, fontWeight: '500', flexShrink: 1 },
  more: { marginLeft: 'auto', width: 32, height: 32, alignItems: 'flex-end', justifyContent: 'center' },
  text: { fontSize: 15.5, lineHeight: 22, fontWeight: '500', marginTop: 4 },
  tr: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  media: { marginTop: 10, borderRadius: 16, overflow: 'hidden', aspectRatio: 1.45, alignItems: 'center', justifyContent: 'center' },
  play: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  dur: { position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(12,13,18,0.62)', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 3 },
  durText: { color: '#fff', fontSize: 11.5, fontWeight: '700', fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, marginLeft: -6 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 36, minWidth: 40, paddingHorizontal: 6 },
  actionText: { fontSize: 12.5, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
