/** Payout account - Rally design (screen 92) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

const BANKS = ['GTBank', 'Access Bank', 'Zenith Bank', 'First Bank', 'UBA', 'Kuda', 'Opay', 'Moniepoint', 'Wema Bank', 'Sterling Bank'];

export default function PayoutAccount() {
  const { colors } = useTheme();
  const router = useRouter();
  const cur = useApi<any>('/api/payouts/account'); // TODO(api)
  const [bank, setBank] = useState(''); const [pick, setPick] = useState(false);
  const [num, setNum] = useState(''); const [accName, setAccName] = useState(''); const [match, setMatch] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { const a = cur.data?.account || cur.data; if (a?.accountNumber) { setBank(a.bankName || ''); setNum(a.accountNumber); setAccName(a.accountName || ''); setMatch(true); } }, [cur.data]);

  useEffect(() => {
    if (num.length !== 10 || !bank) { if (num.length < 10) { setAccName(''); setMatch(null); } return; }
    let live = true;
    api<{ accountName: string; matchesVerifiedName?: boolean }>('/api/payouts/resolve-account', { method: 'POST', body: JSON.stringify({ bank, accountNumber: num }) }) // TODO(api)
      .then((r) => { if (live) { setAccName(r.accountName); setMatch(r.matchesVerifiedName ?? true); } })
      .catch(() => { if (live) setMatch(null); });
    return () => { live = false; };
  }, [num, bank]);

  async function save() {
    setBusy(true);
    try { await api('/api/payouts/account', { method: 'PUT', body: JSON.stringify({ bank, accountNumber: num }) }); router.back(); }
    catch (e: any) { Alert.alert('Could not save', e.message || 'Check the details and try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Payout account" footer={<Footer label="Save account" onPress={save} loading={busy} disabled={!bank || num.length !== 10 || match === false} />}>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 18 }}>Cash-outs go to this account. The name must match your verified ID.</Text>
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>Bank</Text>
      <Pressable onPress={() => setPick((p) => !p)} accessibilityRole="button" style={{ height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.panel, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 14 }}>
        <Text style={{ flex: 1, color: bank ? colors.text : colors.dim, fontSize: 16 }}>{bank || 'Choose your bank'}</Text>
        <Ionicons name={pick ? 'chevron-up' : 'chevron-down'} size={18} color={colors.mute} />
      </Pressable>
      {pick && (
        <View style={{ borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.panel, marginTop: -6, marginBottom: 14, overflow: 'hidden' }}>
          {BANKS.map((b) => <Pressable key={b} onPress={() => { setBank(b); setPick(false); }} style={{ height: 46, justifyContent: 'center', paddingHorizontal: 16 }}><Text style={{ color: b === bank ? colors.gold : colors.text, fontSize: 15, fontWeight: '600' }}>{b}</Text></Pressable>)}
        </View>
      )}
      <TextField label="Account number" value={num} onChangeText={(t) => setNum(t.replace(/\D/g, '').slice(0, 10))} keyboardType="number-pad" placeholder="10 digits" />
      <TextField label="Account name" value={accName} editable={false} placeholder="Filled in automatically" right={match ? <Ionicons name="checkmark" size={20} color={colors.teal} /> : undefined}
        error={match === false ? 'This name does not match your verified ID.' : undefined} hint={match ? 'Name matches your verified ID' : undefined} />
      <Note icon="time-outline">Changing your payout account pauses cash-outs for 48 hours to protect you from fraud.</Note>
    </Page>
  );
}
