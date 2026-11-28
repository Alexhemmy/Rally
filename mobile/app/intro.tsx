/** Welcome - Rally design (mockup 09)
 * Three tilted category cards, the Rally lockup, headline and three ways in:
 * Get started (role), I already have an account (log in), Browse without an account (home).
 */
import { Text, View, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '@/components/ui';
import { RallyLockup } from '@/components/RallyMark';
import { useTheme } from '@/components/ThemeProvider';
import { useLayout } from '@/constants/theme';

const CARDS = [
  { key: 'gospel', label: 'Gospel', colors: ['#7A2A6B', '#E0A23A'] as [string, string], x: 22, y: 12, w: 160, h: 230, rot: '-9deg', top: true },
  { key: 'afro', label: 'Afrobeats', colors: ['#2A4FE0', '#8B7BFF'] as [string, string], x: 202, y: 0, w: 160, h: 210, rot: '8deg', top: true },
  { key: 'comedy', label: 'Comedy', colors: ['#C8400E', '#FF5468'] as [string, string], x: 122, y: 118, w: 150, h: 210, rot: '-1.5deg', top: false },
];

export default function Welcome() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const { horizontalPad, contentMax, isTablet } = useLayout();
  // Cards are drawn on a 390 pt stage and scaled to the phone width
  const s = Math.min(Math.max(width / 390, 0.8), 1.2);
  const stageH = 350 * s;

  const bg: [string, string, string] = isDark ? ['#4A2E22', '#0F0F16', '#33192A'] : ['#F3DCC4', '#F6F4EF', '#F2D3D8'];

  return (
    <LinearGradient colors={bg} locations={[0, 0.6, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ flex: 1, width: '100%', maxWidth: isTablet ? contentMax : undefined, paddingHorizontal: horizontalPad }}>
            {/* Card stack */}
            <View style={{ flex: 1, minHeight: stageH * 0.7, justifyContent: 'flex-end' }}>
              <View style={{ height: stageH, width: 390 * s, alignSelf: 'center', marginLeft: 0 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {[CARDS[0], CARDS[1], CARDS[2]].map((c) => (
                  <LinearGradient
                    key={c.key}
                    colors={c.colors}
                    start={{ x: 0.2, y: 0 }}
                    end={{ x: 0.8, y: 1 }}
                    style={[
                      styles.card,
                      { left: (c.x - 18) * s, top: c.y * s, width: c.w * s, height: c.h * s, borderRadius: 30 * s, transform: [{ rotate: c.rot }] },
                      c.key === 'comedy' && { zIndex: 2 },
                    ]}
                  >
                    <Text style={[styles.cardLabel, c.key === 'comedy' ? { position: 'absolute', left: 14 * s, bottom: 18 * s } : { position: 'absolute', left: 16 * s, top: 24 * s }]}>{c.label}</Text>
                  </LinearGradient>
                ))}
                <LinearGradient colors={['#FFB429', '#FF8A1F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.gift, { right: 6 * s, top: -6 * s, width: 50 * s, height: 50 * s, borderRadius: 16 * s }]}>
                  <Ionicons name="gift-outline" size={26 * s} color="#2A1700" />
                </LinearGradient>
              </View>
            </View>

            {/* Brand and promise */}
            <View style={{ marginTop: 22 }}>
              <RallyLockup size={26} />
              <Text style={[styles.h1, { color: colors.text }]} accessibilityRole="header">Show up for the people you love.</Text>
              <Text style={[styles.sub, { color: colors.mute }]}>Send Gifts, join the room and get seen. Every Favorite, in every language.</Text>
            </View>

            {/* Actions */}
            <View style={{ marginTop: 34, gap: 10 }}>
              <GradientButton label="Get started" fullWidth onPress={() => router.push('/role' as any)} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="I already have an account"
                onPress={() => router.push('/login' as any)}
                style={({ pressed }) => [styles.outline, { borderColor: colors.line, backgroundColor: pressed ? colors.panel2 : isDark ? 'rgba(12,13,18,0.35)' : 'rgba(255,255,255,0.6)' }]}
              >
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>I already have an account</Text>
              </Pressable>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Browse Favorites without an account"
                onPress={() => router.replace('/home' as any)}
                style={styles.browse}
              >
                <Text style={{ color: colors.mute, fontSize: 15, fontWeight: '500' }}>Browse Favorites without an account</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
  cardLabel: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  gift: { position: 'absolute', alignItems: 'center', justifyContent: 'center', zIndex: 3, transform: [{ rotate: '9deg' }] },
  h1: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.8, marginTop: 14 },
  sub: { fontSize: 15.5, lineHeight: 21, fontWeight: '500', marginTop: 12, maxWidth: 340 },
  outline: { height: 54, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  browse: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
