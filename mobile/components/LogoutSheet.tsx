/** Log out of Rally? - Rally design (screen 153) */
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { clearToken } from '@/lib/session';
import { useHaptics } from '@/hooks/useHaptics';

export function LogoutSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>Log out of Rally?</Text>
        <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 8, marginBottom: 18 }}>Your Tokens, badges and saved items stay safe. You can log back in any time.</Text>
        <GradientButton label="Log out" variant="danger" onPress={() => { clearToken(); impact('medium'); onClose(); router.replace('/login' as any); }} fullWidth />
        <View style={{ height: 10 }} />
        <GradientButton label="Stay logged in" onPress={onClose} fullWidth />
      </View>
    </BottomSheet>
  );
}
