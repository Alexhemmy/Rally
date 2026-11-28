/** Signature Gift creator - Rally design (screen 189). Artwork upload uses the existing /api/media/upload (base64). */
import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Page, Footer, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { LinearGradient } from 'expo-linear-gradient';
import { act } from '@/lib/act';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { Pills } from '@/components/studio/Kit';

export default function SignatureGift() {
  const { colors } = useTheme(); const router = useRouter();
  const [name, setName] = useState(''); const [price, setPrice] = useState(''); const [anim, setAnim] = useState('rise'); const [art, setArt] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function pick() {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!p.granted) { Alert.alert('Permission needed', 'Allow photo access in Settings.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, base64: true, quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (r.canceled || !r.assets?.[0]?.base64) return; const a = r.assets[0];
    if ((a.width || 512) < 512) { Alert.alert('Artwork', 'Use an image at least 512 px wide.'); return; }
    try { const up = await api<any>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: a.mimeType || 'image/png', base64: a.base64 }) }); setArt(up.media.absoluteUrl || (await getApiUrl()) + up.media.url); } catch (e: any) { Alert.alert('Upload', e.message || 'Upload failed.'); }
  }
  const ok = !!name.trim() && Number(price) > 0 && !!art;
  async function submit() { setBusy(true); const r = await act('/api/gifts/signature', 'POST', { name: name.trim(), tokenCost: Number(price), animation: anim, artworkUrl: art }, 'Signature Gift'); setBusy(false); if (r !== undefined) { Alert.alert('Submitted', 'We check Gifts for rule breaks before they appear in your tray.', [{ text: 'OK', onPress: () => router.back() }]); } } // TODO(api)
  return (
    <Page title="Signature Gift" footer={<Footer label="Submit for review" onPress={submit} loading={busy} disabled={!ok} />}>
      <Pressable onPress={pick} accessibilityRole="button" accessibilityLabel="Upload artwork" style={{ marginTop: 10, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, alignItems: 'center', padding: 16 }}>
        {art ? <Image source={{ uri: art }} style={{ width: 110, height: 110, borderRadius: 28 }} /> : <LinearGradient colors={[colors.gold, colors.coral]} style={{ width: 110, height: 110, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="add" size={40} color="#fff" /></LinearGradient>}
        <Text style={{ color: colors.mute, fontSize: 13, marginTop: 10 }}>{art ? 'Tap to change' : 'Upload artwork (PNG, 512 px)'}</Text>
      </Pressable>
      <View style={{ marginTop: 16 }}><TextField label="Name" value={name} onChangeText={setName} maxLength={24} placeholder="Choir Note" /></View>
      <TextField label="Price (Tokens)" value={price} onChangeText={(t) => setPrice(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="100" />
      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>Animation</Text>
      <Pills value={anim} onChange={setAnim} options={[{ value: 'rise', label: 'Notes rise (3s)' }, { value: 'burst', label: 'Burst' }, { value: 'drop', label: 'Drop' }]} />
      <View style={{ marginTop: 14 }}><Note>Gifts are reviewed for rule breaks before they appear in your tray.</Note></View>
    </Page>
  );
}
