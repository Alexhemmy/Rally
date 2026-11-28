/** Moment insights - Rally design (screen 124) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { Page, Tile, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';
import { compact } from '@/lib/moments';

export default function MomentInsights() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/moments/${id}/insights`); // TODO(api)
  const d = q.data?.insights || q.data || {};
  const drop: number[] = d.dropOff || [];
  const n = (x: any) => (x == null ? '—' : compact(Number(x)));
  return (
    <Page title="Moment insights" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ padding: 14, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 8 }}>
            <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{d.title || 'Moment'}</Text>
            <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 2 }}>{d.postedAgo ? `Posted ${d.postedAgo}` : ''}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            <Tile label="Views" value={n(d.views)} delta={d.viewsToday ? `+${compact(d.viewsToday)} today` : undefined} />
            <Tile label="Watched past 10s" value={d.watched10 != null ? Math.round(d.watched10 * 100) + '%' : '—'} />
            <Tile label="Likes" value={n(d.likes)} />
            <Tile label="Gifts" value={d.gifts != null ? Number(d.gifts).toLocaleString() : '—'} />
          </View>
          {!!drop.length && (<>
            <Cap>Where viewers drop off</Cap>
            <View accessibilityLabel={`Viewer retention: ${drop.join(', ')} percent`} style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 14, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
              {drop.map((v, i) => <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}><View style={{ width: '100%', height: `${Math.max(6, v * 0.85)}%`, borderRadius: 6, backgroundColor: colors.gold, opacity: 0.55 + 0.45 * (v / 100) }} /><Text style={{ color: colors.dim, fontSize: 10.5, marginTop: 4 }}>{i * 8}s</Text></View>)}
            </View>
          </>)}
          {!!d.tip && <View style={{ marginTop: 14 }}><Note icon="sparkles-outline" tone="mute">{d.tip}</Note></View>}
        </>
      )}
    </Page>
  );
}
