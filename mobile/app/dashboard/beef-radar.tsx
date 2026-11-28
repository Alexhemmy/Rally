/** Beef Radar - mockup 23. Favorite/moderator view of how heated a Face-Off is and what Rally applied automatically. ?id= (face-off id) */
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient as SvgGrad, Line, Path, Stop } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Page, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { GradientButton, IconWell } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { useApi } from '@/lib/useApi';

const LABEL = ['', 'Calm', 'Warming', 'Spicy', 'Heating up', 'Too hot'];
const ICON: Record<string, any> = { slow: 'time-outline', pin: 'pin-outline', newaccounts: 'people-outline' };

export default function BeefRadar() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  // TODO(api): { title, heat:1-5, deescalateAt, series:number[] (0-1, last 24h), applied:[{kind,title,body}], risingReports:{delta,items:[{severity,title,replies,reports}]}, paused, locked }
  const q = useApi<any>(`/api/rivalries/faceoffs/${id || 'current'}/radar`);
  const [busy, setBusy] = useState('');
  const d = q.data || {};
  const heat = Math.min(5, Math.max(0, Number(d.heat) || 0));
  const segs = [colors.teal, '#A6E22E', colors.gold, colors.gold2, colors.coral];
  const hot = heat >= 4 ? colors.gold2 : heat >= 3 ? colors.gold : colors.teal;
  const series: number[] = Array.isArray(d.series) ? d.series : [];

  function ask(kind: 'pause' | 'lock', title: string, body: string) {
    Alert.alert(title, body, [{ text: 'Not now', style: 'cancel' }, { text: title, style: 'destructive', onPress: async () => {
      setBusy(kind); const r = await act(`/api/rivalries/faceoffs/${id || 'current'}/${kind}`, 'POST', undefined, 'Beef Radar'); setBusy(''); if (r !== undefined) q.reload(); // TODO(api)
    } }]);
  }

  const W = 300, H = 120;
  const pts = series.map((v, i) => [series.length > 1 ? (i / (series.length - 1)) * W : 0, H - 10 - Math.min(1, Math.max(0, v)) * (H - 20)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const yDe = H - 10 - Math.min(1, Math.max(0, Number(d.deescalateAt) || 0.8)) * (H - 20);

  return (
    <Page title="Beef Radar" onRefresh={q.reload} refreshing={q.loading}
      footer={<View style={{ flexDirection: 'row', gap: 12, paddingTop: 10, paddingBottom: 8 }}>
        <View style={{ flex: 1 }}><GradientButton label={d.paused ? 'Channel paused' : 'Pause channel'} variant="danger" fullWidth disabled={!!d.paused || !!busy} loading={busy === 'pause'} onPress={() => ask('pause', 'Pause channel', 'Nobody can post in this channel until you resume it.')} /></View>
        <View style={{ flex: 1 }}><GradientButton label={d.locked ? 'Face-Off locked' : 'Lock Face-Off'} variant="secondary" fullWidth disabled={!!d.locked || !!busy} loading={busy === 'lock'} onPress={() => ask('lock', 'Lock Face-Off', 'Voting and replies stop. Fans can still read.')} /></View>
      </View>}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        {!!d.title && <Text style={{ color: colors.mute, fontSize: 15, marginTop: 2 }}>{d.title} · last 24 hours</Text>}
        <View accessible accessibilityLabel={`Heat now ${heat} of 5, ${LABEL[heat] || ''}`} style={{ marginTop: 16, padding: 18, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '800', letterSpacing: 1 }}>HEAT NOW</Text>
            <Text style={{ color: hot, fontSize: 18, fontWeight: '800' }}>{heat ? `${heat} · ${LABEL[heat]}` : '—'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>{segs.map((c, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < heat ? c : colors.panel2 }} />)}</View>
          {pts.length > 1 ? (
            <View style={{ marginTop: 14 }} importantForAccessibility="no-hide-descendants">
              <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <Defs><SvgGrad id="fill" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.coral} stopOpacity="0.45" /><Stop offset="1" stopColor={colors.coral} stopOpacity="0" /></SvgGrad></Defs>
                <Line x1="0" x2={W} y1={yDe} y2={yDe} stroke={colors.gold} strokeWidth="1.5" strokeDasharray="5 4" />
                <Path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#fill)" />
                <Path d={line} stroke={colors.coral} strokeWidth="3" fill="none" strokeLinejoin="round" />
              </Svg>
              <Text style={{ position: 'absolute', left: 6, top: Math.max(0, yDe - 20), color: colors.gold, fontSize: 12.5, fontWeight: '700' }}>Auto de-escalation at level 4</Text>
            </View>
          ) : <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 14 }}>Not enough activity yet to draw a trend.</Text>}
        </View>

        <Cap>Applied automatically</Cap>
        {(d.applied || []).length === 0 ? <Text style={{ color: colors.mute, fontSize: 14 }}>Nothing has been applied. The room is calm.</Text> : (d.applied || []).map((a: any, i: number, arr: any[]) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 8, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
            <IconWell name={ICON[a.kind] || 'shield-outline'} />
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{a.title}</Text>{!!a.body && <Text style={{ color: colors.mute, fontSize: 14 }}>{a.body}</Text>}</View>
          </View>))}

        {!!(d.risingReports?.items || []).length && (<>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}><Cap>Rising reports</Cap>{d.risingReports.delta != null && <Text style={{ color: colors.coral, fontSize: 14, fontWeight: '800', marginTop: 18 }}>+{d.risingReports.delta} in 1h</Text>}</View>
          {d.risingReports.items.map((r: any, i: number) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 }}>
              <Badge label={r.severity || 'Med'} tone={/high/i.test(r.severity) ? 'coral' : 'gold'} />
              <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16 }}>{r.title}</Text><Text style={{ color: colors.mute, fontSize: 14 }}>{r.replies} replies · {r.reports} reports</Text></View>
            </View>))}
        </>)}
        <Note>Beef Radar counts reports and replies. Money and Gifts are never part of heat.</Note>
      </>)}
    </Page>
  );
}
