/** Link hub - Rally design (screen 160). Links are scanned for scams; payment links outside Rally are blocked. */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, HeaderLink, Loading, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type L = { id?: string; title: string; url: string };
const PAYMENT = /(paystack\.com\/pay|flutterwave|paypal\.me|cash\.app|opay|palmpay|bank|account)/i;
export default function LinkHub() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<{ links: L[] }>('/api/favorites/me/links'); // TODO(api)
  const [links, setLinks] = useState<L[]>([]); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data) setLinks(q.data.links || []); }, [q.data]);
  const upd = (i: number, p: Partial<L>) => setLinks((c) => c.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const move = (i: number, d: number) => setLinks((c) => { const n = [...c]; const j = i + d; if (j < 0 || j >= n.length) return c; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const bad = links.some((l) => PAYMENT.test(l.url));
  async function save() { setBusy(true); try { await api('/api/favorites/me/links', { method: 'PUT', body: JSON.stringify({ links: links.filter((l) => l.url.trim()) }) }); router.back(); } catch (e: any) { Alert.alert('Links', e.message || 'Could not save.'); } finally { setBusy(false); } }
  return (
    <Page title="Link hub" right={<HeaderLink label="Save" onPress={save} disabled={busy || bad} />}>
      <Text style={{ color: colors.mute, fontSize: 14.5, marginVertical: 12 }}>Links appear at the top of your page. Use the arrows to reorder.</Text>
      {q.loading && !q.data ? <Loading /> : links.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
          <View style={{ flex: 1 }}><TextField value={l.title} onChangeText={(v) => upd(i, { title: v })} placeholder="Title" /><TextField value={l.url} onChangeText={(v) => upd(i, { url: v })} placeholder="https://" autoCapitalize="none" keyboardType="url" error={PAYMENT.test(l.url) ? 'Payment links outside Rally are not allowed.' : undefined} /></View>
          <View style={{ paddingTop: 8, gap: 4 }}>
            <Pressable onPress={() => move(i, -1)} accessibilityRole="button" accessibilityLabel="Move up" hitSlop={6}><Ionicons name="chevron-up" size={20} color={colors.mute} /></Pressable>
            <Pressable onPress={() => move(i, 1)} accessibilityRole="button" accessibilityLabel="Move down" hitSlop={6}><Ionicons name="chevron-down" size={20} color={colors.mute} /></Pressable>
            <Pressable onPress={() => setLinks((c) => c.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel="Remove link" hitSlop={6}><Ionicons name="trash-outline" size={19} color={colors.coral} /></Pressable>
          </View>
        </View>))}
      {links.length < 8 && <Pressable onPress={() => setLinks((c) => [...c, { title: '', url: '' }])} accessibilityRole="button" style={{ height: 50, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}><Ionicons name="add" size={20} color={colors.gold} /><Text style={{ color: colors.gold, fontWeight: '700', fontSize: 15 }}>Add link</Text></Pressable>}
      <View style={{ marginTop: 14 }}><Note icon="shield-checkmark-outline" tone="mute">Rally checks every link for scams. Payment links outside Rally are not allowed.</Note></View>
    </Page>
  );
}
