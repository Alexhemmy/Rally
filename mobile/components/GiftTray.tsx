/** Gift Tray sheet - Rally design (screen 108). Uses /api/gifts/catalog and POST /api/gifts/send (existing). */
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

type Item = { id: string; slug: string; name: string; tokenCost: number };
const EMOJI: Record<string, string> = { heart: '❤️', flame: '🔥', clap: '👏', crown: '👑', spark: '⭐', drum: '🥁', mic: '🎤', vinyl: '💿' };
const NGN_PER_TOKEN = 9.6; // TODO(api): read the rate from the packs endpoint

export function GiftTray({ visible, onClose, handle, name, context, momentId, onSent }: { visible: boolean; onClose: () => void; handle: string; name: string; context?: string; momentId?: string; onSent?: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const cat = useApi<{ items: Item[] }>(visible ? '/api/gifts/catalog' : null);
  const wal = useApi<{ wallet: any }>(visible ? '/api/tokens/wallet' : null);
  const [sel, setSel] = useState<string | null>(null);
  const [anon, setAnon] = useState(false); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const items = cat.data?.items || [];
  useEffect(() => { if (!sel && items.length) setSel(items[0].id); }, [items.length]);
  const g = items.find((i) => i.id === sel);
  const balance = Number(wal.data?.wallet?.balance ?? 0);
  const short = !!g && balance < g.tokenCost;

  async function send() {
    if (!g) return;
    if (short) { onClose(); router.push('/buy-tokens' as any); return; }
    setBusy(true); impact('medium');
    try {
      const r: any = await api('/api/gifts/send', { method: 'POST', body: JSON.stringify({ favoriteHandle: handle, catalogItemId: g.id, isAnonymous: anon, momentId, message: note.trim() || undefined }) }); // TODO(api): message field
      impact('success'); onSent?.(); onClose();
      const held = r?.gift?.status === 'held' || r?.status === 'held' || r?.gift?.status === 'review';
      if (held) router.push({ pathname: '/gift-sent', params: { held: '1', name, gift: g.name } } as any);
    } catch (e: any) { Alert.alert('Gift not sent', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ScrollView style={{ maxHeight: 520 }} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 }} accessibilityRole="radiogroup">
          {items.map((i) => { const on = i.id === sel; return (
            <Pressable key={i.id} onPress={() => { impact('selection'); setSel(i.id); }} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${i.name}, ${i.tokenCost} Tokens`}
              style={{ width: '30.5%', alignItems: 'center', paddingVertical: 12, borderRadius: 18, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '14' : colors.panel2 }}>
              <Text style={{ fontSize: 28 }}>{EMOJI[i.slug] || '🎁'}</Text>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 4 }}>{i.name}</Text>
              <Text style={{ color: colors.mute, fontSize: 12 }}>{i.tokenCost} Tokens</Text>
            </Pressable>); })}
        </View>
        {g && (
          <View style={{ marginTop: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 24 }}>{EMOJI[g.slug] || '🎁'}</Text></View>
              <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>Send {g.name} to {name.split(' ')[0]}</Text>{!!context && <Text style={{ color: colors.mute, fontSize: 13 }}>{context}</Text>}</View>
            </View>
            <View style={{ marginTop: 12 }}>
              {[['Price', `${g.tokenCost} Tokens · ${ngn(Math.round(g.tokenCost * NGN_PER_TOKEN))}`], ['Balance after', `${Math.max(0, balance - g.tokenCost).toLocaleString()} Tokens`]].map(([l, v]) => (
                <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}><Text style={{ color: colors.mute, fontSize: 14 }}>{l}</Text><Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{v}</Text></View>))}
            </View>
            <View style={{ marginTop: 8 }}>
              <TextInput value={note} onChangeText={setNote} maxLength={140} placeholder="Add a note (optional)" placeholderTextColor={colors.dim} accessibilityLabel="Gift note" style={{ height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.panel2, color: colors.text, paddingHorizontal: 14, fontSize: 15 }} />
              <Text style={{ color: colors.dim, fontSize: 12, textAlign: 'right', marginTop: 4 }}>{note.length}/140</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <Ionicons name="person-outline" size={20} color={colors.gold} /><Text style={{ flex: 1, color: colors.text, fontSize: 15, fontWeight: '600' }}>Show my name</Text>
              <Switch value={!anon} onValueChange={(v) => setAnon(!v)} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />
            </View>
            {short && <Text style={{ color: colors.coral, fontSize: 13, marginTop: 8 }}>You need {g.tokenCost - balance} more Tokens for this Gift.</Text>}
          </View>
        )}
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingBottom: 8 }}>
        <GradientButton label={short ? 'Get more Tokens' : g ? `Send Gift · ${g.tokenCost} Tokens` : 'Send Gift'} onPress={send} loading={busy} disabled={!g || busy} fullWidth />
        <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'center', marginTop: 8 }}>Gifts do not change anyone's rank.</Text>
      </View>
    </BottomSheet>
  );
}
