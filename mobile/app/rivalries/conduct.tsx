/** Banter code of conduct sheet - Rally design (screen 214). ?next= route to open after agreeing */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { storage } from '@/lib/storage';

export const CONDUCT_KEY = 'rally_banter_agreed';
const RULES = ['Jokes about the work, not the person', 'No threats, slurs or private details', 'Sources for claims about people', 'Stop when anyone asks'];
export default function Conduct() {
  const { colors } = useTheme(); const router = useRouter(); const { next } = useLocalSearchParams<{ next?: string }>();
  async function agree() { await storage.setString(CONDUCT_KEY, '1'); if (next) router.replace(next as any); else router.back(); }
  return (
    <BottomSheet visible onClose={() => router.back()}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 21, fontWeight: '900', marginBottom: 8 }}>Banter Channel rules</Text>
        {RULES.map((r, i) => <View key={r} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, borderBottomWidth: i === RULES.length - 1 ? 0 : 1, borderBottomColor: colors.line }}><View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="checkmark" size={18} color={colors.teal} /></View><Text style={{ flex: 1, color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{r}</Text></View>)}
        <View style={{ marginTop: 14 }}><GradientButton label="I agree" onPress={agree} fullWidth /></View>
      </View>
    </BottomSheet>
  );
}
