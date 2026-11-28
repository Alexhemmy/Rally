/** Receipt - Rally design (screen 116) */
import { Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HeroTile } from '@/components/onboarding/Kit';
import { Page, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export default function Receipt() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/receipts/${id}`); // TODO(api)
  const r = q.data?.receipt || q.data || {};
  const share = () => Share.share({ message: `Rally receipt ${r.reference || id}: ${ngn(r.amountNgn)} · ${r.title || ''}` });
  return (
    <Page title="Receipt">
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <HeroTile icon="checkmark" tone="teal" />
          <Text style={{ color: colors.text, fontSize: 32, fontWeight: '900', textAlign: 'center', letterSpacing: -0.8 }}>{ngn(r.amountNgn)}</Text>
          <Text style={{ color: colors.mute, fontSize: 14, textAlign: 'center', marginTop: 4, marginBottom: 20 }}>{[r.title, r.status].filter(Boolean).join(' · ')}</Text>
          <Group>
            {([['From', r.from], ['Ordered', r.orderedAt], ['Paid with', r.paidWith], ['Reference', r.reference], ['Order', r.orderNo]] as [string, string][]).filter(([, v]) => v).map(([l, v], i, a) => <Row key={l} title={l} value={v} last={i === a.length - 1} />)}
          </Group>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <View style={{ flex: 1 }}><GradientButton label="Download" variant="secondary" icon="download-outline" onPress={share} fullWidth /></View>
            <View style={{ flex: 1 }}><GradientButton label="Report a problem" variant="secondary" icon="flag-outline" onPress={() => router.push('/support' as any)} fullWidth /></View>
          </View>
          <View style={{ alignItems: 'center', marginTop: 8 }}><Text onPress={() => router.push({ pathname: '/refund/[id]', params: { id } } as any)} accessibilityRole="button" style={{ color: colors.gold, fontSize: 15, fontWeight: '700', paddingVertical: 12 }}>Request a refund</Text></View>
        </>
      )}
    </Page>
  );
}
