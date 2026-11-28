/** Safe mode status - Rally design (screen 138) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Group, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function SafeModeStatus() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<any>('/api/users/me/safe-mode'); // TODO(api)
  const d = q.data || {};
  const rows: { icon: any; title: string; value: string; href?: string }[] = [
    { icon: 'paper-plane-outline', title: 'Messages from strangers', value: 'Off' },
    { icon: 'flame-outline', title: 'Rivalry and Call-Outs', value: d.turns18 ? `Unlocks at 18` : 'Unlocks at 18' },
    { icon: 'business-outline', title: 'Cash gifting and payouts', value: 'Unlocks at 18' },
    { icon: 'card-outline', title: 'Spending limit', value: 'Set by parent', href: '/teens/spending-limit' },
    { icon: 'time-outline', title: 'Break reminders', value: 'Every 30 min' },
    { icon: 'eye-outline', title: 'Sensitive content', value: 'Strictest' },
  ];
  return (
    <Page title="Safe mode">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.teal + '1F', borderWidth: 1, borderColor: colors.teal + '66', marginTop: 10, marginBottom: 14 }}>
        <Ionicons name="shield-checkmark" size={26} color={colors.teal} />
        <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Safe mode is on</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{d.turnsOffOn ? `Turns off on your 18th birthday (${d.turnsOffOn})` : 'Turns off on your 18th birthday'}</Text></View>
      </View>
      <Group>{rows.map((r, i) => <Row key={r.title} icon={r.icon} title={r.title} value={r.value} onPress={r.href ? () => router.push(r.href as any) : undefined} last={i === rows.length - 1} />)}</Group>
      <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Locked items are controlled by your parent or by your age. Tap one to see why.</Note></View>
    </Page>
  );
}
