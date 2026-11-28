/** Share your page - Rally design (screen 161). QR via react-native-qrcode-svg. */
import { useRef } from 'react';
import { Alert, Share, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Page, Note } from '@/components/studio/Kit';
import { GradientButton } from '@/components/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';
import { artFor } from '@/lib/art';

export default function SharePage() {
  const { colors } = useTheme();
  const me = useApi<any>('/api/auth/me');
  const u = me.data?.user || me.data || {}; const handle = u.handle || '';
  const url = `https://rally.app/${handle}`;
  const qr = useRef<View>(null); const card = useRef<View>(null); const sq = useRef<View>(null);
  async function share(ref: any) { try { const uri = await captureRef(ref, { format: 'png', quality: 1 }); if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri); } catch (e: any) { Alert.alert('Share', e.message || 'Could not share.'); } }
  const Tile = ({ r, label, w, h }: { r: any; label: string; w: number; h: number }) => (
    <View style={{ flex: w / (w + h) * 2 }}>
      <View ref={r} collapsable={false}><LinearGradient colors={artFor(handle + label)} style={{ aspectRatio: w / h, borderRadius: 16, padding: 12, justifyContent: 'flex-end' }}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>{u.displayName}</Text><Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>rally.app/{handle}</Text></LinearGradient></View>
      <Text onPress={() => share(r)} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '700', fontSize: 13.5, textAlign: 'center', paddingVertical: 8 }}>{label}</Text>
    </View>);
  return (
    <Page title="Share your page">
      <View ref={qr} collapsable={false} style={{ alignSelf: 'center', alignItems: 'center', backgroundColor: '#fff', borderRadius: 22, padding: 20, marginTop: 12 }}>
        {handle ? <QRCode value={url} size={180} /> : <View style={{ width: 180, height: 180 }} />}
        <Text style={{ color: '#15151B', fontWeight: '800', fontSize: 16, marginTop: 10 }}>rally.app/{handle}</Text>
        <Text style={{ color: '#666B7E', fontSize: 12.5 }}>Scan to open {u.displayName}'s page</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        <View style={{ flex: 1 }}><GradientButton label="Copy link" variant="secondary" onPress={() => Clipboard.setStringAsync(url)} fullWidth /></View>
        <View style={{ flex: 1 }}><GradientButton label="Save QR" variant="secondary" onPress={() => share(qr)} fullWidth /></View>
      </View>
      <Text style={{ color: colors.mute, fontSize: 11, fontWeight: '700', letterSpacing: 0.7, marginTop: 20, marginBottom: 8 }}>GRAPHICS</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}><Tile r={card} label="Story card" w={9} h={16} /><Tile r={sq} label="Square post" w={1} h={1} /></View>
      <View style={{ marginTop: 12 }}><GradientButton label="Share" icon="share-outline" onPress={() => Share.share({ message: `${u.displayName} on Rally: ${url}` })} fullWidth /></View>
    </Page>
  );
}
