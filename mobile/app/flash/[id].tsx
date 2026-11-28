/** Flash Moment viewer (24h) - Rally design (screen 233). Reply and Gift. No autoplay loop: ends on close. */
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GiftTray } from '@/components/GiftTray';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function FlashViewer() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/flash/${id}`); // TODO(api): { flash:{ handle, name, hoursLeft, imageUrl, durationSec } }
  const f = q.data?.flash || q.data || {}; const [a, b] = artFor(id);
  const [pct, setPct] = useState(0); const [tray, setTray] = useState(false); const t = useRef<any>(null);
  useEffect(() => { const dur = (f.durationSec || 6) * 1000; const s = Date.now(); t.current = setInterval(() => { const p = Math.min(100, ((Date.now() - s) / dur) * 100); setPct(p); if (p >= 100) { clearInterval(t.current); router.back(); } }, 100); return () => clearInterval(t.current); }, [f.durationSec]);
  useEffect(() => { if (tray) clearInterval(t.current); }, [tray]);
  return (
    <LinearGradient colors={[a, '#0C0D12']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 14 }}>
        <View accessibilityRole="progressbar" style={{ height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', marginTop: 6 }}><View style={{ width: `${pct}%`, height: 3, borderRadius: 2, backgroundColor: '#fff' }} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
          <Initials name={f.name || ''} size={36} /><View style={{ flex: 1 }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{f.name}</Text><Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12.5 }}>Flash{f.hoursLeft != null ? ` · ${f.hoursLeft}h left` : ''}</Text></View>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close" size={26} color="#fff" /></Pressable>
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', gap: 10, paddingBottom: 10 }}>
          <Pressable onPress={() => router.push({ pathname: '/favorite/[handle]', params: { handle: f.handle } } as any)} accessibilityRole="button" style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Reply</Text></Pressable>
          <Pressable onPress={() => setTray(true)} accessibilityRole="button" accessibilityLabel="Send a Gift" style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift-outline" size={24} color="#fff" /></Pressable>
        </View>
      </SafeAreaView>
      {!!f.handle && <GiftTray visible={tray} onClose={() => setTray(false)} handle={f.handle} name={f.name || f.handle} />}
    </LinearGradient>
  );
}
