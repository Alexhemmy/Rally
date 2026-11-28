/** Hosting live - Rally design (screen 98)
 * Stream video needs a live-video SDK (TODO(stream)); this screen runs the HUD, chat and controls.
 */
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/Screen';
import { ProgressBar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { mmss } from '@/lib/moments';

export default function HostLive() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sec, setSec] = useState(0);
  const [st, setSt] = useState<any>({});
  const [mic, setMic] = useState(true);

  useEffect(() => { const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    let live = true;
    const pull = () => api<any>(`/api/live/${id}`).then((r) => live && setSt(r.session || r)).catch(() => {}); // TODO(api): viewers, gifts, chat
    pull(); const t = setInterval(pull, 5000);
    return () => { live = false; clearInterval(t); };
  }, [id]);

  function end() {
    Alert.alert('End live?', 'Your session will stop for everyone watching.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End live', style: 'destructive', onPress: async () => { try { await api(`/api/live/${id}/end`, { method: 'POST' }); } catch {} router.replace({ pathname: '/live/ended', params: { id } } as any); } },
    ]);
  }
  const chat: { id: string; text: string }[] = st.chat || [];
  const goal = st.giftGoal, gifts = st.giftCount ?? 0;
  const pill = { height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.45)', flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} padded={false}>
      <LinearGradient colors={['#2B1A3D', '#0C0D12']} style={{ position: 'absolute', inset: 0 } as any} />
      <View style={{ flex: 1, padding: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[pill, { backgroundColor: colors.coral }]}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>LIVE</Text></View>
          <View style={pill}><Ionicons name="eye-outline" size={14} color="#fff" /><Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>{st.viewers ?? 0}</Text></View>
          <View style={pill}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>{mmss(sec)}</Text></View>
          <View style={{ flex: 1 }} />
          <View style={pill}><Ionicons name="gift-outline" size={14} color="#fff" /><Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>{gifts}</Text></View>
        </View>
        {!!goal && (
          <View style={{ marginTop: 12, padding: 12, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.4)' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Goal: {goal.toLocaleString()} Gifts</Text>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{gifts.toLocaleString()}</Text>
            </View>
            <ProgressBar value={Math.min(1, gifts / goal)} />
          </View>
        )}
        <View style={{ flex: 1 }} />
        <ScrollView style={{ maxHeight: 170 }} contentContainerStyle={{ gap: 6 }}>
          {chat.map((m) => <View key={m.id} style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.5)' }}><Text style={{ color: '#fff', fontSize: 14 }}>{m.text}</Text></View>)}
        </ScrollView>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
          <Pressable onPress={() => setMic((m) => !m)} accessibilityRole="button" accessibilityLabel={mic ? 'Mute microphone' : 'Unmute microphone'} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={mic ? 'mic' : 'mic-off'} size={22} color="#fff" /></Pressable>
          <Pressable onPress={end} accessibilityRole="button" style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>End live</Text></Pressable>
        </View>
      </View>
    </Screen>
  );
}
