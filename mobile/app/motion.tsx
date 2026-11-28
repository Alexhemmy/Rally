/** Motion settings - Rally design (screen 260) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Group, ToggleRow, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useMotionPrefs, tierFor } from '@/lib/motionPrefs';
import { useFeedPrefs } from '@/lib/feedPrefs';

export default function MotionSettings() {
  const { colors } = useTheme(); const router = useRouter();
  const { prefs: p, set } = useMotionPrefs(); const feed = useFeedPrefs();
  const demo = tierFor(500, p.simpleGifts || p.reduceMotion);
  return (
    <Page title="Motion settings">
      <View style={{ marginTop: 10 }}><Group>
        <ToggleRow icon="sparkles-outline" title="Reduce motion" value={p.reduceMotion} onChange={(v) => set({ reduceMotion: v, simpleGifts: v ? true : p.simpleGifts, stopAutoplay: v ? true : p.stopAutoplay })} />
        <ToggleRow icon="gift-outline" title="Simple Gift animations" value={p.simpleGifts} onChange={(v) => set({ simpleGifts: v })} />
        <ToggleRow icon="videocam-outline" title="Stop autoplay" value={p.stopAutoplay} onChange={(v) => { set({ stopAutoplay: v }); feed.set({ autoplay: v ? 'off' : 'wifi' }); }} last />
      </Group></View>
      <View style={{ marginTop: 14 }}><Note>With reduced motion on, Gifts show as a still card with a short fade. No shaking, flashing or full-screen bursts.</Note></View>
      <View accessible accessibilityLabel={`Preview: Rose bouquet from Tola. ${demo.body}`} style={{ alignItems: 'center', padding: 22, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 16 }}>
        <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift-outline" size={42} color={colors.onPrimary} /></View>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 12 }}>Rose bouquet from Tola</Text>
        <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 2 }}>{p.simpleGifts || p.reduceMotion ? 'Still card · fades after 2 seconds' : 'Full-screen moment · 4 seconds'}</Text>
      </View>
      <View style={{ marginTop: 14 }}><Group><Row icon="layers-outline" title="Gift motion tiers" onPress={() => router.push('/gift-tiers' as any)} /><Row icon="volume-medium-outline" title="Sound and haptics" onPress={() => router.push('/sound-haptics' as any)} last /></Group></View>
    </Page>
  );
}
