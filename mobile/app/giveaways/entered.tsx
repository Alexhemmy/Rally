/** You are in - Rally design (screen 115) */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Share } from 'react-native';
import { Screen } from '@/components/Screen';
import { HeroTile } from '@/components/onboarding/Kit';
import { Footer, Group, Row, Note, Cap } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Entered() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id, entry } = useLocalSearchParams<{ id: string; entry?: string }>();
  const g = useApi<any>(`/api/giveaways/${id}`); // TODO(api): details, total entries, fingerprint
  const d = g.data?.giveaway || g.data || {};
  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <HeroTile icon="ticket-outline" tone="teal" />
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', textAlign: 'center' }}>You are in</Text>
      <Text style={{ color: colors.mute, fontSize: 15, textAlign: 'center', marginTop: 6 }}>{[d.title, d.winners ? `${d.winners} winners` : ''].filter(Boolean).join(' · ')}</Text>
      <View style={{ marginTop: 22 }}>
        <Group>
          <Row title="Your entry" value={entry ? `#${entry}` : '—'} />
          <Row title="Total entries" value={d.entryCount != null ? Number(d.entryCount).toLocaleString() : '—'} />
          <Row title="Draw" value={d.drawAt ? new Date(d.drawAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '—'} last />
        </Group>
      </View>
      {!!d.fingerprint && (<><Cap>Draw fingerprint</Cap><View style={{ padding: 14, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}><Text selectable style={{ color: colors.mute, fontSize: 12.5, fontFamily: 'Courier' }}>{d.fingerprint}</Text><Text style={{ color: colors.dim, fontSize: 12.5, marginTop: 8 }}>Published before the draw. After it, anyone can check the result matches.</Text></View></>)}
      <View style={{ marginTop: 14 }}><Note>Spending never gives extra entries.</Note></View>
      <View style={{ height: 24 }} />
      <Footer label="Done" onPress={() => router.back()} link="Share this giveaway" onLink={() => Share.share({ message: `Join ${d.title || 'this giveaway'} on Rally` })} />
    </Screen>
  );
}
