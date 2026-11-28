/** Goes live soon - Rally design (screen 128) */
import { useEffect, useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Waiting() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/live/${id}`);
  const s = q.data?.session || q.data || {};
  const [left, setLeft] = useState(0); const [on, setOn] = useState(false);
  useEffect(() => { const t = s.startsAt ? new Date(s.startsAt).getTime() : 0; const tick = () => { const d = Math.max(0, Math.floor((t - Date.now()) / 1000)); setLeft(d); if (t && d === 0 && s.status !== 'scheduled') router.replace('/live/watch/' + id as any); }; tick(); const i = setInterval(tick, 1000); return () => clearInterval(i); }, [s.startsAt]);
  const p = (n: number) => String(n).padStart(2, '0');
  const Box = ({ n, l }: { n: number; l: string }) => <View style={{ width: 72, height: 78, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{p(n)}</Text><Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>{l}</Text></View>;
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#3A2350', '#0C0D12']} style={{ position: 'absolute', inset: 0 } as any} />
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 18 }}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={{ height: 44, justifyContent: 'center' }}><Ionicons name="chevron-back" size={26} color="#fff" /></Pressable>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Avatar name={s.hostName || s.title || '?'} size={96} />
          <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 16 }}>{(s.hostName || 'They').split(' ')[0]} goes live soon</Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, marginTop: 4 }}>{s.title}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 26 }} accessibilityLabel={`Starts in ${p(Math.floor(left / 3600))} hours ${p(Math.floor((left % 3600) / 60))} minutes`}><Box n={Math.floor(left / 3600)} l="hr" /><Box n={Math.floor((left % 3600) / 60)} l="min" /><Box n={left % 60} l="sec" /></View>
          {!!s.waitingCount && <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 18 }}>{s.waitingCount} fans are waiting</Text>}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><GradientButton label={on ? 'Reminder on' : 'Remind me'} icon="notifications-outline" onPress={() => { setOn(true); api(`/api/live/${id}/remind`, { method: 'POST' }).catch(() => setOn(false)); }} fullWidth /></View>
          <Pressable onPress={() => Share.share({ message: `${s.title} is going live on Rally` })} accessibilityRole="button" accessibilityLabel="Share" style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="share-outline" size={22} color="#fff" /></Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
