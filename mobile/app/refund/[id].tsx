/** Refund - Rally design (screen 117) */
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note, Cap } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { View } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

const REASONS = ['It was not delivered', 'It does not match my request', 'The quality was poor', 'I was charged twice', 'Something else'];

export default function Refund() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/receipts/${id}`); // TODO(api)
  const r = q.data?.receipt || q.data || {};
  const [reason, setReason] = useState(REASONS[1]); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    try { await api(`/api/receipts/${id}/refund`, { method: 'POST', body: JSON.stringify({ reason, details: note.trim() }) }); Alert.alert('Request sent', 'We will review it and update you within 2 business days.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
    catch (e: any) { Alert.alert('Refund', e.message || 'Could not send your request.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Refund" footer={<Footer label="Submit request" onPress={submit} loading={busy} />}>
      <Text style={{ color: colors.mute, fontSize: 14, marginTop: 10, marginBottom: 12 }}>{[r.orderNo && `Order ${r.orderNo}`, ngn(r.amountNgn), r.title].filter((x) => x && x !== '—').join(' · ')}</Text>
      <Note icon="information-circle-outline">You can request a refund within 7 days of delivery. Tokens already spent on Gifts cannot be refunded.</Note>
      <Cap>What went wrong?</Cap>
      <View accessibilityRole="radiogroup">
        {REASONS.map((x) => { const on = reason === x; return (
          <Text key={x} onPress={() => setReason(x)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ color: colors.text, fontSize: 15.5, fontWeight: '600', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            {on ? '◉  ' : '○  '}{x}
          </Text>); })}
      </View>
      <Cap>Details</Cap>
      <TextField value={note} onChangeText={setNote} multiline maxLength={500} style={{ height: 110, paddingTop: 14, textAlignVertical: 'top' }} placeholder="Tell us what happened" />
    </Page>
  );
}
