/** Gift sent / held for review - Rally design (screen 170) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

export default function GiftSent() {
  const { colors } = useTheme();
  const router = useRouter();
  const { held, name, gift } = useLocalSearchParams<{ held?: string; name?: string; gift?: string }>();
  const isHeld = held === '1';
  const tone = isHeld ? colors.gold : colors.teal;
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: tone + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={isHeld ? 'time-outline' : 'checkmark'} size={44} color={tone} /></View>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 20, textAlign: 'center' }}>{isHeld ? 'Gift held for review' : 'Gift sent'}</Text>
        <Text style={{ color: colors.mute, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 }}>{isHeld ? `Your ${gift || 'Gift'} to ${name || 'this Favorite'} is being checked. This usually takes a few minutes. If it is not approved, your Tokens come back automatically.` : `Your ${gift || 'Gift'} is on its way to ${name || 'this Favorite'}.`}</Text>
      </View>
      <View style={{ paddingHorizontal: 18, paddingBottom: 16, gap: 8 }}>
        <GradientButton label="Done" onPress={() => router.back()} fullWidth />
        {isHeld && <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'center' }}>Your Tokens are not spent until the Gift is approved.</Text>}
      </View>
    </Screen>
  );
}
