/** Page template - Rally design (screen 159) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Cap, Footer } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

const T: { id: string; icon: any; title: string; body: string; blocks: string[] }[] = [
  { id: 'music', icon: 'musical-notes-outline', title: 'Music', body: 'Releases, Sounds, tour dates', blocks: ['Header', 'Link hub', 'Featured Gifts', 'Pinned posts', 'Releases', 'Timeline'] },
  { id: 'film', icon: 'videocam-outline', title: 'Film and TV', body: 'Filmography, reels, press', blocks: ['Header', 'Reels', 'Filmography', 'Press', 'Link hub'] },
  { id: 'portfolio', icon: 'images-outline', title: 'Portfolio', body: 'Work grid, case studies', blocks: ['Header', 'Work grid', 'Case studies', 'Link hub'] },
  { id: 'services', icon: 'restaurant-outline', title: 'Menu and services', body: 'Items, prices, orders', blocks: ['Header', 'Menu', 'Orders', 'Link hub'] },
];
export default function Template() {
  const { colors } = useTheme();
  const router = useRouter();
  const cur = useApi<any>('/api/favorites/me/template'); // TODO(api)
  const [sel, setSel] = useState('music'); const [busy, setBusy] = useState(false);
  useEffect(() => { if (cur.data?.template) setSel(cur.data.template); }, [cur.data]);
  const t = T.find((x) => x.id === sel)!;
  async function save() { setBusy(true); try { await api('/api/favorites/me/template', { method: 'PUT', body: JSON.stringify({ template: sel }) }); router.back(); } catch (e: any) { Alert.alert('Template', e.message || 'Could not save.'); } finally { setBusy(false); } }
  return (
    <Page title="Page template" footer={<Footer label="Use this template" onPress={save} loading={busy} />}>
      <Text style={{ color: colors.mute, fontSize: 14.5, marginVertical: 12 }}>Your page layout follows your field. You can reorder blocks later.</Text>
      <View style={{ gap: 10 }} accessibilityRole="radiogroup">
        {T.map((x) => { const on = x.id === sel; return (
          <Pressable key={x.id} onPress={() => setSel(x.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingHorizontal: 14, borderRadius: 18, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel }}>
            <Ionicons name={x.icon} size={24} color={colors.text} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{x.title}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{x.body}</Text></View>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View>
          </Pressable>); })}
      </View>
      <Cap>Preview blocks</Cap>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{t.blocks.map((b) => <View key={b} style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>{b.toUpperCase()}</Text></View>)}</View>
    </Page>
  );
}
