/** Watching live - Rally design (screens 129, 130): HUD, chat, Gift, Ask to join, comment moderation sheet.
 * Video playback needs a live-video SDK (TODO(stream)); join/gift/leaderboard use the existing endpoints.
 */
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheet } from '@/components/BottomSheet';
import { GiftTray } from '@/components/GiftTray';
import { GradientButton, Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api, getToken } from '@/lib/api';
import { artFor } from '@/lib/art';
import { mmss } from '@/lib/moments';

type Msg = { id: string; user: string; userId?: string; text: string; at?: string };

export default function WatchLive() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [s, setS] = useState<any>({}); const [chat, setChat] = useState<Msg[]>([]); const [text, setText] = useState('');
  const [sec, setSec] = useState(0); const [gift, setGift] = useState(false); const [join, setJoin] = useState(false); const [mod, setMod] = useState<Msg | null>(null);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => { if (getToken()) api(`/api/live/${id}/join`, { method: 'POST' }).catch(() => {}); api<any>('/api/auth/me').then((r) => { const u = r.user || r; setIsHost(!!u?.favoriteProfile?.id && u.favoriteProfile.id === s.favoriteId); }).catch(() => {}); }, [id, s.favoriteId]);
  useEffect(() => { const t = setInterval(() => setSec((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  const pull = useCallback(async () => {
    try {
      const r = await api<any>(`/api/live/${id}`, { skipAuth: true }); const x = r.session || r; setS(x); if (x.chat) setChat(x.chat); // TODO(api): chat
      if (x.status === 'ended') router.replace('/live/over/' + id as any);
    } catch { /* keep last */ }
  }, [id]);
  useEffect(() => { pull(); const t = setInterval(pull, 4000); return () => clearInterval(t); }, [pull]);

  async function say() { const t = text.trim(); if (!t) return; setText(''); setChat((c) => [...c, { id: 'l' + Date.now(), user: 'You', text: t }]); api(`/api/live/${id}/chat`, { method: 'POST', body: JSON.stringify({ text: t }) }).catch(() => {}); } // TODO(api)
  async function act(a: 'hide' | 'mute' | 'remove' | 'report') {
    if (!mod) return; const m = mod; setMod(null);
    try { await api(`/api/live/${id}/chat/${m.id}/${a}`, { method: 'POST' }); if (a !== 'mute') setChat((c) => c.filter((x) => x.id !== m.id)); if (a === 'report') Alert.alert('Reported', 'Thank you. Rally will review this.'); } catch (e: any) { Alert.alert('Could not update', e.message || ''); } // TODO(api)
  }
  async function raise() { setJoin(false); try { await api(`/api/live/${id}/raise-hand`, { method: 'POST' }); Alert.alert('Hand raised', 'You will be notified if the host accepts.'); } catch (e: any) { Alert.alert('Ask to join', e.message || 'Could not send.'); } } // TODO(api)
  const pill = { height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.45)', flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <LinearGradient colors={[artFor(id)[0], '#0C0D12']} style={{ position: 'absolute', inset: 0 } as any} />
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 44 }}>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Leave"><Ionicons name="chevron-down" size={26} color="#fff" /></Pressable>
          <View style={[pill, { backgroundColor: colors.coral }]}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>LIVE</Text></View>
          <View style={pill}><Ionicons name="eye-outline" size={14} color="#fff" /><Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>{(s.viewerCount ?? 0).toLocaleString()}</Text></View>
          <View style={pill}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>{mmss(sec)}</Text></View>
          <View style={{ flex: 1 }} />
          <Pressable onPress={() => router.push('/support' as any)} hitSlop={10} accessibilityLabel="Report"><Ionicons name="flag-outline" size={20} color="#fff" /></Pressable>
        </View>
        <Text numberOfLines={1} style={{ color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 6 }}>{s.title}</Text>
        <View style={{ flex: 1 }} />
        <FlatList data={chat.slice(-30)} keyExtractor={(m) => m.id} style={{ maxHeight: 190, flexGrow: 0 }} contentContainerStyle={{ gap: 6 }}
          renderItem={({ item }) => <Pressable onLongPress={() => setMod(item)} onPress={() => setMod(item)} accessibilityRole="button" accessibilityLabel={`${item.user}: ${item.text}. Options`} style={{ alignSelf: 'flex-start', maxWidth: '85%', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.5)' }}><Text style={{ color: '#fff', fontSize: 14 }}><Text style={{ fontWeight: '800' }}>{item.user}  </Text>{item.text}</Text></Pressable>} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 }}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={say} returnKeyType="send" placeholder="Say something kind" placeholderTextColor="rgba(255,255,255,0.55)" accessibilityLabel="Chat message" style={{ flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, color: '#fff', backgroundColor: 'rgba(255,255,255,0.14)', fontSize: 15 }} />
          <Pressable onPress={() => setJoin(true)} accessibilityRole="button" accessibilityLabel="Ask to join" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="hand-left-outline" size={20} color="#fff" /></Pressable>
          <Pressable onPress={() => (getToken() ? setGift(true) : router.push('/login' as any))} accessibilityRole="button" accessibilityLabel="Send a Gift" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift" size={21} color={colors.onPrimary} /></Pressable>
        </View>
      </SafeAreaView>

      <GiftTray visible={gift} onClose={() => setGift(false)} handle={s.hostHandle || ''} name={s.hostName || 'the host'} context={s.title ? 'During ' + s.title : undefined} />

      <BottomSheet visible={join} onClose={() => setJoin(false)}>
        <View style={{ alignItems: 'center', paddingHorizontal: 18, paddingBottom: 10 }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="people-outline" size={34} color={colors.gold} /></View>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 12 }}>Ask to join {(s.hostName || 'the host').split(' ')[0]} on stage</Text>
          <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6 }}>They will see your name and can accept. You will be on camera and mic when you join.</Text>
          <View style={{ width: '100%', marginTop: 16 }}><GradientButton label="Raise hand" onPress={raise} fullWidth /></View>
          <Pressable onPress={() => setJoin(false)} accessibilityRole="button" style={{ height: 44, justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>Not now</Text></Pressable>
        </View>
      </BottomSheet>

      <BottomSheet visible={!!mod} onClose={() => setMod(null)}>
        {mod && (
          <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Avatar name={mod.user} size={38} /><View><Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>{mod.user}</Text>{!!mod.at && <Text style={{ color: colors.mute, fontSize: 12.5 }}>{mod.at}</Text>}</View></View>
            <Text style={{ color: colors.mute, fontSize: 15, fontStyle: 'italic', marginVertical: 12 }}>“{mod.text}”</Text>
            {(isHost ? [['eye-off-outline', 'Hide this comment', 'hide'], ['time-outline', 'Mute for 10 minutes', 'mute'], ['remove-circle-outline', 'Remove from live', 'remove']] : [['eye-off-outline', 'Hide this comment for me', 'hide']]).map(([ic, l, a]) => (
              <Pressable key={a} onPress={() => act(a as any)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, height: 52 }}><Ionicons name={ic as any} size={22} color={colors.text} /><Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{l}</Text></Pressable>))}
            <Pressable onPress={() => act('report')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, height: 52 }}><Ionicons name="flag-outline" size={22} color={colors.coral} /><Text style={{ color: colors.coral, fontSize: 16, fontWeight: '600' }}>Report to Rally</Text></Pressable>
          </View>
        )}
      </BottomSheet>
    </View>
  );
}
