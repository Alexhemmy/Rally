/** Fan Club join - Rally design (screen 109) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function JoinFanClub() {
  const { colors } = useTheme();
  const router = useRouter();
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/favorites/${handle}/fan-club`); // TODO(api)
  const tiers: any[] = q.data?.tiers || [];
  const [sel, setSel] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!sel && tiers.length) setSel(tiers[0].id); }, [tiers.length]);
  const t = tiers.find((x) => x.id === sel);

  async function join() {
    setBusy(true);
    try {
      const r = await api<any>('/api/subscriptions', { method: 'POST', body: JSON.stringify({ favoriteHandle: handle, tierId: sel }) }); // TODO(api)
      if (r?.checkout?.authorizationUrl) await Linking.openURL(r.checkout.authorizationUrl); else router.replace('/subscriptions' as any);
    } catch (e: any) { Alert.alert('Join', e.message || 'Could not join.'); } finally { setBusy(false); }
  }

  return (
    <Page title={`${q.data?.displayName || 'Fan'} Club`.replace(/ Club Club/, ' Club')} footer={<Footer label={t ? `Join for ${ngn(t.priceNgn)} / mo` : 'Join'} onPress={join} loading={busy} disabled={!t} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 }}>
            <Avatar name={q.data?.displayName || handle} size={44} />
            <View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{q.data?.displayName}</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{q.data?.memberCount != null ? `${q.data.memberCount} members` : ''}</Text></View>
          </View>
          <View style={{ gap: 12 }} accessibilityRole="radiogroup">
            {tiers.map((x) => { const on = x.id === sel; return (
              <Pressable key={x.id} onPress={() => setSel(x.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ padding: 16, borderRadius: 20, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: colors.panel }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{x.name}</Text><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{ngn(x.priceNgn)} / mo</Text></View>
                {(x.perks || []).map((p: string) => <Text key={p} style={{ color: colors.mute, fontSize: 13.5, marginTop: 6 }}>{p}</Text>)}
              </Pressable>); })}
          </View>
          <View style={{ marginTop: 14 }}><Note icon="calendar-outline" tone="mute">Renews monthly. Cancel any time and the benefits last until the period ends.</Note></View>
        </>
      )}
    </Page>
  );
}
