/** Cash-out rate / confirm - Rally design (screen 167). Quote is locked for 10 minutes. */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Cap, Group, Row, Footer, Note, Loading, Failed } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function CashoutRate() {
  const { colors } = useTheme();
  const router = useRouter();
  const { amount } = useLocalSearchParams<{ amount: string }>();
  const q = useApi<any>(`/api/payouts/quote?amount=${amount}`); // TODO(api): quote with locked rate
  const acct = useApi<any>('/api/payouts/account');
  const d = q.data?.quote || q.data || {}; const a = acct.data?.account || acct.data;
  const [busy, setBusy] = useState(false); const [left, setLeft] = useState(600);
  useEffect(() => { const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, []);
  async function confirm() {
    setBusy(true);
    try { const r: any = await api('/api/payouts/request', { method: 'POST', body: JSON.stringify({ amount: Number(amount), method: 'bank', destination: a?.accountNumber, quoteId: d.id }) });
      router.replace({ pathname: '/dashboard/cashout-done', params: { amount: String(d.netNgn ?? amount), bank: a?.bankName || '', last4: String(a?.accountNumber || '').slice(-4), ref: r?.payout?.reference || r?.reference || '' } } as any);
    } catch (e: any) { Alert.alert('Cash out', e.message || 'Request failed.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Cash-out rate" footer={<Footer label="Confirm cash-out" onPress={confirm} loading={busy} disabled={left === 0 || !d.netNgn} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}><Text style={{ color: colors.mute, fontSize: 13 }}>You are cashing out</Text><Text style={{ color: colors.text, fontSize: 30, fontWeight: '900' }}>{d.gp != null ? `${Number(d.gp).toLocaleString()} GP` : ngn(amount)}</Text></View>
        <Cap>Preview</Cap>
        <Group>
          {d.rate != null && <Row title="Rate today" value={`1 GP = ${ngn(d.rate)}`} />}
          <Row title="Gross" value={ngn(d.grossNgn)} />
          {d.feeNgn != null && <Row title={`Rally share (${d.feePct ?? 30}%)`} value={'−' + ngn(d.feeNgn)} />}
          {d.payFeeNgn != null && <Row title="Payment fee" value={'−' + ngn(d.payFeeNgn)} />}
          <Row title="You receive" right={<Text style={{ color: colors.text, fontWeight: '900', fontSize: 17 }}>{ngn(d.netNgn)}</Text>} last />
        </Group>
        <View style={{ marginTop: 14, gap: 10 }}>
          <Note icon="time-outline" tone="mute">{left > 0 ? `The rate is locked for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}. It can change between cash-outs.` : 'This quote expired. Go back and start again.'}</Note>
          <Note icon="alert-circle-outline" tone="gold">Gift Points cannot be turned into Tokens.</Note>
        </View>
      </>)}
    </Page>
  );
}
