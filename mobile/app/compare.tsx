/** Compare Favorites - mockup 24. Same-field Favorites only; money is never shown or ranked. ?handles=a,b,c */
import { useState } from 'react';
import { Share, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Pills, Cap, Loading, Failed, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { EmptyState, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

type Row = { key: string; label: string; values: (string | number | null)[]; best?: number };
export default function Compare() {
  const { colors } = useTheme();
  const { handles } = useLocalSearchParams<{ handles?: string }>();
  const [days, setDays] = useState<'30' | '90'>('30');
  // TODO(api): { field, region, updatedAt, favorites:[{handle,name}], rows:[{key,label,values[],best}], score:[{handle,name,score}] } (no money rows allowed)
  const q = useApi<any>(`/api/rankings/compare?handles=${encodeURIComponent(handles || '')}&days=${days}`);
  const d = q.data || {}; const favs: any[] = d.favorites || []; const rows: Row[] = d.rows || []; const score: any[] = d.score || [];
  const share = () => Share.share({ message: `Rally comparison: ${favs.map((f) => f.name).join(' vs ')} (${d.field || ''}, ${days} days).` }).catch(() => {});
  return (
    <Page title="Compare" onRefresh={q.reload} refreshing={q.loading}
      footer={<View style={{ paddingTop: 10, paddingBottom: 8 }}><GradientButton label="Share comparison card" icon="share-outline" variant="secondary" fullWidth disabled={!favs.length} onPress={share} /></View>}>
      <View style={{ marginVertical: 12 }}>
        <Pills value={days} onChange={setDays} options={[{ value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />
      </View>
      {!!d.field && <Text style={{ color: colors.gold, fontWeight: '800', marginBottom: 8 }}>{d.field}{d.region ? ` · ${d.region}` : ''}</Text>}
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !favs.length ? <EmptyState icon="swap-horizontal-outline" title="Pick Favorites to compare" body="Choose two or three Favorites in the same field and we will line them up." /> : (<>
        <View style={{ flexDirection: 'row', marginTop: 6 }}>
          <View style={{ width: 96 }} />
          {favs.map((f) => <View key={f.handle} style={{ flex: 1, alignItems: 'center', gap: 6 }}><Initials name={f.name} size={56} /><Text numberOfLines={1} style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{f.name}</Text></View>)}
        </View>
        <View style={{ marginTop: 8 }}>
          {rows.map((r) => (
            <View key={r.key} accessible accessibilityLabel={`${r.label}: ${favs.map((f, i) => `${f.name} ${r.values[i] ?? 'no data'}`).join(', ')}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Text style={{ width: 96, color: colors.mute, fontSize: 14.5, fontWeight: '600' }}>{r.label}</Text>
              {favs.map((f, i) => <Text key={f.handle} style={{ flex: 1, textAlign: 'center', color: r.best === i ? colors.gold : colors.text, fontSize: 18, fontWeight: '800' }}>{r.values[i] ?? '—'}</Text>)}
            </View>))}
        </View>
        {!!score.length && (<>
          <Cap>Rally score</Cap>
          {score.map((s) => (
            <View key={s.handle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 36 }}>
              <Text numberOfLines={1} style={{ width: 80, color: colors.text, fontWeight: '800', fontSize: 15 }}>{String(s.name).split(' ')[0]}</Text>
              <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: s.score }} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.panel2, overflow: 'hidden' }}><View style={{ width: `${Math.min(100, Math.max(0, s.score))}%`, height: 10, backgroundColor: colors.gold }} /></View>
              <Text style={{ width: 30, textAlign: 'right', color: colors.text, fontWeight: '800' }}>{s.score}</Text>
            </View>))}
        </>)}
        <Note>{d.updatedAt ? `Updated ${new Date(d.updatedAt).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false, day: 'numeric', month: 'short' })}. ` : ''}Money is never shown or ranked. Only same-field Favorites can be compared.</Note>
      </>)}
    </Page>
  );
}
