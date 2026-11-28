/** Live directory - Rally design (screen 127): chips, live grid, Starting soon. */
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeProvider';
import { Avatar, GradientButton } from '@/components/ui';
import { api, getToken } from '@/lib/api';
import { artFor } from '@/lib/art';
import { compact } from '@/lib/moments';
import { Ionicons } from '@expo/vector-icons';

type S = { id: string; title: string; status: string; viewerCount: number; favoriteId?: string; hostName?: string; hostHandle?: string; category?: string; startsAt?: string; remind?: boolean };
const CHIPS = ['For you', 'Gospel', 'Comedy', 'Music'];

export default function LiveDirectory() {
  const { colors } = useTheme();
  const router = useRouter();
  const [all, setAll] = useState<S[]>([]); const [chip, setChip] = useState('For you'); const [busy, setBusy] = useState(false);
  const [reminded, setReminded] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setBusy(true);
    try { const r = await api<{ sessions: S[] }>('/api/live', { skipAuth: true }); setAll(r.sessions || []); } catch { setAll([]); } finally { setBusy(false); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const live = all.filter((s) => s.status === 'live' && (chip === 'For you' || (s.category || '').toLowerCase() === chip.toLowerCase()));
  const soon = all.filter((s) => s.status === 'scheduled');
  function remind(s: S) {
    if (!getToken()) { router.push('/login' as any); return; }
    setReminded((r) => ({ ...r, [s.id]: true }));
    api(`/api/live/${s.id}/remind`, { method: 'POST' }).catch(() => setReminded((r) => ({ ...r, [s.id]: false }))); // TODO(api)
  }

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.ink }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, height: 44 }}>
        <Pressable onPress={() => router.replace('/home' as any)}><Text style={{ color: colors.mute, fontSize: 16, fontWeight: '600' }}>Following</Text></Pressable>
        <Pressable onPress={() => router.replace('/feed' as any)}><Text style={{ color: colors.mute, fontSize: 16, fontWeight: '600' }}>Rising</Text></Pressable>
        <View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Live</Text><View style={{ height: 3, borderRadius: 2, backgroundColor: colors.gold, marginTop: 3 }} /></View>
        <Pressable onPress={() => router.push('/live/scheduled' as any)} accessibilityLabel="Scheduled" hitSlop={8}><Ionicons name="calendar-outline" size={20} color={colors.text} /></Pressable>
      </View>
      <FlatList
        data={live} numColumns={2} keyExtractor={(s) => s.id} columnWrapperStyle={{ gap: 10 }} contentContainerStyle={{ padding: 18, gap: 10, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={busy} onRefresh={load} tintColor={colors.gold} />}
        ListHeaderComponent={<View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>{CHIPS.map((c) => { const on = chip === c; return <Pressable key={c} onPress={() => setChip(c)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center', borderWidth: 1.5, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '1A' : colors.panel2 }}><Text style={{ color: on ? colors.gold : colors.mute, fontSize: 13.5, fontWeight: '700' }}>{c}</Text></Pressable>; })}</View>}
        ListEmptyComponent={<Text style={{ color: colors.mute, textAlign: 'center', marginTop: 40, fontSize: 15 }}>{busy ? 'Loading' : 'Nobody is live right now.'}</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push('/live/watch/' + item.id as any)} accessibilityRole="button" accessibilityLabel={`${item.title}, ${item.viewerCount} watching`} style={{ flex: 1, aspectRatio: 0.8 }}>
            <LinearGradient colors={artFor(item.id)} style={{ flex: 1, borderRadius: 16, padding: 10, justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ backgroundColor: colors.coral, borderRadius: 6, paddingHorizontal: 6, height: 18, justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10, fontWeight: '900' }}>LIVE</Text></View>
                <View style={{ backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 9, paddingHorizontal: 7, height: 18, justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10.5, fontWeight: '700' }}>{compact(item.viewerCount || 0)}</Text></View>
              </View>
              <View><Text numberOfLines={2} style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>{item.title}</Text><Text numberOfLines={1} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>{item.hostName || ''}</Text></View>
            </LinearGradient>
          </Pressable>
        )}
        ListFooterComponent={soon.length ? (
          <View style={{ marginTop: 14 }}>
            <Text style={{ color: colors.mute, fontSize: 11, fontWeight: '700', letterSpacing: 0.7, marginBottom: 8 }}>STARTING SOON</Text>
            {soon.map((s) => (
              <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 }}>
                <Avatar name={s.hostName || s.title} size={40} />
                <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{s.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{s.startsAt ? new Date(s.startsAt).toLocaleString('en-NG', { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : ''}</Text></View>
                <Pressable onPress={() => remind(s)} accessibilityRole="button" style={{ height: 34, paddingHorizontal: 14, borderRadius: 17, justifyContent: 'center', backgroundColor: reminded[s.id] ? colors.panel2 : colors.gold }}><Text style={{ color: reminded[s.id] ? colors.mute : colors.onPrimary, fontSize: 13, fontWeight: '800' }}>{reminded[s.id] ? 'Reminder on' : 'Remind me'}</Text></Pressable>
              </View>))}
          </View>) : null}
      />
    </SafeAreaView>
  );
}
