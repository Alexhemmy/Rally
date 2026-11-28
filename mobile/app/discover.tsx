/** Discover - Rally design (screen 14). Search, topic chips, Rising this week, Browse by field, Most loved. Every older destination stays reachable under "More". */
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Badge, Initials } from '@/components/studio/Kit2';
import { Group, Row } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { artFor } from '@/lib/art';
import { compact } from '@/lib/moments';
import { useApi } from '@/lib/useApi';

const TOPICS = ['For you', 'Music', 'Comedy', 'Film', 'Sports', 'Faith', 'Writers', 'Artisans'];
const FIELDS: { k: string; label: string; icon: keyof typeof Ionicons.glyphMap; g: [string, string] }[] = [
  { k: 'music', label: 'Music', icon: 'disc-outline', g: ['#5B3FD1', '#8B7BFF'] }, { k: 'comedy', label: 'Comedy', icon: 'mic-outline', g: ['#C0401B', '#FF5468'] },
  { k: 'writers', label: 'Writers', icon: 'book-outline', g: ['#12806B', '#33D6B5'] }, { k: 'artisans', label: 'Artisans', icon: 'brush-outline', g: ['#B35A0B', '#FFB429'] },
];
const MORE: { href: string; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { href: '/rankings', label: 'Rankings', icon: 'trophy-outline' }, { href: '/cityrankings', label: 'City lanes', icon: 'location-outline' }, { href: '/live', label: 'Live', icon: 'radio-outline' },
  { href: '/campaigns', label: 'Campaigns', icon: 'heart-outline' }, { href: '/giving', label: 'Give', icon: 'heart-circle-outline' }, { href: '/rivalries', label: 'Rivalries', icon: 'flash-outline' },
  { href: '/giveaways', label: 'Giveaways', icon: 'gift-outline' }, { href: '/store', label: 'Store', icon: 'bag-handle-outline' }, { href: '/merch', label: 'Merch', icon: 'shirt-outline' },
  { href: '/predictions', label: 'Predictions', icon: 'analytics-outline' }, { href: '/subscriptions', label: 'Fan Clubs', icon: 'star-outline' }, { href: '/fangifts', label: 'Fan Gifts', icon: 'gift-outline' },
  { href: '/collections', label: 'Collections', icon: 'albums-outline' }, { href: '/junior', label: 'Junior Favorites', icon: 'leaf-outline' },
];

export default function Discover() {
  const { colors } = useTheme(); const router = useRouter();
  const [topic, setTopic] = useState('For you');
  const rising = useApi<any>(`/api/discover/rising${topic === 'For you' ? '' : `?field=${encodeURIComponent(topic.toLowerCase())}`}`); // TODO(api): { items:[{handle,name,category,fans}] }
  const top = useApi<any>('/api/rankings?scope=here&period=top'); // existing; shape { items|rankings:[{handle,name,category,change}] }
  const r: any[] = rising.data?.items || rising.data?.favorites || []; const t: any[] = (top.data?.items || top.data?.rankings || []).slice(0, 3);
  const H = ({ label, action, onAction }: { label: string; action?: string; onAction?: () => void }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 10 }}>
      <Text accessibilityRole="header" style={{ color: colors.mute, fontSize: 13, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase' }}>{label}</Text>
      {!!action && <Text onPress={onAction} accessibilityRole="button" style={{ color: colors.gold, fontSize: 14.5, fontWeight: '800', paddingVertical: 8 }}>{action}</Text>}
    </View>);
  return (
    <Screen edges={['top', 'left', 'right']} scroll>
      <Pressable onPress={() => router.push('/search' as any)} accessibilityRole="search" accessibilityLabel="Search Favorites, specialties, places" style={{ height: 56, borderRadius: 18, borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.panel, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, marginTop: 8 }}>
        <Ionicons name="search" size={20} color={colors.text} /><Text style={{ color: colors.dim, fontSize: 16 }}>Search Favorites, specialties, places</Text>
      </Pressable>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }} accessibilityRole="tablist">
        {TOPICS.map((x) => { const on = x === topic; return <Pressable key={x} onPress={() => setTopic(x)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ paddingHorizontal: 18, height: 40, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? colors.text : colors.panel2 }}><Text style={{ color: on ? colors.ink : colors.text, fontWeight: '700', fontSize: 14.5 }}>{x}</Text></Pressable>; })}
      </ScrollView>
      <H label="Rising this week" action="See all" onAction={() => router.push('/rankings' as any)} />
      {r.length === 0 ? <Text style={{ color: colors.mute, fontSize: 14 }}>{rising.loading ? 'Loading…' : 'No one is rising here yet.'}</Text> : (
        <FlatList horizontal data={r} keyExtractor={(x) => x.handle} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }} renderItem={({ item }) => { const [a, b] = artFor(item.handle); return (
          <Pressable onPress={() => router.push({ pathname: '/favorite/[handle]', params: { handle: item.handle } } as any)} accessibilityRole="button" accessibilityLabel={`${item.name}, ${item.category}, rising`}>
            <LinearGradient colors={[a, b]} style={{ width: 128, height: 148, borderRadius: 22, padding: 10, justifyContent: 'space-between' }}>
              <View style={{ alignSelf: 'flex-start' }}><Badge label="Rising" tone="coral" /></View>
              <View><Text style={{ color: '#fff', fontSize: 15.5, fontWeight: '900' }} numberOfLines={1}>{item.name}</Text><Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>{[item.category, item.fans != null && compact(item.fans)].filter(Boolean).join(' · ')}</Text></View>
            </LinearGradient>
          </Pressable>); }} />)}
      <H label="Browse by field" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {FIELDS.map((f) => <Pressable key={f.k} onPress={() => router.push({ pathname: '/browse', params: { field: f.k } } as any)} accessibilityRole="button" accessibilityLabel={`Browse ${f.label}`} style={{ width: '48.5%' }}>
          <LinearGradient colors={f.g} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 58, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 }}><Text style={{ color: '#fff', fontSize: 17, fontWeight: '900' }}>{f.label}</Text><Ionicons name={f.icon} size={24} color="rgba(255,255,255,0.85)" /></LinearGradient>
        </Pressable>)}
      </View>
      <H label="Most loved in Nigeria" action="Gospel · this week" onAction={() => router.push('/rankings' as any)} />
      {t.map((x, i) => { const ch = Number(x.change ?? 0); return (
        <Pressable key={x.handle || i} onPress={() => router.push({ pathname: '/favorite/[handle]', params: { handle: x.handle } } as any)} accessibilityRole="button" accessibilityLabel={`${i + 1}, ${x.name || x.handle}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62 }}>
          <Text style={{ width: 20, color: colors.gold, fontSize: 18, fontWeight: '900' }}>{i + 1}</Text><Initials name={x.name || x.handle} size={44} />
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16.5, fontWeight: '800' }}>{x.name || x.handle}</Text><Text style={{ color: colors.mute, fontSize: 13 }}>{x.category}</Text></View>
          <Text style={{ color: ch > 0 ? colors.teal : colors.dim, fontWeight: '800', fontSize: 14 }}>{ch > 0 ? `▲ ${ch}` : '—'}</Text>
        </Pressable>); })}
      <H label="More" />
      <Group>{MORE.map((m, i) => <Row key={m.href} icon={m.icon} title={m.label} onPress={() => router.push(m.href as any)} last={i === MORE.length - 1} />)}</Group>
      <View style={{ height: 24 }} />
    </Screen>
  );
}
