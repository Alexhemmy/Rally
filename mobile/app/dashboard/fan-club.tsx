/** Fan Club tiers - Rally design (screen 101) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Group, Row, ToggleRow, Footer, HeaderLink, Loading, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

type Tier = { id: string; name: string; priceNgn: string; perks: string };

export default function FanClub() {
  const { colors } = useTheme();
  const router = useRouter();
  const q = useApi<{ tiers: any[]; showMemberCount?: boolean }>('/api/favorites/me/fan-club'); // TODO(api)
  const [tiers, setTiers] = useState<Tier[]>([]); const [count, setCount] = useState(true); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data) { setTiers((q.data.tiers || []).map((t: any) => ({ id: t.id, name: t.name, priceNgn: String(t.priceNgn ?? ''), perks: Array.isArray(t.perks) ? t.perks.join('\n') : t.perks || '' }))); setCount(q.data.showMemberCount ?? true); } }, [q.data]);
  const upd = (i: number, p: Partial<Tier>) => setTiers((c) => c.map((t, j) => (j === i ? { ...t, ...p } : t)));

  async function save() {
    setBusy(true);
    try {
      await api('/api/favorites/me/fan-club', { method: 'PUT', body: JSON.stringify({ showMemberCount: count, tiers: tiers.map((t) => ({ id: t.id, name: t.name.trim(), priceNgn: Number(t.priceNgn), perks: t.perks.split('\n').map((x) => x.trim()).filter(Boolean) })) }) });
      router.back();
    } catch (e: any) { Alert.alert('Could not save', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Fan Club" right={<HeaderLink label="Preview" onPress={() => router.push('/favorite/me' as any)} />} footer={<Footer label="Save tiers" onPress={save} loading={busy} />}>
      {q.loading && !q.data ? <Loading /> : (
        <>
          <View style={{ gap: 12, marginTop: 10 }}>
            {tiers.map((t, i) => (
              <View key={t.id || i} style={{ padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1.5, borderColor: i === 0 ? colors.gold : colors.line }}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1.3 }}><TextField label="Tier name" value={t.name} onChangeText={(v) => upd(i, { name: v })} maxLength={24} /></View>
                  <View style={{ flex: 1 }}><TextField label="₦ per month" value={t.priceNgn} onChangeText={(v) => upd(i, { priceNgn: v.replace(/\D/g, '') })} keyboardType="number-pad" /></View>
                </View>
                <TextField label="Benefits (one per line)" value={t.perks} onChangeText={(v) => upd(i, { perks: v })} multiline style={{ height: 96, paddingTop: 14, textAlignVertical: 'top' }} />
                {tiers.length > 1 && <Pressable onPress={() => setTiers((c) => c.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel={`Remove ${t.name}`}><Text style={{ color: colors.coral, fontSize: 13.5, fontWeight: '700' }}>Remove tier</Text></Pressable>}
              </View>
            ))}
          </View>
          {tiers.length < 4 && (
            <Pressable onPress={() => setTiers((c) => [...c, { id: '', name: '', priceNgn: '', perks: '' }])} accessibilityRole="button" style={{ height: 52, marginTop: 12, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Ionicons name="add" size={20} color={colors.gold} /><Text style={{ color: colors.gold, fontSize: 15, fontWeight: '700' }}>Add a tier</Text>
            </Pressable>
          )}
          <View style={{ marginTop: 16 }}>
            <Group>
              <Row icon="calendar-outline" title="Billing" value="Monthly" />
              <ToggleRow icon="eye-outline" title="Show member count" value={count} onChange={setCount} last />
            </Group>
          </View>
          <View style={{ marginTop: 14 }}><Note>Members can cancel any time. Benefits you promise are shown before they join.</Note></View>
        </>
      )}
    </Page>
  );
}
