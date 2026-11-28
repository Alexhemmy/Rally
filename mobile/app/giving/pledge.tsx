/** Earnings pledge - Rally design (screen 206) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Pills, Group, Row, Note } from '@/components/studio/Kit';
import { Hero } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function Pledge() {
  const { colors } = useTheme(); const router = useRouter();
  const ben = useApi<any>('/api/giving/beneficiaries'); const list: any[] = ben.data?.items || ben.data?.beneficiaries || [];
  const [pct, setPct] = useState('10'); const [b, setB] = useState<any>(null); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/giving/pledge', 'POST', { sharePct: Number(pct), beneficiaryId: b.id }, 'Pledge'); setBusy(false); if (r !== undefined) Alert.alert('Pledge started', 'It shows on your page. You can pause it any time.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Earnings pledge" footer={<Footer label="Start pledge" onPress={go} loading={busy} disabled={!b} />}>
      <Hero icon="heart" tone="gold" title="Pledge part of your Earnings" body="A set share of each Gift goes to a cause you pick." />
      <View style={{ marginTop: 18 }}><Pills value={pct} onChange={setPct} options={['5', '10', '20', '50'].map((v) => ({ value: v, label: `${v}%` }))} /></View>
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginTop: 16, marginBottom: 7 }}>Beneficiary</Text>
      <Group>{list.map((c, i) => <Row key={c.id} title={c.name} icon={b?.id === c.id ? 'checkmark-circle' : 'ellipse-outline'} onPress={() => setB(c)} last={i === list.length - 1} />)}</Group>
      <View style={{ marginTop: 12 }}><Note>Pledges show on your page. You can pause a pledge any time.</Note></View>
    </Page>
  );
}
