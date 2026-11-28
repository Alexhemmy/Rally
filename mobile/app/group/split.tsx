/** Edit split for a Group Favorite (from screen 228). ?id= */
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function EditSplit() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/groups/${id}`); const m: any[] = (q.data?.group || q.data || {}).members || [];
  const [v, setV] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  useEffect(() => { setV(Object.fromEntries(m.map((x) => [x.id, String(x.sharePct)]))); }, [q.data]);
  const total = Object.values(v).reduce((a: number, b) => a + (Number(b) || 0), 0);
  async function go() { setBusy(true); const r = await act(`/api/groups/${id}/split`, 'PUT', { shares: m.map((x) => ({ memberId: x.id, sharePct: Number(v[x.id]) || 0 })) }, 'Split'); setBusy(false); if (r !== undefined) router.back(); } // TODO(api): members must approve
  return (
    <Page title="Edit split" footer={<Footer label="Save split" onPress={go} loading={busy} disabled={total !== 100} />}>
      {m.map((x) => <TextField key={x.id} label={`${x.name} (%)`} value={v[x.id] || ''} onChangeText={(t) => setV({ ...v, [x.id]: t.replace(/\D/g, '').slice(0, 3) })} keyboardType="number-pad" />)}
      <Text style={{ color: total === 100 ? colors.teal : colors.coral, fontWeight: '800', fontSize: 14, marginBottom: 12 }}>Total {total}%{total === 100 ? '' : ' (must be 100%)'}</Text>
      <Note>Members confirm a new split before it starts.</Note>
    </Page>
  );
}
