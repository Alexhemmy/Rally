/** My library: downloads and orders - Rally design (screen 196) */
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useRouter } from 'expo-router';
import { Page, Pills, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const ICON: Record<string, any> = { pdf: 'book-outline', audio: 'pulse-outline', video: 'videocam-outline' };
export default function Library() {
  const { colors } = useTheme(); const router = useRouter();
  const q = useApi<any>('/api/library'); // TODO(api): { downloads:[{id,title,kind,meta,url}], orders:[{id,title,status,meta}] }
  const [tab, setTab] = useState<'dl' | 'orders'>('dl'); const [busy, setBusy] = useState<string | null>(null);
  async function download(i: any) {
    setBusy(i.id);
    try { const dest = FileSystem.documentDirectory + String(i.title).replace(/[^\w.-]+/g, '_') + (i.ext ? '.' + i.ext : ''); const r = await FileSystem.downloadAsync(i.url, dest); if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(r.uri); else Alert.alert('Saved', 'Downloaded to this device.'); }
    catch (e: any) { Alert.alert('Download', e.message || 'Could not download.'); } finally { setBusy(null); }
  }
  const dl = q.data?.downloads || []; const ord = q.data?.orders || [];
  return (
    <Page title="My library" onRefresh={q.reload} refreshing={q.loading}>
      <Pills value={tab} onChange={setTab} options={[{ value: 'dl', label: 'Downloads' }, { value: 'orders', label: 'Orders' }]} />
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : tab === 'dl' ? (<>
        <Group>{dl.map((i: any, k: number) => <Row key={i.id} icon={ICON[i.kind] || 'document-outline'} title={i.title} body={i.meta} last={k === dl.length - 1} right={<Pressable onPress={() => download(i)} disabled={busy === i.id} accessibilityRole="button" accessibilityLabel={`Download ${i.title}`} style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{busy === i.id ? '…' : 'Download'}</Text></Pressable>} />)}</Group>
        <Note icon="download-outline" tone="teal">You can download again any time. Files you bought stay in your library.</Note>
      </>) : (
        <Group>{ord.map((i: any, k: number) => <Row key={i.id} icon="cube-outline" title={i.title} body={i.meta} onPress={() => router.push({ pathname: '/order/[id]', params: { id: i.id } } as any)} last={k === ord.length - 1} right={i.status ? <Badge label={i.status} tone={i.status === 'shipped' ? 'gold' : 'teal'} /> : undefined} />)}</Group>
      )}
    </Page>
  );
}
