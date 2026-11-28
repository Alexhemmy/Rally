/** Giveaway results - Rally design (screen 46). Verifiable draw; money never counted. */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

type Ic = keyof typeof Ionicons.glyphMap;

export default function GiveawayResults() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  // TODO(api): { results:{ picked, myPrizeText, winnerCount, hostName, poolText, seedHash, publicRandom:{ round, dateText }, seedRevealed, entrantFingerprint, scoreWindowHours } }
  const q = useApi<any>(`/api/giveaways/${id}/results`);
  const r = q.data?.results || q.data || {};
  const steps: { icon: Ic; title: string; mono?: string; body?: string }[] = [
    { icon: 'lock-closed-outline', title: 'Seed hash, published before entries opened', mono: r.seedHash },
    { icon: 'globe-outline', title: 'Public random value', body: r.publicRandom ? [r.publicRandom.round != null && `Round ${Number(r.publicRandom.round).toLocaleString()}`, r.publicRandom.dateText].filter(Boolean).join(' · ') : undefined },
    { icon: 'key-outline', title: 'Seed revealed after the draw', mono: r.seedRevealed },
    { icon: 'people-outline', title: 'Entrant list fingerprint', mono: r.entrantFingerprint },
  ];
  const hasDraw = steps.some((s) => s.mono || s.body);
  const sub = [r.winnerCount && `One of ${r.winnerCount} winners`, r.hostName && r.poolText && `${r.hostName}'s ${r.poolText} giveaway`].filter(Boolean).join(' · ');
  return (
    <Page title="Results" onRefresh={q.reload} refreshing={q.loading}
      footer={r.picked ? <Footer label="Confirm payout account" onPress={() => router.push('/dashboard/payouts' as any)} /> : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <LinearGradient colors={r.picked ? ['#0F7F70', '#33D6B5'] : [colors.panel, colors.panel2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 20, marginTop: 8, minHeight: 150, justifyContent: 'flex-end' }}>
          <Text style={{ color: r.picked ? '#FFFFFFD9' : colors.mute, fontSize: 13, fontWeight: '800', letterSpacing: 0.8 }}>{r.picked ? 'YOU WERE PICKED' : 'THE DRAW IS DONE'}</Text>
          <Text accessibilityRole="header" style={{ color: r.picked ? '#fff' : colors.text, fontSize: r.picked ? 40 : 24, fontWeight: '900', letterSpacing: -0.8 }}>{r.picked ? (r.myPrizeText || '—') : 'You were not picked this time'}</Text>
          {!!sub && <Text style={{ color: r.picked ? '#FFFFFFE6' : colors.mute, fontSize: 15, marginTop: 2 }}>{sub}</Text>}
        </LinearGradient>
        {r.picked && <View style={{ marginTop: 12 }}><Note icon="business-outline" tone="gold">Confirm your verified payout account to receive the prize. It must be in your own name.</Note></View>}
        <Cap>Check the draw yourself</Cap>
        {hasDraw ? (
          <View style={{ borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16 }}>
            {steps.filter((s) => s.mono || s.body).map((s, i, a) => (
              <View key={s.title} style={{ flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: i === a.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
                <Ionicons name={s.icon} size={20} color={colors.teal} style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '800' }}>{s.title}</Text>
                  {!!s.body && <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 2 }}>{s.body}</Text>}
                  {!!s.mono && <View style={{ alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.panel2 }}><Text selectable style={{ color: colors.text, fontSize: 14, fontFamily: 'Courier' }}>{s.mono}</Text></View>}
                </View>
              </View>
            ))}
          </View>
        ) : <Note icon="hourglass-outline" tone="mute">The draw proofs will appear here once the draw has run.</Note>}
        <View style={{ marginTop: 14 }}><Note>Scores were taken at a time Rally chose in the last {r.scoreWindowHours ?? 48} hours. Tokens and Gifts were never counted.</Note></View>
      </>)}
    </Page>
  );
}
