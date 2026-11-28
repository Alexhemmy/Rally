/** Day / Month / Year picker made of three numeric-or-cycling fields (birthday). */
import { Pressable, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export type DMY = { d: string; m: number; y: string };

export function DateFields({ value, onChange }: { value: DMY; onChange: (v: DMY) => void }) {
  const { colors } = useTheme();
  const box = { height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.panel, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={[box, { flex: 1 }]}><TextInput value={value.d} onChangeText={(t) => onChange({ ...value, d: t.replace(/\D/g, '').slice(0, 2) })} keyboardType="number-pad" placeholder="DD" placeholderTextColor={colors.dim} accessibilityLabel="Day" style={{ color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center', width: '100%' }} /></View>
      <Pressable onPress={() => onChange({ ...value, m: (value.m + 1) % 12 })} accessibilityRole="button" accessibilityLabel={`Month, ${MONTHS[value.m]}. Tap to change`} style={[box, { flex: 1.6 }]}><Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{MONTHS[value.m]}</Text></Pressable>
      <View style={[box, { flex: 1.2 }]}><TextInput value={value.y} onChangeText={(t) => onChange({ ...value, y: t.replace(/\D/g, '').slice(0, 4) })} keyboardType="number-pad" placeholder="YYYY" placeholderTextColor={colors.dim} accessibilityLabel="Year" style={{ color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'center', width: '100%' }} /></View>
    </View>
  );
}
export function ageOf(v: DMY): number | null {
  const y = Number(v.y), d = Number(v.d);
  if (v.y.length !== 4 || !d || d > 31) return null;
  const now = new Date(); let a = now.getFullYear() - y;
  if (now.getMonth() < v.m || (now.getMonth() === v.m && now.getDate() < d)) a--;
  return a >= 0 && a < 120 ? a : null;
}
