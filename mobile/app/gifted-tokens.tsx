/** Wallet with "Gifted to you" balance - Rally design (screen 186). Linked from the Wallet screen. */
import { Text, View } from 'react-native';
import { Page, Tile, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function GiftedTokens() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/tokens/wallet'); // existing; TODO(api): wallet.giftedBalance and wallet.giftedItems
  const w = q.data?.wallet || {}; const n = (x: any) => (x == null ? '—' : Number(x).toLocaleString());
  return (
    <Page title="Wallet" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}><Tile label="Your Tokens" value={n(w.balance)} /><Tile label="Gifted to you" value={n(w.giftedBalance ?? 0)} /></View>
        <View style={{ marginTop: 12 }}><Note icon="warning-outline" tone="mute">Gifted Tokens can only be sent on as Gifts. They cannot be cashed out or refunded.</Note></View>
        <Cap>Gifted to you</Cap>
        <Group>{(w.giftedItems || []).map((g: any, i: number, a: any[]) => <Row key={g.id || i} icon="gift-outline" title={`From ${g.fromName}`} body={g.when} last={i === a.length - 1} right={<Text style={{ color: colors.teal, fontWeight: '800', fontSize: 16 }}>{n(g.tokens)}</Text>} />)}</Group>
      </>)}
    </Page>
  );
}
