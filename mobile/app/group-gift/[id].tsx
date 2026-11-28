/** Group Gift pooling - Rally design (screen 191) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Cap, Group, Row, Loading, Failed } from '@/components/studio/Kit';
import { Initials, Progress } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi, ngn } from '@/lib/useApi';

export default function GroupGift() {
  const { colors } = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/group-gifts/${id}`); // TODO(api): { pool:{title,host,endsText,raisedTokens,goalTokens,contributors:[{id,name,tokens,host}]} }
  const p = q.data?.pool || q.data || {}; const [amt, setAmt] = useState(''); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act(`/api/group-gifts/${id}/contribute`, 'POST', { tokens: Number(amt) }, 'Group Gift'); setBusy(false); if (r !== undefined) { setAmt(''); q.reload(); Alert.alert('Thank you', 'Your contribution is in.'); } }
  const pct = p.goalTokens ? (p.raisedTokens / p.goalTokens) * 100 : 0;
  return (
    <Page title="Group Gift" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="Contribute" onPress={go} loading={busy} disabled={Number(amt) <= 0} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>{p.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5, marginBottom: 8 }}>{[p.host && `Started by ${p.host}`, p.endsText].filter(Boolean).join(' · ')}</Text>
          <Text style={{ color: colors.text, fontSize: 30, fontWeight: '900' }}>{Number(p.raisedTokens ?? 0).toLocaleString()} <Text style={{ color: colors.mute, fontSize: 14, fontWeight: '600' }}>of {Number(p.goalTokens ?? 0).toLocaleString()} Tokens</Text></Text>
          <View style={{ marginTop: 10 }}><Progress pct={pct} /></View>
        </View>
        <Cap>Contributors</Cap>
        <Group>{(p.contributors || []).map((c: any, i: number, a: any[]) => <Row key={c.id || i} title={c.name} body={`${Number(c.tokens).toLocaleString()}${c.host ? ' · Host' : ''}`} last={i === a.length - 1} right={<Initials name={c.name} size={38} />} />)}</Group>
        <View style={{ marginTop: 14 }}><TextField label="Your contribution (Tokens)" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="100" /></View>
      </>)}
    </Page>
  );
}
