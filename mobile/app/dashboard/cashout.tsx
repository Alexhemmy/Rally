/** Cash out (request). Uses POST /api/payouts/request, then shows Cash-out requested (screen 94). */
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function Cashout() {
  const { colors } = useTheme();
  const router = useRouter();
  const earn = useApi<any>('/api/favorites/me/earnings');
  const acct = useApi<any>('/api/payouts/account'); // TODO(api)
  const [amt, setAmt] = useState(''); const [busy, setBusy] = useState(false);
  const avail = Number(earn.data?.balance?.availableNgn ?? earn.data?.balance?.available ?? 0);
  const a = acct.data?.account || acct.data;
  const n = Number(amt);
  const bad = !n || n <= 0 || n > avail;

  function go() {
    if (!a?.accountNumber) { router.push('/dashboard/payouts' as any); return; }
    router.push({ pathname: '/dashboard/cashout-rate', params: { amount: String(n) } } as any);
  }

  return (
    <Page title="Cash out" footer={<Footer label={a?.accountNumber ? 'Request cash-out' : 'Add payout account'} onPress={go} disabled={!!a?.accountNumber && bad} />}>
      <Text style={{ color: colors.mute, fontSize: 14, marginTop: 10 }}>Available</Text>
      <Text style={{ color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -0.8, marginBottom: 18 }}>{ngn(avail)}</Text>
      <TextField label="Amount (₦)" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="0" error={n > avail ? 'More than your available balance.' : undefined} />
      <TextField label="Paying to" value={a?.accountNumber ? `${a.bankName} •••• ${String(a.accountNumber).slice(-4)}` : ''} editable={false} placeholder="No payout account yet" />
      <Note icon="time-outline">Cash-outs usually arrive within 1 business day. Amounts are after the platform fee.</Note>
    </Page>
  );
}
