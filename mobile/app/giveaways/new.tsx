/** New giveaway - Rally design (screen 47). Creator funds a prize; entry stays free for fans. */
import { useState } from 'react';
import { Text, View, Pressable, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Page, Footer, Cap, Group, Row, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { TextField, Segmented } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { act } from '@/lib/act';
import { useApi, ngn } from '@/lib/useApi';

const parseWhen = (s: string) => { const t = new Date(s.trim().replace(' ', 'T')); return isNaN(t.getTime()) ? null : t; };

export default function NewGiveaway() {
  const { colors } = useTheme();
  const router = useRouter();
  const me = useApi<any>('/api/users/me'); // TODO(api): { user:{ name, countryName } }
  const bal = useApi<any>('/api/favorites/me/earnings'); // TODO(api): balance in NGN (balance.availableNgn)
  const u = me.data?.user || me.data || {};
  const avail = bal.data?.balance?.availableNgn;
  const [pool, setPool] = useState('');
  const [winners, setWinners] = useState('');
  const [split, setSplit] = useState<'equal' | 'tiered'>('equal');
  const [opens, setOpens] = useState('');
  const [closes, setCloses] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const p = Number(pool), w = Number(winners);
  const o = parseWhen(opens), c = parseWhen(closes);
  const valid = p > 0 && w > 0 && !!o && !!c && c > o && (avail == null || p <= Number(avail));
  const each = p > 0 && w > 0 ? Math.floor(p / w) : null;

  async function go() {
    setBusy(true); setErr('');
    try {
      // TODO(api): create returns { giveaway:{ id } }; fund moves the prize into escrow and publishes
      const r: any = await api('/api/giveaways', { method: 'POST', body: JSON.stringify({ poolAmount: p, currency: 'NGN', winnerCount: w, split, entryOpensAt: o!.toISOString(), entryClosesAt: c!.toISOString() }) });
      const id = r?.giveaway?.id || r?.id;
      if (!id) throw new Error('Could not create the giveaway');
      const f = await act(`/api/giveaways/${id}/fund`, 'POST', undefined, 'Fund giveaway');
      router.replace(f !== undefined ? ({ pathname: '/giveaways/[id]', params: { id } } as any) : ({ pathname: '/giveaways/fund', params: { id } } as any));
    } catch (e: any) { setErr(e?.message || 'Could not create the giveaway'); }
    finally { setBusy(false); }
  }

  return (
    <Page title="New giveaway" footer={<Footer label="Fund and publish" onPress={go} loading={busy} disabled={!valid} />}>
      <Stack.Screen options={{ headerShown: false }} />
      {!!u.name && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
          <Initials name={u.name} size={44} />
          <Text style={{ color: colors.mute, fontSize: 15, flex: 1 }}>{u.name}{u.countryName ? ` · available in ${u.countryName}` : ''}</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
        <View style={{ flex: 1.5 }}><TextField label="Prize pool" value={pool} onChangeText={(t) => setPool(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="₦0" accessibilityLabel="Prize pool in naira" /></View>
        <View style={{ flex: 1 }}><TextField label="Winners" value={winners} onChangeText={(t) => setWinners(t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" placeholder="0" accessibilityLabel="Number of winners" /></View>
      </View>
      <Segmented options={[{ value: 'equal', label: 'Equal split' }, { value: 'tiered', label: 'Tiered' }]} value={split} onChange={setSplit} />
      {split === 'equal' && each != null && <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 8 }}>Each winner gets {ngn(each)}</Text>}
      <Cap>Entry window</Cap>
      <Group>
        <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}>
          <Text style={{ color: colors.mute, fontSize: 16, width: 70 }}>Opens</Text>
          <TextInput value={opens} onChangeText={setOpens} placeholder="2026-11-10 10:00" placeholderTextColor={colors.dim} accessibilityLabel="Entries open, year-month-day hour:minute" autoCapitalize="none" style={{ flex: 1, minHeight: 44, color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'right' }} />
        </View>
        <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }}>
          <Text style={{ color: colors.mute, fontSize: 16, width: 70 }}>Closes</Text>
          <TextInput value={closes} onChangeText={setCloses} placeholder="2026-11-16 20:00" placeholderTextColor={colors.dim} accessibilityLabel="Entries close, year-month-day hour:minute" autoCapitalize="none" style={{ flex: 1, minHeight: 44, color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'right' }} />
        </View>
      </Group>
      <Cap>Funding</Cap>
      <Group><Row icon="business-outline" title="Your earnings balance" body={avail != null ? `${ngn(avail)} available · held in escrow until the draw` : 'Held in escrow until the draw'} last /></Group>
      {avail != null && p > Number(avail) && <Text accessibilityRole="alert" style={{ color: colors.coral, fontSize: 13.5, marginTop: 8 }}>That is more than your available balance.</Text>}
      {!!o && !!c && c <= o && <Text accessibilityRole="alert" style={{ color: colors.coral, fontSize: 13.5, marginTop: 8 }}>Closing time must be after opening time.</Text>}
      <View style={{ gap: 12, marginTop: 14 }}>
        <Note icon="lock-closed-outline">Rally publishes a seed hash before entries open, so fans can verify the draw afterwards.</Note>
        <Note icon="people-outline">Winners come from three scores: activeness, dedication and passion. Tokens, Gifts and subscriptions are never used. Entry is free.</Note>
      </View>
      {!!err && <Text accessibilityRole="alert" style={{ color: colors.coral, fontWeight: '700', marginTop: 12 }}>{err}</Text>}
    </Page>
  );
}
