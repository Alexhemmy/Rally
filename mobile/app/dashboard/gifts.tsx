/** Gifts and thank-yous - Rally design (screen 91) */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Page, Cap, Group, ToggleRow, HeaderLink, Loading, Note } from '@/components/studio/Kit';
import { Chip, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type Settings = { acceptGifts: boolean; supporterWall: boolean; allowAnonymous: boolean; giftTypes: string[]; thankYou: string };
const DEFAULTS: Settings = { acceptGifts: true, supporterWall: true, allowAnonymous: true, giftTypes: [], thankYou: '' };

export default function GiftSettings() {
  const { colors } = useTheme();
  const cat = useApi<{ items: { id: string; name: string; slug?: string }[] }>('/api/gifts/catalog');
  const cur = useApi<Partial<Settings>>('/api/favorites/me/gift-settings'); // TODO(api)
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (cur.data) setS({ ...DEFAULTS, ...cur.data }); }, [cur.data]);
  const set = (p: Partial<Settings>) => setS((c) => ({ ...c, ...p }));
  const items = cat.data?.items || [];
  const toggleGift = (id: string) => set({ giftTypes: s.giftTypes.includes(id) ? s.giftTypes.filter((x) => x !== id) : [...s.giftTypes, id] });

  async function save() {
    setBusy(true);
    try { await api('/api/favorites/me/gift-settings', { method: 'PUT', body: JSON.stringify(s) }); Alert.alert('Saved', 'Your Gift settings are updated.'); }
    catch (e: any) { Alert.alert('Could not save', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Gifts" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      {cur.loading && !cur.data && !cur.error ? <Loading /> : (
        <>
          <View style={{ marginTop: 8 }}>
            <Group>
              <ToggleRow icon="gift-outline" title="Accept Gifts" value={s.acceptGifts} onChange={(v) => set({ acceptGifts: v })} />
              <ToggleRow icon="eye-outline" title="Show supporter wall" value={s.supporterWall} onChange={(v) => set({ supporterWall: v })} />
              <ToggleRow icon="ban-outline" title="Allow anonymous Gifts" value={s.allowAnonymous} onChange={(v) => set({ allowAnonymous: v })} last />
            </Group>
          </View>
          <Cap>Gifts fans can send</Cap>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {items.map((g) => <Chip key={g.id} label={g.name} active={s.giftTypes.length === 0 || s.giftTypes.includes(g.id)} onPress={() => toggleGift(g.id)} />)}
          </View>
          <Cap>Automatic thank-you</Cap>
          <TextField value={s.thankYou} onChangeText={(t) => set({ thankYou: t })} multiline maxLength={160} placeholder="Thank you for showing up for me. Your Gift means more than you know." style={{ height: 100, paddingTop: 14, textAlignVertical: 'top' }} />
          <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'right', marginTop: -6 }}>{s.thankYou.length} / 160</Text>
          <View style={{ marginTop: 14 }}><Note>You keep 70% of each Gift after fees. Fans see prices in Tokens and naira before they pay.</Note></View>
        </>
      )}
    </Page>
  );
}
