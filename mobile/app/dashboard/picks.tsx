/** Favorite's Picks - Rally design (screen 231) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, HeaderLink, Group, Row, Cap, Loading } from '@/components/studio/Kit';
import { Initials, Radios } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

export default function Picks() {
  const { colors } = useTheme(); const router = useRouter();
  const q = useApi<any>('/api/favorites/me/picks'); // TODO(api): { picks:[{handle,name,role}], visibility }
  const [picks, setPicks] = useState<any[]>([]); const [vis, setVis] = useState<'everyone' | 'followers'>('everyone'); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data) { setPicks(q.data.picks || []); if (q.data.visibility) setVis(q.data.visibility); } }, [q.data]);
  async function save() { setBusy(true); const r = await act('/api/favorites/me/picks', 'PUT', { handles: picks.map((p) => p.handle), visibility: vis }, 'Picks'); setBusy(false); if (r !== undefined) Alert.alert('Saved', 'Your picks are updated.'); }
  return (
    <Page title="Favorite's Picks" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      <Text style={{ color: colors.mute, fontSize: 14, marginVertical: 10 }}>Favorites you recommend to your fans. Up to 6.</Text>
      {q.loading && !q.data ? <Loading /> : picks.map((p, i) => (
        <View key={p.handle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Initials name={p.name} size={42} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{p.name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{p.role}</Text></View>
          <Pressable onPress={() => setPicks(picks.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close-circle-outline" size={22} color={colors.mute} /></Pressable>
        </View>))}
      {picks.length < 6 && <Pressable onPress={() => router.push('/search' as any)} accessibilityRole="button" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 14 }}><Ionicons name="add" size={20} color={colors.text} /><Text style={{ color: colors.text, fontWeight: '800', fontSize: 15.5 }}>Add a Favorite</Text></Pressable>}
      <Cap>Who can see</Cap>
      <Radios value={vis} onChange={setVis} options={[{ value: 'everyone', label: 'Everyone' }, { value: 'followers', label: 'Only my followers' }]} />
    </Page>
  );
}
