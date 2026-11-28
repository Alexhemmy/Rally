/** Cool down - Rally design (screen 145) */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer, Group, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

export default function Cooldown() {
  const { colors } = useTheme();
  const router = useRouter();
  const { until, name } = useLocalSearchParams<{ until?: string; name?: string }>();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const left = Math.max(0, (until ? Number(until) : now + 2 * 3600e3) - now); const h = Math.floor(left / 3600e3), m = Math.floor((left % 3600e3) / 60e3);
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1 }}>
        <View style={{ alignSelf: 'center', marginTop: 28, marginBottom: 22, width: 86, height: 86, borderRadius: 28, backgroundColor: colors.coral + '33', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 40 }}>🔥</Text></View>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' }}>Let us cool things down</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>This Rivalry got heated, so we paused Call-Outs for you{name ? ` and ${name}'s fandom` : ''} for 2 hours.</Text>
        <View style={{ marginTop: 24 }}><Group><Row title="Paused for" value={`${h}h ${String(m).padStart(2, '0')}m`} /><Row title="You can still" value="Watch and vote" last /></Group></View>
        <View style={{ marginTop: 14 }}><Note icon="shield-checkmark-outline" tone="mute">Reports and heated replies trigger this. It does not affect your rank or earnings.</Note></View>
      </View>
      <Footer label="Got it" onPress={() => router.back()} link="Leave this Rivalry" onLink={() => router.replace('/rivalries/settings' as any)} />
    </Screen>
  );
}
