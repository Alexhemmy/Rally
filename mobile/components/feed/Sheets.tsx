/** Feed sheets - Post Options (76), Share (77), Save to Collection (78), Not Interested (79) */
import { useEffect, useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton, Note } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { MomentView } from '@/lib/moments';

const link = (m: MomentView) => `https://rally.app/moments/${m.id}`;

/* ───────────── Post options ───────────── */
function OptRow({ icon, label, value, danger, onPress }: { icon: any; label: string; value?: string; danger?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const c = danger ? colors.coral : colors.text;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.opt, { borderBottomColor: colors.line }, pressed && { backgroundColor: colors.panel2 }]}>
      <Ionicons name={icon} size={21} color={danger ? colors.coral : colors.mute} />
      <Text style={{ flex: 1, color: c, fontSize: 15.5, fontWeight: '600' }}>{label}</Text>
      {value ? <Text style={{ color: colors.mute, fontSize: 13 }}>{value}</Text> : null}
    </Pressable>
  );
}

export function PostOptionsSheet({ m, onClose, onSave, onTranslate, onShare, onWhy, onNotInterested, onMute, onReport, onDelete, langLabel = 'Your language' }: {
  m: MomentView | null; onClose: () => void; onSave: () => void; onTranslate: () => void; onShare: () => void;
  onWhy: () => void; onNotInterested: () => void; onMute: () => void; onReport: () => void; onDelete?: () => void; langLabel?: string;
}) {
  const { colors } = useTheme();
  if (!m) return null;
  const run = (f: () => void) => () => { onClose(); setTimeout(f, 220); };
  return (
    <BottomSheet visible onClose={onClose}>
      <Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '600', marginBottom: 6 }} numberOfLines={1}>{m.displayName} · {m.title || m.text}</Text>
      <OptRow icon="bookmark-outline" label="Save to Collection" onPress={run(onSave)} />
      <OptRow icon="language" label="Translate" value={langLabel} onPress={run(onTranslate)} />
      <OptRow icon="link-outline" label="Copy link" onPress={async () => { await Clipboard.setStringAsync(link(m)); onClose(); }} />
      <OptRow icon="sparkles-outline" label="Why am I seeing this" onPress={run(onWhy)} />
      <OptRow icon="eye-off-outline" label="Not interested" onPress={run(onNotInterested)} />
      <OptRow icon="volume-mute-outline" label={`Mute ${m.displayName.split(' ')[0]}`} onPress={run(onMute)} />
      {onDelete ? <OptRow icon="trash-outline" label="Delete post" danger onPress={run(onDelete)} /> : <OptRow icon="flag-outline" label="Report" danger onPress={run(onReport)} />}
    </BottomSheet>
  );
}

