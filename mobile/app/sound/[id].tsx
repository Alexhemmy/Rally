/** Sound - Rally design (screen 126) */
import { FlatList, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Loading, Failed } from '@/components/studio/Kit';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';
import { artFor } from '@/lib/art';

export default function Sound() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/sounds/${id}`); // TODO(api): sound detail + Moments using it
  const s = q.data?.sound || q.data || {};
  const items: any[] = s.moments || [];
  return (
    <Page title="Sound">
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 8 }}>
            <View style={{ width: 76, height: 76, borderRadius: 20, backgroundColor: colors.violet, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="stats-chart" size={32} color="#fff" /></View>
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{s.title}</Text><Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 2 }}>{[s.artist, s.duration].filter(Boolean).join(' · ')}</Text><Text style={{ color: colors.mute, fontSize: 13.5 }}>{s.momentCount != null ? `${Number(s.momentCount).toLocaleString()} Moments` : ''}</Text></View>
          </View>
          <View style={{ marginVertical: 16 }}><GradientButton label="Use this sound" icon="videocam-outline" onPress={() => router.push({ pathname: '/record', params: { sound: id } } as any)} fullWidth /></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {items.map((m) => <Pressable key={m.id} onPress={() => router.push('/moments/' + m.id as any)} accessibilityRole="button" accessibilityLabel={m.title} style={{ width: '48.5%', aspectRatio: 0.8 }}><LinearGradient colors={artFor(m.id)} style={{ flex: 1, borderRadius: 14 }} /></Pressable>)}
          </View>
        </>
      )}
    </Page>
  );
}
