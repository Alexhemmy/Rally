/** Live ended - Rally design (screen 99) */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Tile, Cap, Footer, Loading, Note } from '@/components/studio/Kit';
import { Avatar } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi, ngn } from '@/lib/useApi';

export default function LiveEnded() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/live/${id}/summary`); // TODO(api)
  const d = q.data?.summary || q.data || {};

  async function save() { try { await api(`/api/live/${id}/replay`, { method: 'POST', body: JSON.stringify({ save: true }) }); } catch {} router.replace('/dashboard' as any); }
  async function discard() { try { await api(`/api/live/${id}/replay`, { method: 'POST', body: JSON.stringify({ save: false }) }); } catch {} router.replace('/dashboard' as any); }

  return (
    <Page title="Live ended" hideBack footer={<Footer label="Save replay as Moment" onPress={save} link="Discard replay" onLink={discard} />}>
      {q.loading && !q.data ? <Loading /> : (
        <>
          <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 14 }}>Nice session!</Text>
          <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 4 }}>{[d.title, d.duration].filter(Boolean).join(' · ')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
            <Tile label="Peak viewers" value={d.peakViewers != null ? d.peakViewers.toLocaleString() : '—'} />
            <Tile label="Gifts" value={d.gifts != null ? String(d.gifts) : '—'} />
            <Tile label="New fans" value={d.newFans != null ? String(d.newFans) : '—'} />
            <Tile label="Earned" value={ngn(d.earnedNgn)} />
          </View>
          {!!d.topSupporters?.length && (<>
            <Cap>Top supporters</Cap>
            <View style={{ flexDirection: 'row', gap: 18 }}>{d.topSupporters.slice(0, 3).map((s: any) => <View key={s.id} style={{ alignItems: 'center', gap: 4 }}><Avatar name={s.name} size={46} /><Text style={{ color: colors.mute, fontSize: 12 }}>{s.name}</Text></View>)}</View>
          </>)}
          <View style={{ marginTop: 18 }}><Note icon="videocam-outline" tone="mute">Save the replay as a Moment so fans who missed it can watch.</Note></View>
        </>
      )}
    </Page>
  );
}