/* ───────────── Share ───────────── */
function ShareTile({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: colors.panel2, borderColor: colors.line }]}>
        <Ionicons name={icon} size={22} color={colors.text} />
      </View>
      <Text style={{ color: colors.mute, fontSize: 11.5, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

export function ShareSheet({ m, onClose }: { m: MomentView | null; onClose: () => void }) {
  const { colors } = useTheme();
  const [copied, setCopied] = useState(false);
  if (!m) return null;
  const msg = `${m.title || m.text}\n${link(m)}`;
  return (
    <BottomSheet visible onClose={onClose}>
      <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800', marginBottom: 14 }}>Share</Text>
      <Text style={styles.cap}>SHARE OUTSIDE RALLY</Text>
      <View style={styles.tiles}>
        <ShareTile icon={copied ? 'checkmark' : 'link-outline'} label={copied ? 'Copied' : 'Copy link'} onPress={async () => { await Clipboard.setStringAsync(link(m)); setCopied(true); }} />
        {/* TODO(api): render a share image card server-side; until then this uses the system share sheet */}
        <ShareTile icon="image-outline" label={'Image\ncard'} onPress={() => Share.share({ message: msg })} />
        <ShareTile icon="mail-outline" label="Email" onPress={() => Linking.openURL(`mailto:?subject=${encodeURIComponent('On Rally: ' + (m.displayName))}&body=${encodeURIComponent(msg)}`)} />
        <ShareTile icon="share-outline" label="More" onPress={() => Share.share({ message: msg })} />
      </View>
      <Note>Shared links open a preview for people without an account.</Note>
    </BottomSheet>
  );
}

/* ───────────── Save to collection ───────────── */
type Collection = { id: string; title: string; isPublic?: boolean; itemCount?: number; _count?: { items?: number } };

export function SaveSheet({ m, onClose, onSaved }: { m: MomentView | null; onClose: () => void; onSaved: (collectionId: string) => void }) {
  const { colors } = useTheme();
  const [list, setList] = useState<Collection[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!m) return;
    api<{ collections: Collection[] }>('/api/collections/me').then((r) => setList(r.collections || [])).catch(() => setList([]));
  }, [m?.id]);

  if (!m) return null;

  async function done() {
    if (!picked || !m) return;
    setBusy(true);
    try {
      // TODO(api): add-item endpoint name is assumed
      await api(`/api/collections/${picked}/items`, { method: 'POST', body: JSON.stringify({ momentId: m.id }) });
      onSaved(picked);
      onClose();
    } catch {
      setBusy(false);
    }
  }
  async function create() {
    setCreating(true);
    try {
      await api('/api/collections', { method: 'POST', body: JSON.stringify({ title: 'Saved ' + ((list?.length ?? 0) + 1), isPublic: false }) });
      const r = await api<{ collections: Collection[] }>('/api/collections/me');
      setList(r.collections || []);
    } finally { setCreating(false); }
  }

  return (
    <BottomSheet visible onClose={onClose}>
      <View style={styles.saveHead}>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>Save to</Text>
        <Pressable onPress={create} hitSlop={10} accessibilityRole="button">
          {creating ? <ActivityIndicator color={colors.gold} /> : <Text style={{ color: colors.gold, fontWeight: '700', fontSize: 14 }}>New</Text>}
        </Pressable>
      </View>
      {list === null ? <ActivityIndicator color={colors.gold} style={{ margin: 24 }} /> : list.length === 0 ? (
        <Text style={{ color: colors.mute, fontSize: 14, paddingVertical: 20, textAlign: 'center' }}>No collections yet. Tap New to make one.</Text>
      ) : list.map((c) => {
        const on = picked === c.id;
        const n = c.itemCount ?? c._count?.items ?? 0;
        return (
          <Pressable key={c.id} onPress={() => setPicked(c.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={styles.colRow}>
            <View style={[styles.thumb, { backgroundColor: colors.panel2 }]}><Ionicons name="albums-outline" size={22} color={colors.gold} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{c.title}</Text>
              <Text style={{ color: colors.mute, fontSize: 12.5 }}>{n} saved{c.isPublic === false ? ' · Private' : ''}</Text>
            </View>
            <View style={[styles.radio, { borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold : 'transparent' }]}>
              {on && <Ionicons name="checkmark" size={14} color={colors.onPrimary} />}
            </View>
          </Pressable>
        );
      })}
      <View style={{ marginTop: 10 }}>
        <GradientButton label="Done" fullWidth disabled={!picked} loading={busy} onPress={done} />
      </View>
    </BottomSheet>
  );
}

/* ───────────── Not interested ───────────── */
const REASONS = ['Not my style', 'Too much of this', 'Already seen it', 'Wrong language', 'Something else'];

export function NotInterestedSheet({ m, onClose, onDone }: { m: MomentView | null; onClose: () => void; onDone: (reason: string | null, muteDays?: number) => void }) {
  const { colors } = useTheme();
  const [reason, setReason] = useState<string | null>(null);
  if (!m) return null;
  return (
    <BottomSheet visible onClose={onClose}>
      <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>We will show less like this</Text>
      <Text style={{ color: colors.mute, fontSize: 13.5, lineHeight: 19, marginTop: 6, marginBottom: 14 }}>
        Tell us why so your feed gets better. This never affects the Favorite's rank.
      </Text>
      <View style={styles.chips}>
        {REASONS.map((r) => {
          const on = reason === r;
          return (
            <Pressable key={r} onPress={() => setReason(r)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={[styles.chip, { backgroundColor: colors.panel2, borderColor: on ? colors.gold : 'transparent' }]}>
              <Text style={{ color: on ? colors.text : colors.mute, fontSize: 13, fontWeight: '600' }}>{r}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ marginTop: 14, gap: 10 }}>
        <GradientButton label={`Mute ${m.displayName.split(' ')[0]} for 30 days`} variant="secondary" fullWidth onPress={() => onDone(reason, 30)} />
        <GradientButton label="Done" fullWidth onPress={() => onDone(reason)} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52, paddingHorizontal: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  cap: { color: '#9CA1B4', fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginBottom: 12 },
  tiles: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  tile: { width: 74, alignItems: 'center', gap: 7 },
  tileIcon: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  saveHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, minHeight: 36 },
  colRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8, minHeight: 60 },
  thumb: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 99, borderWidth: 1.5 },
});
