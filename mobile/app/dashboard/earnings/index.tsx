/** Earnings - Rally design (screen 20). Naira earnings only: Tokens fans spend never show here. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { Progress } from '@/components/studio/Kit2';
import { Card, Pill, Switch2 } from '@/components/studio/Kit3';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

type Range = 'week' | 'month';
type Bar = { label: string; gifts: number };
type MomentRow = { id: string; title: string; kind?: string; gifts: number };

export default function EarningsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [range, setRange] = useState<Range>('week');
  // Existing endpoint. TODO(api): range param, series, deltaPct, moments, nextPayout and clearsInDays are assumed fields.
  const q = useApi<any>(`/api/favorites/me/earnings?range=${range}`);
  const d = q.data || {};
  const bal = d.balance || {};
  const available = bal.availableNgn ?? bal.available;
  const pending = bal.pendingNgn ?? bal.pending;
  const series: Bar[] = Array.isArray(d.series) ? d.series : [];
  const moments: MomentRow[] = Array.isArray(d.moments) ? d.moments : [];
  const peak = Math.max(0, ...series.map((s) => Number(s.gifts) || 0));
  const topMoment = Math.max(0, ...moments.map((m) => Number(m.gifts) || 0));
  const delta = typeof d.deltaPct === 'number' ? d.deltaPct : null;
  const meta = [
    pending != null ? `Pending ${ngn(pending)}` : null,
    bal.clearsInDays != null ? `clears in ${bal.clearsInDays} ${bal.clearsInDays === 1 ? 'day' : 'days'}` : null,
    d.nextPayout ? `Next payout ${d.nextPayout}` : null,
  ].filter(Boolean).join(' · ');
  const unit = range === 'week' ? 'week' : 'month';

  return (
    <Page title="Earnings" onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginTop: 10 }}>
        <Switch2<Range> value={range} onChange={setRange} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      </View>

      {q.loading && !q.data ? <Loading /> : q.error && !q.data ? <Failed message={q.error} onRetry={q.reload} /> : (
        <>
          <Card tone="teal" style={{ marginTop: 14, padding: 20 }}>
            <Text style={{ color: colors.mute, fontSize: 12, fontWeight: '800', letterSpacing: 0.8 }}>AVAILABLE TO CASH OUT</Text>
            <Text accessibilityLabel={`Available to cash out ${ngn(available)}`} style={{ color: colors.text, fontSize: 40, fontWeight: '900', letterSpacing: -1, marginTop: 6 }}>{ngn(available)}</Text>
            {!!meta && <Text style={{ color: colors.mute, fontSize: 13.5, marginTop: 4 }}>{meta}</Text>}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              <Pill flex label="Cash out now" icon="cash-outline" onPress={() => router.push('/dashboard/cashout' as any)} />
              <Pill flex label="Statements" onPress={() => router.push('/dashboard/statement' as any)} />
            </View>
          </Card>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <Cap>{`Gifts this ${unit}`}</Cap>
            {delta != null && <Text style={{ color: delta < 0 ? colors.coral : colors.gold, fontSize: 13.5, fontWeight: '800', marginBottom: 8, marginTop: 18 }}>{delta > 0 ? '+' : ''}{delta}% vs last {unit}</Text>}
          </View>
          {series.length === 0 || peak === 0 ? (
            <EmptyState icon="gift-outline" title="No Gifts yet" body={`Gifts you receive this ${unit} will show here.`} />
          ) : (
            <View accessible accessibilityLabel={`Gifts per ${range === 'week' ? 'day' : 'period'}: ${series.map((s) => `${s.label} ${s.gifts}`).join(', ')}`} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 190, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              {series.map((s, i) => {
                const top = Number(s.gifts) === peak;
                const h = Math.max(6, (Number(s.gifts) / peak) * 150);
                return (
                  <View key={`${s.label}-${i}`} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                    {top && <Text style={{ color: colors.gold, fontSize: 12, fontWeight: '800', marginBottom: 4 }}>{s.gifts}</Text>}
                    <View style={{ width: '100%', height: h, borderRadius: 8, backgroundColor: top ? colors.gold : colors.gold + '55' }} />
                  </View>
                );
              })}
            </View>
          )}
          {series.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              {series.map((s, i) => <Text key={`${s.label}-${i}`} style={{ flex: 1, textAlign: 'center', color: colors.mute, fontSize: 13 }}>{s.label}</Text>)}
            </View>
          )}

          <Cap>Moments that drove support</Cap>
          {moments.length === 0 ? (
            <EmptyState icon="film-outline" title="Nothing to show yet" body="Moments that earn Gifts will be listed here." />
          ) : moments.map((m) => (
            <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, marginBottom: 10 }}>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{m.title}</Text>
                <Text style={{ color: colors.mute, fontSize: 13 }}>{[m.kind, `${Number(m.gifts).toLocaleString()} Gifts`].filter(Boolean).join(' · ')}</Text>
              </View>
              <View style={{ width: 90 }}><Progress pct={topMoment ? (Number(m.gifts) / topMoment) * 100 : 0} /></View>
            </View>
          ))}
          <View style={{ marginTop: 10 }}><Note>Amounts are in naira after fees. Tokens fans spend are tracked separately and never counted here.</Note></View>
        </>
      )}
    </Page>
  );
}
