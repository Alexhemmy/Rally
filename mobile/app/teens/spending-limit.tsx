/** Spending limit (teen) - Rally design (screen 137): current limit and request a higher one. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Pills, Cap, Note } from '@/components/studio/Kit';
import { ProgressBar, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function TeenSpendingLimit() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<any>('/api/users/me/spending-limit'); // TODO(api)
  const d = q.data || {};
  const [ask, setAsk] = useState('10000'); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const used = d.usedNgn ?? 0, lim = d.limitNgn ?? 0;
  async function send() { setBusy(true); try { await api('/api/users/me/spending-limit/request', { method: 'POST', body: JSON.stringify({ limitNgn: Number(ask), message: msg.trim() }) }); Alert.alert('Request sent', 'Your parent or guardian will decide. Gifts you already sent stay sent.', [{ text: 'OK', onPress: () => router.back() }]); } catch (e: any) { Alert.alert('Request', e.message || 'Try again.'); } finally { setBusy(false); } } // TODO(api)
  return (
    <Page title="Spending limit" footer={<Footer label="Send request" onPress={send} loading={busy} />}>
      <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
        <Text style={{ color: colors.mute, fontSize: 12.5 }}>Your monthly limit</Text>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: '900', letterSpacing: -0.8, marginVertical: 4 }}>{ngn(lim)}</Text>
        <ProgressBar value={lim ? Math.min(1, used / lim) : 0} />
        <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 8 }}>You have used {ngn(used)}.{d.resets ? ` It resets on ${d.resets}.` : ''}</Text>
      </View>
      <Cap>Ask for a higher limit</Cap>
      <Pills value={ask} onChange={setAsk} options={['7500', '10000', '15000'].map((v) => ({ value: v, label: ngn(Number(v)) }))} />
      <View style={{ marginTop: 16 }}><TextField label="Message to your parent (optional)" value={msg} onChangeText={setMsg} multiline maxLength={200} style={{ height: 96, paddingTop: 14, textAlignVertical: 'top' }} /></View>
      <Note icon="shield-checkmark-outline">Your parent or guardian decides. Gifts you already sent stay sent.</Note>
    </Page>
  );
}
