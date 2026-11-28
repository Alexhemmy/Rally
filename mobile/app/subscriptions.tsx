/** Fan club tiers - Rally design (screen 25). With ?handle= it shows that club's tiers; otherwise your memberships. */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { Pill } from '@/components/studio/Kit3';
import { MembershipList } from '@/components/MembershipList';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

type Pay = 'naira' | 'tokens';

function Tiers({ handle }: { handle: string }) {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<any>(`/api/favorites/${handle}/fan-club`); // TODO(api): { displayName, memberCount, tiers:[{id,name,priceNgn,priceTokens?,perks,popular?}] }
  const tiers: any[] = q.data?.tiers || [];
  const [sel, setSel] = useState<string | null>(null);
  const [pay, setPay] = useState<Pay>('naira');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!sel && tiers.length) setSel((tiers.find((t) => t.popular) || tiers[0]).id); }, [tiers.length]);
  const t = tiers.find((x) => x.id === sel);
  const tokensOk = t?.priceTokens != null;
  const price = t ? (pay === 'tokens' && tokensOk ? `${Number(t.priceTokens).toLocaleString()} Tokens` : ngn(t.priceNgn)) : '';
  const name = q.data?.displayName || handle;

  async function join() {
    setBusy(true);
    try {
      // Existing endpoint. TODO(api): payWith is assumed.
      const r = await api<any>('/api/subscriptions', { method: 'POST', body: JSON.stringify({ favoriteHandle: handle, tierId: sel, payWith: pay }) });
      if (r?.checkout?.authorizationUrl) await Linking.openURL(r.checkout.authorizationUrl);
      else router.replace({ pathname: '/payment-result', params: { status: 'confirmed', kind: 'membership', title: `You joined ${t?.name || 'the club'}`, ref: r?.subscription?.id || '' } } as any);
    } catch (e: any) { Alert.alert('Join', e.message || 'Could not join.'); } finally { setBusy(false); }
  }

  return (
    <Page title="" footer={<Footer label={t ? `Join ${t.name} · ${price} / month` : 'Join'} onPress={join} loading={busy} disabled={!t || (pay === 'tokens' && !tokensOk)} />}>
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 }}>
            <Initials name={name} size={64} />
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 24, fontWeight: '900', letterSpacing: -0.4 }}>{`${name}'s Club`.replace(/'s Club's Club/, "'s Club")}</Text>
              {q.data?.memberCount != null && <Text style={{ color: colors.mute, fontSize: 14.5 }}>Fan club · {Number(q.data.memberCount).toLocaleString()} members</Text>}
            </View>
          </View>
          <Text style={{ color: colors.mute, fontSize: 15.5, lineHeight: 22, marginVertical: 14 }}>Pick a tier. Cancel or pause any time. Perks never change giveaway odds.</Text>
          {tiers.length === 0 ? <EmptyState icon="ribbon-outline" title="No tiers yet" body="This club has not set up tiers." /> : (
            <View style={{ gap: 12 }} accessibilityRole="radiogroup">
              {tiers.map((x) => {
                const on = x.id === sel;
                return (
                  <Pressable key={x.id} onPress={() => setSel(x.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${x.name}, ${ngn(x.priceNgn)} per month`}
                    style={{ padding: 18, borderRadius: 20, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel }}>
                    {!!x.popular && <View style={{ position: 'absolute', top: -11, right: 16, paddingHorizontal: 10, height: 22, borderRadius: 8, backgroundColor: colors.gold, justifyContent: 'center' }}><Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '900', letterSpacing: 0.5 }}>MOST CHOSEN</Text></View>}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800' }}>{x.name}</Text>
                      <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{ngn(x.priceNgn)}<Text style={{ color: colors.mute, fontSize: 14, fontWeight: '600' }}> / month</Text></Text>
                    </View>
                    {(x.perks || []).map((p: string) => (
                      <View key={p} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 8 }}>
                        <Ionicons name="checkmark" size={17} color={colors.teal} /><Text style={{ flex: 1, color: colors.mute, fontSize: 15 }}>{p}</Text>
                      </View>
                    ))}
                  </Pressable>
                );
              })}
            </View>
          )}
          {tiers.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Pill label="Pay in naira" active={pay === 'naira'} onPress={() => setPay('naira')} />
              <Pill label="Pay with Tokens" active={pay === 'tokens'} disabled={!tokensOk} onPress={() => setPay('tokens')} />
            </View>
          )}
          <View style={{ marginTop: 14 }}><Note icon="calendar-outline" tone="mute">Renews monthly. Cancel any time and your perks last until the period ends. Spending never affects rankings.</Note></View>
        </>
      )}
    </Page>
  );
}

export default function Subscriptions() {
  const { handle } = useLocalSearchParams<{ handle?: string }>();
  if (handle) return <Tiers handle={String(handle)} />;
  return (
    <Page title="Fan Clubs">
      <Text style={{ color: 'transparent', height: 0 }}>{''}</Text>
      <MembershipList />
    </Page>
  );
}
