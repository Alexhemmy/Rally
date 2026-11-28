/** Insights - Rally design (screen 95) */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Page, Pills, Cap, Tile, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function Insights() {
  const { colors } = useTheme();
  const [range, setRange] = useState<'7' | '28' | '90'>('28');
  const q = useApi<any>(`/api/favorites/me/insights?days=${range}`); // TODO(api)
  const d = q.data || {};
  const weeks: number[] = d.fansPerWeek || [];
  const max = Math.max(1, ...weeks);
  const v = (x: any) => (x == null ? '—' : String(x));

  return (
    <Page title="Insights" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}><Pills value={range} onChange={setRange} options={[{ value: '7', label: '7 days' }, { value: '28', label: '28 days' }, { value: '90', label: '90 days' }]} /></View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Tile label="Reach" value={v(d.reach)} delta={d.reachDelta} />
            <Tile label="New fans" value={v(d.newFans)} delta={d.newFansDelta} />
            <Tile label="Watch time" value={d.watchHours != null ? d.watchHours + 'h' : '—'} delta={d.watchDelta} tone={String(d.watchDelta || '').startsWith('-') ? 'down' : 'up'} />
            <Tile label="Replies" value={v(d.replies)} delta={d.repliesDelta} />
          </View>
          <Cap>New fans per week</Cap>
          <View accessibilityLabel={`New fans per week: ${weeks.join(', ')}`} style={{ height: 130, flexDirection: 'row', alignItems: 'flex-end', gap: 10, borderRadius: 20, padding: 14, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            {weeks.map((w, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <View style={{ width: '100%', height: `${Math.max(6, (w / max) * 82)}%`, borderRadius: 8, backgroundColor: i === weeks.length - 1 ? colors.gold2 : colors.gold, opacity: i === weeks.length - 1 ? 1 : 0.8 }} />
                <Text style={{ color: colors.dim, fontSize: 11, marginTop: 4 }}>Wk {i + 1}</Text>
              </View>
            ))}
          </View>
          {d.topMoment && (<><Cap>Top Moment</Cap><Group><Row icon="play-circle-outline" title={d.topMoment.title} body={d.topMoment.stats} last /></Group></>)}
          <View style={{ marginTop: 14 }}><Note icon="globe-outline" tone="mute">{d.audienceNote || 'Audience details appear once enough fans have joined.'}</Note></View>
        </>
      )}
    </Page>
  );
}
