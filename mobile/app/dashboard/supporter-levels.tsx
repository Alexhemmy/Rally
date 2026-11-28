/** Supporter thresholds - Rally design (screen 223). Levels follow time and activity as well as Gifts, so nobody can buy a top spot. */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, HeaderLink, Note, Loading } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

const DEF = [{ id: 'bronze', name: 'Bronze', gifts: 3, months: 1, icon: 'star' }, { id: 'gold', name: 'Gold', gifts: 10, months: 3, icon: 'star' }, { id: 'diamond', name: 'Diamond', gifts: 25, months: 12, icon: 'ribbon' }];
export default function SupporterLevels() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/favorites/me/supporter-levels'); // TODO(api): { levels:[{id,name,gifts,months}] }
  const [lv, setLv] = useState<any[]>(DEF); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data?.levels?.length) setLv(q.data.levels.map((l: any, i: number) => ({ icon: DEF[i]?.icon || 'star', ...l }))); }, [q.data]);
  const set = (i: number, k: 'gifts' | 'months', v: string) => setLv(lv.map((l, j) => (j === i ? { ...l, [k]: Number(v.replace(/\D/g, '')) || 0 } : l)));
  async function save() { setBusy(true); const r = await act('/api/favorites/me/supporter-levels', 'PUT', { levels: lv.map(({ id, gifts, months }) => ({ id, gifts, months })) }, 'Levels'); setBusy(false); if (r !== undefined) Alert.alert('Saved', 'Your supporter levels are updated.'); }
  return (
    <Page title="Supporter levels" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      <Text style={{ color: colors.mute, fontSize: 14, marginVertical: 10 }}>Levels are about showing up, not spending.</Text>
      {q.loading && !q.data ? <Loading /> : lv.map((l, i) => (
        <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={l.icon} size={20} color={colors.gold} /></View>
          <Text style={{ flex: 1, color: colors.text, fontSize: 16, fontWeight: '800' }}>{l.name}</Text>
          <View style={{ width: 64 }}><TextField value={String(l.gifts)} onChangeText={(v) => set(i, 'gifts', v)} keyboardType="number-pad" accessibilityLabel={`${l.name} Gifts`} style={{ textAlign: 'center' }} /></View><Text style={{ color: colors.mute, fontSize: 12.5, marginBottom: 14 }}>Gifts or</Text>
          <View style={{ width: 64 }}><TextField value={String(l.months)} onChangeText={(v) => set(i, 'months', v)} keyboardType="number-pad" accessibilityLabel={`${l.name} months`} style={{ textAlign: 'center' }} /></View><Text style={{ color: colors.mute, fontSize: 12.5, marginBottom: 14 }}>mo</Text>
        </View>))}
      <Note>Levels follow time and activity as well as Gifts, so nobody can buy a top spot.</Note>
    </Page>
  );
}
