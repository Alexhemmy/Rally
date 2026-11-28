/** Feed and playback - Rally design (screen 87) */
import type { ReactNode } from 'react';
import { Pressable, Switch, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { TopBar, IconWell, Note } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { useFeedPrefs } from '@/lib/feedPrefs';

const AUTOPLAY = { wifi: 'Wi-Fi only', always: 'Always', off: 'Off' } as const;
const NEXT = { wifi: 'always', always: 'off', off: 'wifi' } as const;

export default function FeedSettings() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { prefs, set } = useFeedPrefs();

  function Group({ title, children }: { title: string; children: ReactNode }) {
    return (
      <>
        <Text style={[styles.cap, { color: colors.mute }]}>{title}</Text>
        <View style={{ borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>{children}</View>
      </>
    );
  }
  function Row({ icon, label, value, onPress, toggle, last }: { icon: any; label: string; value?: string; onPress?: () => void; toggle?: { on: boolean; set: (v: boolean) => void }; last?: boolean }) {
    return (
      <Pressable
        disabled={!onPress}
        onPress={() => { impact('selection'); onPress?.(); }}
        accessibilityRole={toggle ? 'switch' : 'button'}
        accessibilityState={toggle ? { checked: toggle.on } : undefined}
        style={({ pressed }) => [styles.row, { borderBottomColor: colors.line, borderBottomWidth: last ? 0 : 1 }, pressed && onPress && { backgroundColor: colors.panel2 }]}
      >
        <IconWell name={icon} />
        <Text style={{ flex: 1, color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{label}</Text>
        {value ? <Text style={{ color: colors.mute, fontSize: 13.5 }}>{value}</Text> : null}
        {toggle ? (
          <Switch value={toggle.on} onValueChange={(v) => { impact('selection'); toggle.set(v); }} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />
        ) : onPress ? <Ionicons name="chevron-forward" size={17} color={colors.dim} /> : null}
      </Pressable>
    );
  }

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <TopBar title="Feed and playback" />
      <Group title="PLAYBACK">
        <Row icon="videocam-outline" label="Autoplay" value={AUTOPLAY[prefs.autoplay]} onPress={() => set({ autoplay: NEXT[prefs.autoplay] })} />
        <Row icon="volume-high-outline" label="Start with sound" toggle={{ on: prefs.sound, set: (v) => set({ sound: v }) }} />
        <Row icon="chatbox-ellipses-outline" label="Captions" toggle={{ on: prefs.captions, set: (v) => set({ captions: v }) }} />
        <Row icon="flame-outline" label="Data saver" toggle={{ on: prefs.dataSaver, set: (v) => set({ dataSaver: v }) }} last />
      </Group>
      <Group title="YOUR FEED">
        <Row icon="time-outline" label="Following in time order" toggle={{ on: prefs.timeOrder, set: (v) => set({ timeOrder: v }) }} />
        <Row icon="globe-outline" label="Translate posts" value="English" onPress={() => router.push('/language' as any)} />
        <Row icon="remove-circle-outline" label="Muted words and accounts" onPress={() => router.push('/security' as any)} />
        <Row icon="shield-checkmark-outline" label="Sensitive content" value={prefs.sensitive === 'less' ? 'Less' : 'Standard'} onPress={() => set({ sensitive: prefs.sensitive === 'less' ? 'standard' : 'less' })} />
        <Row icon="sparkles-outline" label="Personalise my feed" toggle={{ on: prefs.personalise, set: (v) => set({ personalise: v }) }} last />
      </Group>
      <View style={{ marginTop: 16 }}>
        <Note>Personalisation uses your interests and activity. It never uses what you spend.</Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cap: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 16, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingHorizontal: 14 },
});
