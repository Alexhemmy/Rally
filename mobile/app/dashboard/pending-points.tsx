/** Pending Gift Points - Rally design (screen 168) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Tile, Cap, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function PendingPoints() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/favorites/me/pending'); // TODO(api)
  const d = q.data || {}; const n = (x: any) => (x == null ? '—' : Number(x).toLocaleString());
  return (
    <Page title="Pending Gift Points" onRefresh={q.reload} refreshing={q.loading}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}><Tile label="Available" value={n(d.available)} /><Tile label="Pending" value={n(d.pending)} /></View>
        <Cap>Waiting</Cap>
        <Group>{(d.waiting || []).map((w: any, i: number, a: any[]) => <Row key={w.id || i} icon="time-outline" title={w.title} body={w.body} last={i === a.length - 1} right={<Text style={{ color: colors.text, fontWeight: '800' }}>{n(w.points)}</Text>} />)}</Group>
        {!!(d.onHold || []).length && (<><Cap>On hold</Cap><Group>{d.onHold.map((w: any, i: number, a: any[]) => <Row key={w.id || i} icon="alert-circle-outline" title={w.title} body={w.body} last={i === a.length - 1} right={<Text style={{ color: colors.coral, fontWeight: '800' }}>{n(w.points)}</Text>} />)}</Group></>)}
        <View style={{ marginTop: 14 }}><Note icon="shield-checkmark-outline" tone="mute">Gifts clear after a short wait to cover chargebacks and refunds. Held Gift Points are released or removed after review.</Note></View>
      </>)}
    </Page>
  );
}
