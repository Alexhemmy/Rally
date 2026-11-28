/** Payout schedule - Rally design (screen 166) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Page, Cap, Group, Row, HeaderLink, Note, Loading } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function PayoutSchedule() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/payouts/schedule'); // TODO(api)
  const [mode, setMode] = useState<'weekly' | 'demand'>('weekly'); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data?.mode) setMode(q.data.mode); }, [q.data]);
  const d = q.data || {};
  async function save() { setBusy(true); try { await api('/api/payouts/schedule', { method: 'PUT', body: JSON.stringify({ mode }) }); Alert.alert('Saved', 'Your payout schedule is updated.'); } catch (e: any) { Alert.alert('Schedule', e.message || 'Could not save.'); } finally { setBusy(false); } }
  const Opt = ({ k, t, b }: { k: 'weekly' | 'demand'; t: string; b: string }) => { const on = mode === k; return <Pressable onPress={() => setMode(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', gap: 12, paddingVertical: 14 }}><View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{t}</Text><Text style={{ color: colors.mute, fontSize: 13, marginTop: 2 }}>{b}</Text></View></Pressable>; };
  return (
    <Page title="Payout schedule" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      <Cap>How you get paid</Cap>
      <Opt k="weekly" t="Weekly, every Monday" b={`No fee. Needs ${ngn(d.minNgn ?? 5000)} or more in Earnings.`} />
      <Opt k="demand" t="On demand" b={`${ngn(d.onDemandFeeNgn ?? 100)} fee per cash-out. Arrives within 1 day.`} />
      <Cap>Next payout</Cap>
      {q.loading && !q.data ? <Loading /> : <Group><Row title="Date" value={d.nextDate} /><Row title="Account" value={d.account} /><Row title="Payment fee" value={ngn(d.feeNgn ?? 100)} /><Row title="Expected" right={<Text style={{ color: colors.text, fontWeight: '800', fontSize: 15.5 }}>{ngn(d.expectedNgn)}</Text>} last /></Group>}
      <View style={{ marginTop: 14 }}><Note icon="shield-checkmark-outline" tone="mute">Payouts go only to a verified account in your name.</Note></View>
    </Page>
  );
}
