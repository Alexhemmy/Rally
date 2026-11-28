/** Gift a fan - Rally design (screen 184). ?handle=&name=&level= */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { artFor } from '@/lib/art';
import { useApi } from '@/lib/useApi';

export default function GiftAFan() {
  const { colors } = useTheme(); const router = useRouter();
  const { handle, name, level } = useLocalSearchParams<{ handle: string; name?: string; level?: string }>();
  const cat = useApi<{ items: { id: string; slug: string; name: string; tokenCost: number }[] }>('/api/gifts/catalog');
  const items = (cat.data?.items || []).slice(0, 6);
  const [sel, setSel] = useState<string | null>(null); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const g = items.find((i) => i.id === (sel || items[0]?.id));
  async function send() {
    if (!g) return; setBusy(true);
    const r = await act('/api/fan-gifts', 'POST', { toHandle: handle, catalogItemId: g.id, message: msg.trim() || undefined }, 'Fan Gift'); // TODO(api)
    setBusy(false);
    if (r !== undefined) router.replace({ pathname: '/gift-sent', params: { name: name || handle, gift: g.name } } as any);
  }
  return (
    <Page title="Gift a fan" footer={<Footer label={g ? `Send · ${g.tokenCost} Tokens` : 'Send'} onPress={send} loading={busy} disabled={!g} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <Initials name={name || handle || ''} size={44} /><View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{name || handle}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>Supporter{level ? ` · Level ${level}` : ''}</Text></View>
      </View>
      <Cap>Choose</Cap>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }} accessibilityRole="radiogroup">
        {items.map((i) => { const on = i.id === (g?.id); const [a, b] = artFor(i.slug); return (
          <Pressable key={i.id} onPress={() => setSel(i.id)} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${i.name}, ${i.tokenCost} Tokens`} style={{ width: '48%' }}>
            <LinearGradient colors={[a, b]} style={{ height: 150, borderRadius: 18, justifyContent: 'flex-end', padding: 12, borderWidth: on ? 3 : 0, borderColor: colors.text }}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 14 }}>{i.name} · {i.tokenCost}</Text></LinearGradient>
          </Pressable>); })}
      </View>
      <View style={{ marginTop: 14 }}><TextField label="Message (optional)" value={msg} onChangeText={setMsg} maxLength={140} placeholder="Thank you for always coming to my lives" /></View>
      <Note icon="heart" tone="teal">Fan Gifts use your Tokens. The fan keeps them in their Wallet and cannot cash them out.</Note>
    </Page>
  );
}
