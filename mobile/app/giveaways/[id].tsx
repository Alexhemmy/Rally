/** Giveaway detail - Rally design (screen 18). Entry is free; money never ranks or gates it. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials, Progress } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';
import { useHaptics } from '@/hooks/useHaptics';
import { closesIn, prizeText } from '@/lib/giveaway';

// Pure weights shown as full bars: the three scores are equal inputs; no money input exists.
const SCORES: { title: string; body: string; tone: 'teal' | 'violet' | 'coral' }[] = [
  { title: 'Activeness', body: 'Reactions, comments, live sessions.', tone: 'teal' },
  { title: 'Dedication', body: 'Weeks active and moments attended.', tone: 'violet' },
  { title: 'Passion', body: 'Translations, welcomes, helpful replies.', tone: 'coral' },
];

export default function GiveawayDetail() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/giveaways/${id}`); // TODO(api): { giveaway:{ favoriteName, poolAmount, currency, winnerCount, entryClosesAt, status, funded, entryCount, entered, eligibility:[{label,met}] } }
  const g = q.data?.giveaway || q.data || {};
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const open = g.status === 'open';
  const eligibility: { label: string; met: boolean }[] = g.eligibility || [];
  const blocked = eligibility.some((e) => !e.met);

  async function enter() {
    setBusy(true); setErr(''); impact('medium');
    try {
      const res: any = await api(`/api/giveaways/${id}/enter`, { method: 'POST' });
      impact('success');
      router.replace({ pathname: '/giveaways/entered', params: { id, entry: String(res?.entry?.number ?? res?.entryNumber ?? '') } } as any);
    } catch (e: any) { setErr(e?.message || 'Could not enter'); impact('error'); }
    finally { setBusy(false); }
  }

  const label = g.entered ? 'You are entered' : !open ? 'Entries closed' : 'Enter giveaway · Free';
  return (
    <Page title="" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label={label} onPress={enter} loading={busy} disabled={!open || !!g.entered || blocked || !q.data} />}>
      <Stack.Screen options={{ headerShown: false }} />
      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <LinearGradient colors={['#7A2D78', '#F5A623']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 16, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Initials name={g.favoriteName || 'F'} size={44} />
            <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800', flex: 1 }}>{g.favoriteName || 'A Favorite'}</Text>
          </View>
          <Text style={{ color: '#FFFFFFCC', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.8, marginTop: 18 }}>{(g.currency && g.currency !== 'NGN' ? 'PRIZE' : 'CASH') } GIVEAWAY</Text>
          <Text accessibilityRole="header" style={{ color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 }}>{g.poolAmount != null ? prizeText(g.poolAmount, g.currency) : '—'}{g.winnerCount ? ` · ${g.winnerCount} winners` : ''}</Text>
        </LinearGradient>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {[
            { v: open ? closesIn(g.entryClosesAt) : 'Closed', l: 'Closes in', c: colors.text },
            { v: g.funded ? 'Funded' : '—', l: 'In escrow', c: g.funded ? colors.teal : colors.text },
            { v: g.entryCount != null ? Number(g.entryCount).toLocaleString() : '—', l: 'Entered', c: colors.text },
          ].map((t) => (
            <View key={t.l} accessible accessibilityLabel={`${t.l}: ${t.v}`} style={{ flex: 1, padding: 12, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ color: t.c, fontSize: 17, fontWeight: '800' }} numberOfLines={1}>{t.v}</Text>
              <Text style={{ color: colors.mute, fontSize: 12.5 }}>{t.l}</Text>
            </View>
          ))}
        </View>
        <Cap>After the draw</Cap>
        <Group>
          <Row icon="trophy-outline" title="Results" onPress={() => router.push({ pathname: '/giveaways/results/[id]', params: { id } } as any)} />
          <Row icon="gift-outline" title="Claim your prize" onPress={() => router.push({ pathname: '/giveaways/claim/[id]', params: { id } } as any)} />
          <Row icon="finger-print-outline" title="Proof of the draw" onPress={() => router.push({ pathname: '/giveaways/proof/[id]', params: { id } } as any)} />
          <Row icon="flag-outline" title="Appeal a result" onPress={() => router.push('/giveaways/appeal' as any)} last />
        </Group>
        <Cap>How winners are picked</Cap>
        {SCORES.map((s) => (
          <View key={s.title} style={{ marginBottom: 14 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{s.title}</Text>
            <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 1, marginBottom: 8 }}>{s.body}</Text>
            <Progress pct={100} tone={s.tone} />
          </View>
        ))}
        <Note>Money never counts. Tokens, Gifts and subscriptions are not part of the draw. Entry is always free.</Note>
        {eligibility.length > 0 && (<>
          <Cap>{blocked ? 'To be eligible' : 'You are eligible'}</Cap>
          {eligibility.map((e) => (
            <View key={e.label} accessible accessibilityLabel={`${e.label}: ${e.met ? 'done' : 'not yet'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
              <Ionicons name={e.met ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={e.met ? colors.teal : colors.dim} />
              <Text style={{ color: e.met ? colors.text : colors.mute, fontSize: 16, flex: 1 }}>{e.label}</Text>
            </View>
          ))}
        </>)}
        {!!err && <Text accessibilityRole="alert" style={{ color: colors.coral, fontWeight: '700', marginTop: 12 }}>{err}</Text>}
      </>)}
    </Page>
  );
}
