/** Your Moment is live - Rally design (screen 123) */
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { artFor } from '@/lib/art';

export default function MomentLive() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <HeroTile icon="checkmark" tone="teal" />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>Your Moment is live</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>Fans who follow you will see it first. It can also appear in For you.</Text>
        <LinearGradient colors={artFor(id)} style={{ width: 120, height: 200, borderRadius: 16, marginTop: 26 }} />
      </View>
      <Footer label="View Moment" onPress={() => id ? router.replace('/moments/' + id as any) : router.replace('/home' as any)} link="Post another" onLink={() => router.replace('/record' as any)} />
    </Screen>
  );
}
