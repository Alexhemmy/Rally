/** Cash-out requested - Rally design (screen 94) */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer, Group, Row } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { ngn } from '@/lib/useApi';

export default function CashoutDone() {
  const { colors } = useTheme();
  const router = useRouter();
  const p = useLocalSearchParams<{ amount?: string; bank?: string; last4?: string; ref?: string }>();
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1 }}>
        <HeroTile icon="checkmark" tone="teal" />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', textAlign: 'center' }}>Cash-out requested</Text>
        <Text style={{ color: colors.mute, fontSize: 15.5, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>{ngn(p.amount)} is on its way to {p.bank} •••• {p.last4}. Usually arrives within 1 business day.</Text>
        <View style={{ marginTop: 24 }}>
          <Group>
            <Row title="Amount" body="After fees" value={ngn(p.amount)} />
            <Row title="Reference" value={p.ref || '—'} />
            <Row title="Status" right={<Text style={{ color: colors.gold, fontWeight: '800', fontSize: 14 }}>Processing</Text>} last />
          </Group>
        </View>
      </View>
      <Footer label="Done" onPress={() => router.replace('/dashboard' as any)} link="View statement" onLink={() => router.replace('/dashboard/statement' as any)} />
    </Screen>
  );
}
