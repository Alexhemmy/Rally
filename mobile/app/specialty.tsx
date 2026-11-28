/** Your specialty - Rally design (screen 156): industry, specialties (up to 3). */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Cap, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { Chip, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Specialty() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<{ industries: any[] }>('/api/discover/taxonomy');
  const [ind, setInd] = useState<string | null>(null); const [sel, setSel] = useState<string[]>([]); const [find, setFind] = useState(''); const [busy, setBusy] = useState(false);
  const inds = q.data?.industries || [];
  useEffect(() => { if (!ind && inds.length) setInd(inds[0].slug || inds[0].id); }, [inds.length]);
  const cur = inds.find((i) => (i.slug || i.id) === ind);
  const specs: any[] = (cur?.specialties || cur?.categories || []).filter((s: any) => !find || s.name.toLowerCase().includes(find.toLowerCase()));
  const toggle = (s: string) => setSel((c) => c.includes(s) ? c.filter((x) => x !== s) : c.length >= 3 ? c : [...c, s]);
  async function save() { setBusy(true); try { await api('/api/favorites/me', { method: 'PATCH', body: JSON.stringify({ specialties: sel, industry: ind }) }); router.back(); } catch (e: any) { Alert.alert('Specialty', e.message || 'Could not save.'); } finally { setBusy(false); } } // TODO(api)
  return (
    <Page title="Your specialty" footer={<><Text style={{ color: colors.mute, textAlign: 'center', fontSize: 13, marginTop: 6 }}>{sel.length} selected</Text><Footer label="Continue" onPress={save} loading={busy} disabled={!sel.length} /></>}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '800', marginTop: 12 }}>What do you do?</Text>
      <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, marginVertical: 8 }}>Fans find you by specialty. Pick one main field, then up to three.</Text>
      <TextField value={find} onChangeText={setFind} placeholder="Search fields" left={<Ionicons name="search" size={18} color={colors.mute} />} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <Cap>Industry</Cap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{inds.map((i) => <Chip key={i.slug || i.id} label={i.name} active={(i.slug || i.id) === ind} onPress={() => setInd(i.slug || i.id)} />)}</View>
        <Cap>{cur ? `${cur.name} specialties` : 'Specialties'}</Cap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{specs.map((s) => <Chip key={s.slug || s.id} label={s.name} active={sel.includes(s.slug || s.id)} onPress={() => toggle(s.slug || s.id)} />)}</View>
        <View style={{ marginTop: 14 }}><Note icon="sparkles-outline" tone="mute">Cannot find yours? Suggest a specialty. We review suggestions weekly.</Note></View>
      </>)}
    </Page>
  );
}
