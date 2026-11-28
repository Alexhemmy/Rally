/** Store listing editor - Rally design (screen 197) */
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Page, Footer, Group, Row } from '@/components/studio/Kit';
import { Pills } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';

export default function NewListing() {
  const { colors } = useTheme(); const router = useRouter();
  const [photos, setPhotos] = useState<string[]>([]); const [title, setTitle] = useState(''); const [price, setPrice] = useState(''); const [type, setType] = useState<'digital' | 'physical'>('digital'); const [busy, setBusy] = useState(false);
  async function add() {
    if (photos.length >= 5) return;
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!p.granted) return;
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, base64: true, quality: 0.7 });
    if (r.canceled || !r.assets?.[0]?.base64) return; const a = r.assets[0];
    try { const up = await api<any>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: a.mimeType || 'image/jpeg', base64: a.base64 }) }); setPhotos([...photos, up.media.absoluteUrl || (await getApiUrl()) + up.media.url]); } catch (e: any) { Alert.alert('Upload', e.message || 'Upload failed.'); }
  }
  async function publish() { setBusy(true); const r = await act('/api/store/listings', 'POST', { title: title.trim(), priceTokens: Number(price), type, delivery: type === 'digital' ? 'instant' : 'shipping', photos }, 'Listing'); setBusy(false); if (r !== undefined) router.back(); } // TODO(api)
  return (
    <Page title="New listing" footer={<Footer label="Publish listing" onPress={publish} loading={busy} disabled={!title.trim() || Number(price) <= 0} />}>
      <Pressable onPress={add} accessibilityRole="button" accessibilityLabel="Add photos" style={{ marginTop: 10, height: 110, borderRadius: 20, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <Ionicons name="image-outline" size={28} color={colors.gold} /><Text style={{ color: colors.mute, fontSize: 13.5 }}>{photos.length ? `${photos.length} of 5 photos` : 'Add up to 5 photos'}</Text>
      </Pressable>
      <Text style={{ height: 16 }} />
      <TextField label="Title" value={title} onChangeText={setTitle} maxLength={60} placeholder="Choir workbook, 2nd edition" />
      <TextField label="Price (Tokens)" value={price} onChangeText={(t) => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="300" />
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>Type</Text>
      <Pills value={type} onChange={setType} options={[{ value: 'digital', label: 'Digital file' }, { value: 'physical', label: 'Physical item' }]} />
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginTop: 16, marginBottom: 7 }}>Delivery</Text>
      <Group><Row title={type === 'digital' ? 'Instant download' : 'You ship it. Add proof of shipping'} last /></Group>
    </Page>
  );
}
