/** Sound and haptics - Rally design (screen 262) */
import { Alert, Text, View } from 'react-native';
import { Page, Group, ToggleRow, Row, Cap } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useMotionPrefs } from '@/lib/motionPrefs';

const TL: [string, string, boolean][] = [['0.0s', 'Tap sound, light haptic', true], ['0.3s', 'Burst starts, chime', true], ['2.5s', 'Name card appears', true], ['3.0s', 'Fade out', false]];
export default function SoundHaptics() {
  const { colors } = useTheme();
  const { prefs: p, set } = useMotionPrefs();
  const cycle = () => set({ haptics: p.haptics === 'light' ? 'strong' : p.haptics === 'strong' ? 'off' : 'light' });
  const label = p.haptics === 'off' ? 'Off' : p.haptics === 'strong' ? 'Strong' : 'Light';
  return (
    <Page title="Sound and haptics">
      <View style={{ marginTop: 6 }}><Group>
        <ToggleRow icon="pulse-outline" title="Gift sounds" value={p.giftSounds} onChange={(v) => set({ giftSounds: v })} />
        <Row icon="phone-portrait-outline" title="Haptics" value={label} onPress={cycle} />
        <Row icon="moon-outline" title="Quiet hours" value={p.quietOn ? `${p.quietFrom} to ${p.quietTo}` : 'Off'} onPress={() => { set({ quietOn: !p.quietOn }); Alert.alert('Quiet hours', p.quietOn ? 'Quiet hours are off.' : `Sounds and haptics pause from ${p.quietFrom} to ${p.quietTo}.`); }} last />
      </Group></View>
      <Cap>Timeline of a Tier 3 gift</Cap>
      {TL.map(([t, b, done], i) => (
        <View key={t} style={{ flexDirection: 'row', gap: 12, minHeight: 56 }}>
          <View style={{ alignItems: 'center', width: 12 }}><View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: done ? colors.teal : colors.gold, marginTop: 5 }} />{i < TL.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: colors.line }} />}</View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{t}</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{b}</Text></View>
        </View>))}
    </Page>
  );
}
