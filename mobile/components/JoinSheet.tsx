/** Join Rally to support X - guest gate (screen 155) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

export function JoinSheet({ visible, onClose, name, next }: { visible: boolean; onClose: () => void; name: string; next?: string }) {
  const { colors } = useTheme();
  const router = useRouter();
  const go = (p: string) => { onClose(); router.push({ pathname: p, params: next ? { next } : {} } as any); };
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ alignItems: 'center', paddingHorizontal: 18, paddingBottom: 12 }}>
        <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: colors.gold + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="gift" size={30} color={colors.gold} /></View>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 12 }}>Join Rally to support {name.split(' ')[0]}</Text>
        <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6, marginBottom: 16 }}>It takes under a minute. Your Gift choice is saved and waiting after you sign up.</Text>
        <GradientButton label="Continue with phone" onPress={() => go('/register')} fullWidth />
        <View style={{ height: 10 }} />
        <GradientButton label="Continue with email" variant="secondary" onPress={() => go('/register')} fullWidth />
        <Text onPress={() => go('/login')} accessibilityRole="button" style={{ color: colors.mute, fontSize: 14.5, paddingVertical: 14 }}>Already have an account? <Text style={{ color: colors.gold, fontWeight: '700' }}>Log in</Text></Text>
      </View>
    </BottomSheet>
  );
}
