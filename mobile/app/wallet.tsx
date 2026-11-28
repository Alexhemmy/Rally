/** Wallet - Rally design (screen 259). Tokens balance, Buy Tokens and recent activity. Earnings stay separate (see Studio). */
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row, Loading, Failed, Footer } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Wallet() {
  const { colors } = useTheme(); const router = useRouter();
  const w = useApi<any>('/api/tokens/wallet'); // existing
  const h = useApi<any>('/api/tokens/transactions?limit=20'); // TODO(api): { items:[{id,title,when,tokens,kind}] }
  const bal = w.data?.wallet?.balance; const items: any[] = h.data?.items || h.data?.transactions || [];
  return (
    <Page title="Wallet" onRefresh={() => { w.reload(); h.reload(); }} refreshing={w.loading} footer={<Footer label="Buy Tokens" onPress={() => router.push('/buy-tokens' as any)} />}>
      {w.loading && !w.data ? <Loading /> : w.error ? <Failed message={w.error} onRetry={w.reload} /> : (<>
        <View accessible accessibilityLabel={`Tokens ${bal ?? 0}`} style={{ alignItems: 'center', padding: 22, borderRadius: 22, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <Text style={{ color: colors.mute, fontSize: 20, fontWeight: '700' }}>Tokens</Text>
          <Text style={{ color: colors.text, fontSize: 52, fontWeight: '900', letterSpacing: -1.5 }}>{bal != null ? Number(bal).toLocaleString() : '—'}</Text>
        </View>
        <View style={{ marginTop: 12 }}><Group>
          <Row icon="gift-outline" title="Bonus Tokens" onPress={() => router.push('/bonus-tokens' as any)} />
          <Row icon="heart-outline" title="Gifted to you" onPress={() => router.push('/gifted-tokens' as any)} />
          <Row icon="return-down-back-outline" title="Request a refund" onPress={() => router.push('/refund/tokens' as any)} last />
        </Group></View>
        <Cap>Recent</Cap>
        {items.length === 0 && !h.loading ? <Text style={{ color: colors.mute, fontSize: 14.5 }}>No activity yet.</Text> : items.map((t) => { const plus = Number(t.tokens) > 0; return (
          <Pressable key={t.id} onPress={() => t.receiptId && router.push({ pathname: '/receipt/[id]', params: { id: t.receiptId } } as any)} accessibilityRole={t.receiptId ? 'button' : 'text'} accessibilityLabel={`${t.title}, ${t.when}, ${plus ? 'plus' : 'minus'} ${Math.abs(t.tokens)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={plus ? 'add' : 'gift-outline'} size={22} color={colors.gold} /></View>
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{t.title}</Text><Text style={{ color: colors.mute, fontSize: 13.5 }}>{t.when}</Text></View>
            <Text style={{ color: plus ? colors.teal : colors.text, fontSize: 18, fontWeight: '900' }}>{plus ? '+' : '−'}{Math.abs(t.tokens)}</Text>
          </Pressable>); })}
      </>)}
    </Page>
  );
}
