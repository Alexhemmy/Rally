/** Giveaways - Rally design (screen 18 list). Free entry; never ranked or gated by spend. */
import { useRouter, Stack } from 'expo-router';
import { Text, View, Pressable } from 'react-native';
import { Page, HeaderLink, Loading, Failed, Note, Row } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';
import { closesIn, prizeText } from '@/lib/giveaway';

type Giveaway = { id: string; favoriteName: string | null; poolAmount: number; currency: string; winnerCount: number; entryClosesAt: string; status: string };

export default function GiveawaysScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<{ giveaways: Giveaway[] }>('/api/giveaways');
  const list = q.data?.giveaways || [];
  return (
    <Page title="Giveaways" onRefresh={q.reload} refreshing={q.loading} right={<HeaderLink label="Create" onPress={() => router.push('/giveaways/new' as any)} />}>
      <Row icon="shield-checkmark-outline" title="Giveaway trust score" onPress={() => router.push('/giveaways/score' as any)} last />
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Free to enter. Winners are picked by activeness, dedication and passion, never by spend.</Text>
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : list.length === 0 ? (
        <EmptyState icon="gift-outline" title="No open giveaways" body="Check back later for new ones." />
      ) : (
        <View style={{ gap: 12 }}>
          {list.map((g) => {
            const open = g.status === 'open';
            return (
              <Pressable key={g.id} onPress={() => router.push({ pathname: '/giveaways/[id]', params: { id: g.id } } as any)} accessibilityRole="button"
                accessibilityLabel={`${g.favoriteName || 'A Favorite'} giveaway, ${prizeText(g.poolAmount, g.currency)}, ${g.winnerCount} winners, ${open ? 'open' : g.status}`}
                style={({ pressed }) => ({ minHeight: 44, padding: 16, borderRadius: 20, backgroundColor: pressed ? colors.panel2 : colors.panel, borderWidth: 1, borderColor: colors.line })}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '700' }}>{g.favoriteName || 'A Favorite'}</Text>
                  <Badge label={g.status} tone={open ? 'teal' : 'mute'} />
                </View>
                <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.3, marginTop: 6 }}>{prizeText(g.poolAmount, g.currency)} <Text style={{ color: colors.mute, fontSize: 14, fontWeight: '600' }}>{'·'} {g.winnerCount} winner{g.winnerCount === 1 ? '' : 's'}</Text></Text>
                <Text style={{ color: colors.mute, fontSize: 13, marginTop: 4 }}>{open ? `Closes in ${closesIn(g.entryClosesAt)}` : `Closed ${new Date(g.entryClosesAt).toLocaleDateString('en-NG')}`} {'·'} Free entry</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <View style={{ marginTop: 16 }}><Note>Tokens, Gifts and subscriptions are never part of the draw.</Note></View>
    </Page>
  );
}
