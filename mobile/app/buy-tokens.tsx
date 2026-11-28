/** Buy Tokens - Rally design (screen 106). Packs from /api/tokens/packs, balance from /api/tokens/wallet.
 * NOTE: Tokens are digital goods. On iOS/Google Play, store billing is normally required (see CHANGES).
 */
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

export const packNgn = (p: any) => Number(p.priceCents ?? p.price_cents ?? 0) / 100; // TODO(api): confirm currency unit
export const packTokens = (p: any) => Number(p.tokens ?? 0) + Number(p.bonusTokens ?? p.bonus_tokens ?? 0);

export default function BuyTokens() {
  const { colors } = useTheme();
  const router = useRouter();
  const packs = useApi<{ packs: any[] }>('/api/tokens/packs');
  const wallet = useApi<{ wallet: any }>('/api/tokens/wallet');
  const list = [...(packs.data?.packs || [])].sort((a, b) => packTokens(a) - packTokens(b));
  const best = list.reduce((m, p) => (!m || packNgn(p) / packTokens(p) < packNgn(m) / packTokens(m) ? p : m), null as any);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => { if (!sel && list.length) setSel((list.find((p) => p.id === best?.id) || list[0]).id); }, [list.length]);
  const cur = list.find((p) => p.id === sel);

  return (
    <Page title="Buy Tokens" footer={<Footer label={cur ? `Continue · ${ngn(packNgn(cur))}` : 'Continue'} disabled={!cur} onPress={() => router.push({ pathname: '/pay', params: { packId: cur.id } } as any)} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 8, marginBottom: 12 }}>
        <TokenCoin />
        <View><Text style={{ color: colors.mute, fontSize: 12.5 }}>Your balance</Text><Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{wallet.data ? `${Number(wallet.data.wallet?.balance ?? 0).toLocaleString()} Tokens` : '—'}</Text></View>
      </View>
      {packs.loading && !packs.data ? <Loading /> : packs.error ? <Failed message={packs.error} onRetry={packs.reload} /> : (
        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {list.map((p) => {
            const on = p.id === sel; const t = packTokens(p); const per = packNgn(p) / t;
            return (
              <Pressable key={p.id} onPress={() => setSel(p.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingHorizontal: 14, borderRadius: 20, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel }}>
                {best?.id === p.id && <View style={{ position: 'absolute', top: -10, right: 14, backgroundColor: colors.gold, borderRadius: 8, paddingHorizontal: 8, height: 18, justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontSize: 9.5, fontWeight: '900', letterSpacing: 0.5 }}>BEST VALUE</Text></View>}
                <TokenCoin small />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{t.toLocaleString()}</Text>
                  <Text style={{ color: colors.mute, fontSize: 12.5 }}>{p.name && !/^\d/.test(p.name) ? p.name : `${ngn(Math.round(per * 100) / 100)} per Token`}</Text>
                </View>
                <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{ngn(packNgn(p))}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <View style={{ marginTop: 16 }}><Note icon="shield-checkmark-outline">Tokens are for sending Gifts. They cannot be withdrawn or sold, and spending never changes anyone's rank.</Note></View>
    </Page>
  );
}

function TokenCoin({ small }: { small?: boolean }) {
  const { colors } = useTheme();
  const s = small ? 36 : 44;
  return <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontWeight: '900', fontSize: s * 0.45 }}>T</Text></View>;
}
