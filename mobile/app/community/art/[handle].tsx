/** Fan art - Rally design (screen 237) */
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Loading, Failed, Note } from '@/components/studio/Kit';
import { artFor } from '@/lib/art';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { useApi } from '@/lib/useApi';

export default function FanArt() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const q = useApi<any>(`/api/communities/${handle}/art`); // TODO(api): { items:[{id,title,imageUrl,likes}] }
  const list: any[] = q.data?.items || [];
  async function add() {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!p.granted) { Alert.alert('Permission needed', 'Allow photo access in Settings.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, base64: true, quality: 0.7 }); if (r.canceled || !r.assets?.[0]?.base64) return; const a = r.assets[0];
    try { const up = await api<any>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: a.mimeType || 'image/jpeg', base64: a.base64 }) }); await api(`/api/communities/${handle}/art`, { method: 'POST', body: JSON.stringify({ imageUrl: up.media.absoluteUrl || (await getApiUrl()) + up.media.url }) }); Alert.alert('Sent', 'Your art is waiting for the Favorite to approve.'); q.reload(); } catch (e: any) { Alert.alert('Fan art', e.message || 'Could not upload.'); }
  }
  return (
    <Page title="Fan art" onRefresh={q.reload} refreshing={q.loading} footer={<Footer label="Add art" onPress={add} />}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
          {list.map((it) => { const [a, b] = artFor(it.id); return (
            <View key={it.id} accessible accessibilityLabel={`${it.title}, ${it.likes} likes`} style={{ width: '48%', height: 170, borderRadius: 18, overflow: 'hidden' }}>
              {it.imageUrl ? <Image source={{ uri: it.imageUrl }} style={{ flex: 1 }} /> : <LinearGradient colors={[a, b]} style={{ flex: 1 }} />}
              <View style={{ position: 'absolute', top: 8, right: 8, paddingHorizontal: 8, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{it.likes}</Text></View>
              <Text style={{ position: 'absolute', left: 10, bottom: 10, color: '#fff', fontWeight: '800', fontSize: 14 }}>{it.title}</Text>
            </View>); })}
        </View>)}
      <Note>Only share your own art. The Favorite can feature or remove posts.</Note>
    </Page>
  );
}
