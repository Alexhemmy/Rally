/** Full-screen state: icon, title, text and two actions (screens 247 to 250). */
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

export function StatusScreen({ icon, title, body, primary, onPrimary, secondary, onSecondary }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; primary: string; onPrimary: () => void; secondary?: string; onSecondary?: () => void }) {
  const { colors } = useTheme();
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
        <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={42} color={colors.onPrimary} /></View>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '900', letterSpacing: -0.4, marginTop: 20, textAlign: 'center' }}>{title}</Text>
        <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>{body}</Text>
      </View>
      <View style={{ paddingHorizontal: 18, paddingBottom: 14 }}>
        <GradientButton label={primary} onPress={onPrimary} fullWidth />
        {!!secondary && <Pressable onPress={onSecondary} accessibilityRole="button" style={{ height: 46, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>{secondary}</Text></Pressable>}
      </View>
    </Screen>
  );
}
