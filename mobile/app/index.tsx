/** Splash - Rally design (screen 63)
 * App entry. Signed-out visitors see the brand, then the intro tour.
 * Signed-in users go straight to the tabs.
 */
import { useEffect } from 'react';
import { Text, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RallyLockup } from '@/components/RallyMark';
import { useTheme } from '@/components/ThemeProvider';
import { useSession } from '@/components/SessionProvider';

export default function Splash() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { session, loading } = useSession();
  const { width } = useWindowDimensions();

  // 1x on a 390pt phone, clamped for small phones and tablets
  const s = Math.min(Math.max(width / 390, 0.85), 1.3);

  // Wait for the stored session to load, then route. Brand shows for at least 1.8 s when signed out.
  useEffect(() => {
    if (loading) return;
    const t = setTimeout(() => {
      router.replace((session ? '/home' : '/intro') as any);
    }, session ? 100 : 1800);
    return () => clearTimeout(t);
  }, [loading, session]);

  const glow = isDark ? 'rgba(255,180,41,0.30)' : 'rgba(232,146,10,0.20)';

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.ink }]}>
      {/* Soft radial glow behind the logo */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="48%" rx="55%" ry="32%">
            <Stop offset="0" stopColor={glow} />
            <Stop offset="1" stopColor={glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#glow)" />
      </Svg>

      {/* The block sits slightly above true centre, as in the design */}
      <View style={[styles.center, { marginTop: -60 * s }]}>
        <RallyLockup size={Math.round(44 * s)} />
        <Text style={[styles.tag, { color: colors.mute, fontSize: Math.round(15 * s), marginTop: Math.round(14 * s) }]}>
          Show up for the people you love
        </Text>
      </View>

      <Text style={[styles.version, { color: colors.dim }]}>Version 1.0</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tag: { fontWeight: '600', textAlign: 'center' },
  version: {
    position: 'absolute', left: 0, right: 0, bottom: 70,
    fontSize: 12, fontWeight: '600', textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
