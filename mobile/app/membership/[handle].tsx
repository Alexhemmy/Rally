/** Manage membership - Rally design (screen 193) */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Note, Loading, Failed } from '@/components/studio/Kit';
import { Badge, Radios } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';
import { Alert } from 'react-native';

export default function ManageMembership() {
  const { colors } = useTheme(); const router = useRouter(); const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/fan-club/${handle}/membership`); // TODO(api): { membership:{tier,price,renewsText,status}, tiers:[{id,name,price}] }
  const m = q.data?.membership || {}; const tiers = q.data?.tiers || [];
  const [tier, setTier] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (m.tierId) setTier(m.tierId); }, [m.tierId]);
  async function change() { setBusy(true); const r = await act(`/api/fan-club/${handle}/membership`, 'PUT', { tierId: tier }, 'Membership'); setBusy(false); if (r !== undefined) { Alert.alert('Plan changed', 'Your membership is updated.'); q.reload(); } }
  return (
    <Page title="Fan Club" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="Change plan" onPress={change} loading={busy} disabled={!tier || tier === m.tierId} link="Pause or cancel" onLink={() => router.push({ pathname: '/membership/pause', params: { handle } } as any)} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <View><Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{m.tier} member</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{[m.renewsText, m.price != null && `${m.price} Tokens`].filter(Boolean).join(' · ')}</Text></View>
          {!!m.status && <Badge label={m.status} tone={m.status === 'active' ? 'teal' : 'gold'} />}
        </View>
        <Cap>Change plan</Cap>
        <Radios value={tier} onChange={setTier} options={tiers.map((t: any) => ({ value: t.id, label: `${t.name} · ${Number(t.price).toLocaleString()} Tokens` }))} />
        <View style={{ marginTop: 12 }}><Note icon="calendar-outline" tone="teal">Upgrades start now with a prorated charge. Downgrades start at your next renewal.</Note></View>
      </>)}
    </Page>
  );
}
