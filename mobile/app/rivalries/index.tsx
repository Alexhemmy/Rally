/** Rivalry feed - Rally design (screen 216). Opt-in, moderated banter. No money wagering. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Pills, Loading, Failed, Note, Cap, Group, Row } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

type Tab = 'active' | 'mine' | 'past';
export default function Rivalries() {
  const { colors } = useTheme(); const router = useRouter();
  const [tab, setTab] = useState<Tab>('active');
  const q = useApi<any>(`/api/rivalries?scope=${tab}`); // existing endpoint; TODO(api): scope filter and item shape { id, a:{name}, b:{name}, level, day, days }
  const list: any[] = (q.data?.rivalries || q.data?.items || []).map((r: any) => ({ id: r.id, a: r.a?.name || r.favoriteA?.displayName || r.challenger?.displayName || r.aName || '?', b: r.b?.name || r.favoriteB?.displayName || r.opponent?.displayName || r.bName || '?', level: r.level ?? r.heat, day: r.day, days: r.days ?? 7 }));
  return (
    <Page title="Rivalries" onRefresh={q.reload} refreshing={q.loading} right={<Text onPress={() => router.push('/rivalries/new' as any)} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '800', fontSize: 15 }}>New</Text>}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'active', label: 'Active' }, { value: 'mine', label: 'Mine' }, { value: 'past', label: 'Past' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : list.length === 0 ? <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 20, textAlign: 'center' }}>No Rivalries here yet.</Text> : list.map((r) => (
        <Pressable key={r.id} onPress={() => router.push({ pathname: tab === 'past' ? '/rivalries/result/[id]' : '/rivalries/timeline/[id]', params: { id: r.id } } as any)} accessibilityRole="button" accessibilityLabel={`${r.a} versus ${r.b}`}
          style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 12, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', alignSelf: 'stretch' }}>
            <View style={{ alignItems: 'center', gap: 4 }}><Initials name={r.a} size={46} /><Text style={{ color: colors.text, fontWeight: '800' }}>{r.a.split(' ')[0]}</Text></View>
            <Text style={{ color: colors.gold, fontSize: 22, fontWeight: '900' }}>VS</Text>
            <View style={{ alignItems: 'center', gap: 4 }}><Initials name={r.b} size={46} /><Text style={{ color: colors.text, fontWeight: '800' }}>{r.b.split(' ')[0]}</Text></View>
          </View>
          <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 10 }}>{[r.level != null && `Level ${r.level}`, r.day != null && `Day ${r.day} of ${r.days}`].filter(Boolean).join(' · ')}</Text>
        </Pressable>))}
      <Cap>More</Cap>
      <Group>
        <Row icon="trophy-outline" title="Trophies" onPress={() => router.push('/rivalries/trophies' as any)} />
        <Row icon="megaphone-outline" title="Call someone out" onPress={() => router.push('/rivalries/callout' as any)} />
        <Row icon="enter-outline" title="Join a Rivalry" onPress={() => router.push('/rivalries/join' as any)} />
        <Row icon="snow-outline" title="Cooldowns" onPress={() => router.push('/rivalries/cooldown' as any)} />
        <Row icon="document-text-outline" title="Conduct rules" onPress={() => router.push('/rivalries/conduct' as any)} />
        <Row icon="settings-outline" title="Rivalry settings" onPress={() => router.push('/rivalries/settings' as any)} last />
      </Group>
      <Note icon="shield-checkmark-outline" tone="teal">Rivalries are opt-in banter. No money is wagered and Gifts never decide a winner.</Note>
    </Page>
  );
}
