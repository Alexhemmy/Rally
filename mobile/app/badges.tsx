/** Badges - mockup 36. Your level with a Favorite and the badges you have earned. Levels are set by the Favorite and never affect giveaways or rankings. ?handle= (Favorite) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Page, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, Progress } from '@/components/studio/Kit2';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const ICON: Record<string, any> = { first: 'star', dayone: 'sparkles-outline', top10: 'trophy-outline', tenure: 'calendar-outline', streak: 'flame', translator: 'globe-outline', impact: 'water-outline', club: 'ribbon-outline', live: 'mic-outline' };
const TONES = ['gold', 'teal', 'violet', 'coral', 'violet', 'teal'] as const;

export default function Badges() {
  const { colors } = useTheme();
  const { handle } = useLocalSearchParams<{ handle?: string }>();
  // TODO(api): { favorite:{name}, level:{name,next,pct}, items:[{id,key,title,body,earned,earnedAt,by}] }. Streaks never reset on a missed day.
  const q = useApi<any>(`/api/users/me/badges${handle ? `?favorite=${encodeURIComponent(handle)}` : ''}`);
  const d = q.data || {}; const items: any[] = d.items || [];
  const earned = items.filter((b) => b.earned).length;
  const fav = String(d.favorite?.name || '').split(' ')[0];
  const mon = (iso?: string) => { const t = iso ? new Date(iso) : null; return t && !isNaN(t.getTime()) ? t.toLocaleDateString('en-NG', { month: 'short', year: 'numeric' }) : ''; };
  return (
    <Page title="Badges" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        {!!d.level && (
          <View style={{ marginTop: 12, padding: 18, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '800', letterSpacing: 0.8 }}>{fav ? `YOUR LEVEL FOR ${fav.toUpperCase()}` : 'YOUR LEVEL'}</Text>
                <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 30, fontWeight: '900', marginTop: 2 }}>{d.level.name}</Text>
              </View>
              {!!d.level.next && <Badge label={`Next: ${d.level.next}`} tone="violet" />}
            </View>
            {d.level.pct != null && <View style={{ marginTop: 12 }}><Progress pct={Number(d.level.pct)} /></View>}
            <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 21, marginTop: 10 }}>{d.level.pct != null ? `${Math.round(d.level.pct)}% of the way. ` : ''}Levels are set by {fav || 'the Favorite'} and never affect giveaways or rankings.</Text>
          </View>)}

        {!items.length ? <EmptyState icon="ribbon-outline" title="No badges yet" body="Show up, join a campaign or a club, and badges appear here." /> : (<>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><Cap>Earned</Cap><Text style={{ color: colors.mute, fontWeight: '800', fontSize: 14, marginTop: 18 }}>{earned} of {items.length}</Text></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {items.map((b, i) => {
              const c = colors[TONES[i % TONES.length]];
              return (
                <View key={b.id || i} accessible accessibilityLabel={`${b.title}. ${b.earned ? 'Earned' : 'Not earned yet'}. ${b.earned ? [b.by, mon(b.earnedAt)].filter(Boolean).join(' ') : b.body || ''}`}
                  style={{ width: '31.5%', flexGrow: 1, minHeight: 128, alignItems: 'center', padding: 10, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, opacity: b.earned ? 1 : 0.55 }}>
                  <View style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: b.earned ? c : colors.panel2, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={ICON[b.key] || 'ribbon-outline'} size={26} color={b.earned ? (c === colors.gold ? colors.onPrimary : '#fff') : colors.dim} />
                  </View>
                  <Text numberOfLines={2} style={{ color: b.earned ? colors.text : colors.mute, fontWeight: '800', fontSize: 14, textAlign: 'center', marginTop: 8 }}>{b.title}</Text>
                  <Text numberOfLines={3} style={{ color: colors.mute, fontSize: 12, textAlign: 'center', marginTop: 2 }}>{b.earned ? [b.by, mon(b.earnedAt)].filter(Boolean).join(' · ') || b.body : b.body}</Text>
                </View>);
            })}
          </View>
        </>)}
        <Note>Streaks reward showing up. Missing a day costs you nothing.</Note>
      </>)}
    </Page>
  );
}
