/** How will you use Rally? - Rally design (screen 68)
 * Choose Fan or Favorite. Can be changed later; it only sets the first screens.
 */
import { useState } from 'react';
import { Text, View, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton, TopBar, Note } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

type Role = 'FAN' | 'FAVORITE';

export default function RoleScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [role, setRole] = useState<Role>('FAN');

  const options: { id: Role; title: string; body: string; icon: keyof typeof Ionicons.glyphMap; grad: [string, string] }[] = [
    { id: 'FAN', title: 'I am a fan', body: 'Watch Moments, send Gifts and join communities.', icon: 'heart', grad: ['#FF5468', '#FF8A1F'] },
    { id: 'FAVORITE', title: 'I am a Favorite', body: 'Share your work, grow supporters and earn from Gifts.', icon: 'mic', grad: ['#8B7BFF', '#FF5468'] },
  ];

  return (
    <Screen scroll={false} enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar />
      <Text style={[styles.h1, { color: colors.text }]} accessibilityRole="header">How will you use Rally?</Text>
      <Text style={[styles.sub, { color: colors.mute }]}>You can do both later. This only sets up your first screens.</Text>

      <View style={{ gap: 12 }} accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = role === o.id;
          return (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setRole(o.id)}
              style={[styles.card, { backgroundColor: colors.panel, borderColor: on ? colors.gold : colors.line, borderWidth: on ? 1.5 : 1 }]}
            >
              <LinearGradient colors={o.grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icon}>
                <Ionicons name={o.icon} size={26} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{o.title}</Text>
                <Text style={{ color: colors.mute, fontSize: 12.5, lineHeight: 17, marginTop: 3 }}>{o.body}</Text>
              </View>
              <View style={[styles.radio, { borderColor: on ? colors.gold : colors.line }]}>
                {on && <View style={[styles.radioDot, { backgroundColor: colors.gold }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 16 }}>
        <Note>Favorites are verified before they can cash out. Fans can browse without an account.</Note>
      </View>

      <View style={{ flex: 1 }} />
      <View style={{ paddingBottom: 14 }}>
        <GradientButton label="Continue" fullWidth onPress={() => router.push({ pathname: '/register', params: { role } } as any)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 },
  sub: { fontSize: 15, lineHeight: 21, fontWeight: '500', marginTop: 8, marginBottom: 22 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 20 },
  icon: { width: 54, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
});
