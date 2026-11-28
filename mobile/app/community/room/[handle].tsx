/** Community chat room - mockup 07. Fans chat, translate, see pinned notes, polls and gift moments.
 * Rules: gifts never change who gets heard; teens see a calmer room (safe mode); no autoplay, no infinite auto-refresh. */
import { useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { useTheme } from '@/components/ThemeProvider';
import { Initials, Badge } from '@/components/studio/Kit2';
import { Loading, Failed } from '@/components/studio/Kit';
import { EmptyState } from '@/components/ui';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

type Msg = {
  id: string; kind?: 'text' | 'gift' | 'poll'; author?: string; level?: string; role?: string; text?: string; translated?: string;
  at?: string; mine?: boolean; poll?: { question: string; options: { label: string; pct: number }[] };
};

const hhmm = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }) : '');

export default function CommunityRoom() {
  const { colors } = useTheme(); const router = useRouter();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  // TODO(api): { name, fans, online, safeMode, slowModeSeconds, pinned:{by,text}, messages:[{id,kind,author,level,role,text,translated,at,mine,poll}] }
  const q = useApi<any>(`/api/communities/${handle}/room`);
  const [draft, setDraft] = useState(''); const [busy, setBusy] = useState(false);
  const [extra, setExtra] = useState<Msg[]>([]);
  const list = useRef<FlatList<Msg>>(null);
  const d = q.data || {};
  const msgs: Msg[] = [...(d.messages || []), ...extra];

  async function send() {
    const text = draft.trim(); if (!text || busy) return;
    setBusy(true);
    const r = await act(`/api/communities/${handle}/room/messages`, 'POST', { text }, 'Message'); // TODO(api)
    setBusy(false);
    if (r !== undefined) { setDraft(''); setExtra((e) => [...e, { id: 'local-' + Date.now(), kind: 'text', text, mine: true, at: new Date().toISOString() }]); setTimeout(() => list.current?.scrollToEnd({ animated: true }), 60); }
  }
  const more = () => Alert.alert(d.name || 'Room', undefined, [
    { text: 'Translate settings', onPress: () => router.push('/auto-translate' as any) },
    { text: 'Community rules', onPress: () => router.push('/rivalries/conduct' as any) },
    { text: 'Cancel', style: 'cancel' },
  ]);
  const report = (m: Msg) => router.push({ pathname: '/report-comment', params: { id: m.id, author: m.author || '', text: m.text || '', room: String(handle) } } as any);

  function Bubble({ m }: { m: Msg }) {
    if (m.kind === 'gift') return <View style={{ alignSelf: 'center', paddingHorizontal: 16, minHeight: 38, justifyContent: 'center', borderRadius: 19, backgroundColor: colors.gold + '1F', marginVertical: 6 }}><Text style={{ color: colors.gold, fontWeight: '700', fontSize: 14 }}>{m.text}</Text></View>;
    if (m.kind === 'poll' && m.poll) return (
      <View style={{ alignSelf: 'flex-start', width: '78%', padding: 14, borderRadius: 20, backgroundColor: colors.panel, marginVertical: 5 }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16, lineHeight: 22 }}>{m.poll.question}</Text>
        {m.poll.options.map((o) => (
          <View key={o.label} accessible accessibilityLabel={`${o.label}, ${o.pct} percent`} style={{ height: 44, borderRadius: 12, backgroundColor: colors.ink, marginTop: 8, overflow: 'hidden', justifyContent: 'center' }}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, Math.max(0, o.pct))}%`, backgroundColor: colors.teal + '44' }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14 }}><Text style={{ color: colors.text, fontWeight: '600' }}>{o.label}</Text><Text style={{ color: colors.text, fontWeight: '800' }}>{o.pct}%</Text></View>
          </View>))}
      </View>);
    const fav = m.role === 'favorite';
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, justifyContent: m.mine ? 'flex-end' : 'flex-start', marginVertical: 5 }}>
        {!m.mine && <Initials name={m.author || '?'} size={34} />}
        <Pressable onLongPress={m.mine ? undefined : () => report(m)} delayLongPress={350} accessibilityRole="button" accessibilityHint={m.mine ? undefined : 'Long press to report this message'} accessibilityLabel={`${m.author || 'You'}: ${m.text}`}
          style={{ maxWidth: '78%', padding: 12, borderRadius: 20, backgroundColor: m.mine ? colors.teal + '33' : colors.panel, borderWidth: fav ? 1.5 : 0, borderColor: colors.teal }}>
          {!m.mine && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <Text style={{ color: fav ? colors.teal : colors.violet, fontWeight: '800', fontSize: 15 }}>{m.author}</Text>
            {!!m.level && <Badge label={m.level} tone="violet" />}{fav && <Badge label="Favorite" tone="teal" />}
          </View>}
          <Text style={{ color: colors.text, fontSize: 16, lineHeight: 22 }}>{m.text}</Text>
          {!!m.translated && <Text style={{ color: colors.teal, fontSize: 14, fontWeight: '600', marginTop: 4 }}>Translated: {m.translated}</Text>}
          <Text style={{ color: colors.mute, fontSize: 12, alignSelf: 'flex-end', marginTop: 4 }}>{hhmm(m.at)}</Text>
        </Pressable>
      </View>);
  }

  return (
    <Screen scroll={false} padded={false} enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, minHeight: 60, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="chevron-back" size={24} color={colors.text} /></Pressable>
          <Initials name={d.name || String(handle)} size={40} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} accessibilityRole="header" style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{d.name || 'Community room'}</Text>
            {(d.fans != null || d.online != null) && <Text style={{ color: colors.teal, fontSize: 13, fontWeight: '600' }}>{[d.fans != null ? `${Number(d.fans).toLocaleString()} fans` : '', d.online != null ? `${d.online} online` : ''].filter(Boolean).join(' · ')}</Text>}
          </View>
          <Pressable onPress={() => router.push('/auto-translate' as any)} accessibilityRole="button" accessibilityLabel="Translation settings" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="globe-outline" size={24} color={colors.text} /></Pressable>
          <Pressable onPress={more} accessibilityRole="button" accessibilityLabel="More" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="ellipsis-horizontal" size={22} color={colors.text} /></Pressable>
        </View>

        {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
          <FlatList ref={list} data={msgs} keyExtractor={(m) => m.id} contentContainerStyle={{ paddingHorizontal: 18, paddingVertical: 12, flexGrow: 1 }}
            onRefresh={q.reload} refreshing={q.loading} keyboardShouldPersistTaps="handled"
            ListHeaderComponent={d.pinned?.text ? (
              <View accessible accessibilityLabel={`Pinned by ${d.pinned.by}. ${d.pinned.text}`} style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.panel, borderLeftWidth: 4, borderLeftColor: colors.gold, marginBottom: 10 }}>
                <Ionicons name="pin" size={16} color={colors.gold} style={{ marginTop: 2 }} />
                <View style={{ flex: 1 }}><Text style={{ color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 0.7 }}>PINNED BY {String(d.pinned.by || '').toUpperCase()}</Text><Text style={{ color: colors.text, fontSize: 15, lineHeight: 21, marginTop: 2 }}>{d.pinned.text}</Text></View>
              </View>) : null}
            ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No messages yet" body="Say hello. Be kind to each other here." />}
            renderItem={({ item }) => <Bubble m={item} />} />
        )}

        {!!d.slowModeSeconds && <Text style={{ color: colors.mute, fontSize: 12.5, textAlign: 'center', paddingBottom: 4 }}>Slow mode: one message every {d.slowModeSeconds} seconds.</Text>}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.line }}>
          {!d.safeMode && <Pressable onPress={() => router.push('/compose-moment' as any)} accessibilityRole="button" accessibilityLabel="Add a Moment" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={26} color={colors.gold} /></Pressable>}
          <View style={{ flex: 1, minHeight: 44, borderRadius: 22, backgroundColor: colors.panel2, paddingHorizontal: 16, justifyContent: 'center' }}>
            <TextInput value={draft} onChangeText={setDraft} placeholder="Message the room..." placeholderTextColor={colors.dim} maxLength={500} accessibilityLabel="Message the room" returnKeyType="send" onSubmitEditing={send} style={{ color: colors.text, fontSize: 16, paddingVertical: 10 }} />
          </View>
          {draft.trim() ? (
            <Pressable onPress={send} disabled={busy} accessibilityRole="button" accessibilityLabel="Send message" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="arrow-up" size={22} color={colors.onPrimary} /></Pressable>
          ) : !d.safeMode ? (
            <Pressable onPress={() => router.push(`/favorite/${handle}` as any)} accessibilityRole="button" accessibilityLabel="Send a Gift" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift-outline" size={22} color={colors.onPrimary} /></Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
