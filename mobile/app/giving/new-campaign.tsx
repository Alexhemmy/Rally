/** Create campaign - Rally design (screen 201) */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Footer, Group, Row, ToggleRow, Note } from '@/components/studio/Kit';
import { DateFields } from '@/components/DateFields';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function NewCampaign() {
  const { colors } = useTheme(); const router = useRouter();
  const ben = useApi<any>('/api/giving/beneficiaries'); const list: any[] = ben.data?.items || ben.data?.beneficiaries || [];
  const [title, setTitle] = useState(''); const [b, setB] = useState<any>(null); const [goal, setGoal] = useState(''); const [ends, setEnds] = useState(''); const [share, setShare] = useState(false); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/giving/campaigns', 'POST', { title: title.trim(), beneficiaryId: b.id, goalNgn: Number(goal), endsOn: ends, shareEarningsPct: share ? 10 : 0 }, 'Campaign'); setBusy(false); if (r !== undefined) { Alert.alert('Launched', 'Your campaign is live.', [{ text: 'OK', onPress: () => router.back() }]); } } // TODO(api)
  return (
    <Page title="New campaign" footer={<Footer label="Launch campaign" onPress={go} loading={busy} disabled={!title.trim() || !b || Number(goal) <= 0 || !ends} />}>
      <TextField label="Campaign title" value={title} onChangeText={setTitle} maxLength={60} />
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>Beneficiary</Text>
      <Group>{list.map((c, i) => <Row key={c.id} title={c.name} icon={b?.id === c.id ? 'checkmark-circle' : 'ellipse-outline'} onPress={() => setB(c)} last={i === list.length - 1} />)}</Group>
      <View style={{ height: 14 }} />
      <TextField label="Goal (₦)" value={goal} onChangeText={(t) => setGoal(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="500000" />
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>Ends</Text>
      <TextField value={ends} onChangeText={setEnds} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" maxLength={10} />
      <Group><ToggleRow icon="heart-outline" title="Share my earnings" body="10% of your Gift Points go to this campaign" value={share} onChange={setShare} last /></Group>
      <View style={{ marginTop: 12 }}><Note>100% of money goes to the beneficiary. Rally takes no share of campaign Gifts.</Note></View>
    </Page>
  );
}
