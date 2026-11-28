/** Campaign detail - Rally design (screen 19). Verified beneficiary, progress, where the money went, quick give. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Pills, Loading, Failed, Note } from '@/components/studio/Kit';
import { Progress, Timeline } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';
import { act } from '@/lib/act';

const PRESETS = ['1000', '5000', '10000'];

export default function CampaignDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  // TODO(api): { campaign:{ title, beneficiary, beneficiaryCheckedText, raisedNgn, goalNgn, givers, endsText, feeNote, pledgeNote, payouts:[{ id, title, body }] } }
  const q = useApi<any>(`/api/giving/campaigns/${id}`);
  const c = q.data?.campaign || q.data || {};
  const [amt, setAmt] = useState('5000');
  const [other, setOther] = useState(false);
  const [busy, setBusy] = useState(false);
  const n = Number(amt);
  const pct = c.goalNgn ? (Number(c.raisedNgn || 0) / Number(c.goalNgn)) * 100 : 0;
  const trail: any[] = c.payouts || c.updates || [];

  async function donate() {
    setBusy(true);
    // TODO(api): amountNgn variant of the existing give call (Give screen posts { tokens })
    const r: any = await act(`/api/giving/campaigns/${id}/give`, 'POST', { amountNgn: n }, 'Donate');
    setBusy(false);
    if (r !== undefined) router.replace({ pathname: '/giving/receipt/[id]', params: { id: r?.receipt?.id || r?.id || 'latest' } } as any);
  }

  return (
    <Page title="" onRefresh={q.reload} refreshing={q.loading}
      right={<Pressable onPress={() => router.push({ pathname: '/report-campaign', params: { id } } as any)} accessibilityRole="button" hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.mute, fontWeight: '700', fontSize: 15 }}>Report</Text></Pressable>}
      footer={<Footer label={n > 0 ? `Donate ${ngn(n)}` : 'Donate'} onPress={donate} loading={busy} disabled={!(n > 0) || !q.data} />}>
      <Stack.Screen options={{ headerShown: false }} />
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <LinearGradient colors={['#0F7F70', '#0EA5E9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 20, marginTop: 8, minHeight: 130, justifyContent: 'flex-end' }}>
          <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: -0.5 }}>{c.title || '—'}</Text>
        </LinearGradient>
        {!!c.beneficiary && (
          <View accessible accessibilityLabel={`${c.beneficiary}. Verified beneficiary${c.beneficiaryCheckedText ? ', ' + c.beneficiaryCheckedText : ''}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.teal + '26', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="shield-checkmark-outline" size={22} color={colors.teal} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{c.beneficiary}</Text>
              <Text style={{ color: colors.mute, fontSize: 13 }}>Verified beneficiary{c.beneficiaryCheckedText ? ` · ${c.beneficiaryCheckedText}` : ''}</Text>
            </View>
          </View>
        )}
        <Text style={{ color: colors.text, fontSize: 30, fontWeight: '900', letterSpacing: -0.5, marginTop: 18 }}>{c.raisedNgn != null ? ngn(c.raisedNgn) : '—'}{c.goalNgn != null && <Text style={{ color: colors.mute, fontSize: 14, fontWeight: '600' }}>  of {ngn(c.goalNgn)}</Text>}</Text>
        <View style={{ marginTop: 10 }}><Progress pct={pct} tone="teal" /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ color: colors.mute, fontSize: 13.5 }}>{c.givers != null ? `${Number(c.givers).toLocaleString()} donors` : ''}</Text>
          <Text style={{ color: colors.mute, fontSize: 13.5 }}>{c.endsText || ''}</Text>
        </View>
        <View style={{ marginTop: 14 }}><Note icon="water-outline">{c.feeNote || 'Donations go to the verified beneficiary. Giving never changes anyone\'s rank.'}{c.pledgeNote ? ` ${c.pledgeNote}` : ''}</Note></View>
        <Cap>Where the money went</Cap>
        {trail.length > 0 ? <Timeline steps={trail.map((u: any) => ({ title: u.title, body: u.body, state: 'done' as const }))} /> : <Text style={{ color: colors.mute, fontSize: 14.5 }}>No payouts yet. Each one will show here with its receipt.</Text>}
        <Cap>Give</Cap>
        <Pills value={other ? 'other' : amt} onChange={(v) => { if (v === 'other') { setOther(true); } else { setOther(false); setAmt(v); } }}
          options={[...PRESETS.map((v) => ({ value: v, label: ngn(Number(v)) })), { value: 'other', label: 'Other' }]} />
        {other && <View style={{ marginTop: 12 }}><TextField label="Amount in naira" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="₦0" accessibilityLabel="Donation amount in naira" /></View>}
      </>)}
    </Page>
  );
}
