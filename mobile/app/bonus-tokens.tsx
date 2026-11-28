/** Bonus Tokens - Rally design (screen 164) */
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function BonusTokens() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<any>('/api/tokens/bonus'); // TODO(api)
  const d = q.data || {};
  return (
    <Page title="Bonus Tokens" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="Send a Gift now" onPress={() => router.replace('/home' as any)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ padding: 18, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, alignItems: 'center', marginTop: 10 }}>
          <Text style={{ color: colors.mute, fontSize: 12.5 }}>Bonus Tokens</Text>
          <Text style={{ color: colors.text, fontSize: 44, fontWeight: '900', letterSpacing: -1 }}>{d.total ?? 0}</Text>
          {!!d.expiringSoon && <Text style={{ color: colors.coral, fontSize: 13, fontWeight: '700' }}>{d.expiringSoon.tokens} expire in {d.expiringSoon.days} days</Text>}
        </View>
        <Cap>Expiry dates</Cap>
        <Group>{(d.items || []).map((i: any, k: number, a: any[]) => <Row key={i.id || k} icon="gift-outline" title={i.title} body={i.expires ? `Expires ${i.expires}` : undefined} last={k === a.length - 1} right={<Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{i.tokens}</Text>} />)}</Group>
        <View style={{ marginTop: 14, gap: 10 }}>
          <Note icon="information-circle-outline" tone="mute">Bonus Tokens are used first when you send a Gift, so the earliest expiry goes first.</Note>
          <Note icon="alert-circle-outline" tone="gold">Bonus Tokens cannot be refunded or cashed out. Tokens you buy never expire.</Note>
        </View>
      </>)}
    </Page>
  );
}
