/** Share this Moment - Rally design (screen 162). Card shows the Moment and a link back to Mia's page. */
import { useRef, useState } from 'react';
import { Alert, Share, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { Page, ToggleRow, Group, Loading } from '@/components/studio/Kit';
import { Segmented, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { artFor } from '@/lib/art';
import { normalizeMoment, MomentView } from '@/lib/moments';
import { useApi } from '@/lib/useApi';
import { compact } from '@/lib/moments';

export default function ShareMoment() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/moments/${id}`);
  const m: MomentView | null = q.data ? normalizeMoment(q.data.moment || q.data) : null;
  const [fmt, setFmt] = useState<'story' | 'square'>('story'); const [count, setCount] = useState(false);
  const ref = useRef<View>(null);
  const link = `https://rally.app/m/${id}`;
  async function img() { try { const uri = await captureRef(ref, { format: 'png', quality: 1 }); if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri); } catch (e: any) { Alert.alert('Share', e.message || 'Could not share.'); } }
  return (
    <Page title="Share this Moment">
      {!m ? <Loading /> : (<>
        <View style={{ marginVertical: 14, alignItems: 'center' }}>
          <View ref={ref} collapsable={false} style={{ width: fmt === 'story' ? 200 : 260, aspectRatio: fmt === 'story' ? 9 / 16 : 1 }}>
            <LinearGradient colors={artFor(m.id)} style={{ flex: 1, borderRadius: 18, padding: 14, justifyContent: 'space-between' }}>
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>Rally</Text>
              <View><Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>{m.title}</Text><Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5, marginTop: 2 }}>{m.displayName}{count ? ` · ${compact(m.gifts)} Gifts` : ''}</Text><Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 6 }}>Watch on Rally</Text></View>
            </LinearGradient>
          </View>
        </View>
        <Segmented value={fmt} onChange={setFmt} options={[{ value: 'story', label: 'Story' }, { value: 'square', label: 'Square' }]} />
        <View style={{ marginTop: 14 }}><Group><ToggleRow title="Show Gift count" value={count} onChange={setCount} last /></Group></View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <View style={{ flex: 1 }}><GradientButton label="Share image" onPress={img} fullWidth /></View>
          <View style={{ flex: 1 }}><GradientButton label="Copy link" variant="secondary" onPress={() => Clipboard.setStringAsync(link)} fullWidth /></View>
        </View>
        <Text onPress={() => Share.share({ message: `${m.title} on Rally: ${link}` })} accessibilityRole="button" style={{ color: colors.gold, fontWeight: '700', textAlign: 'center', paddingVertical: 16 }}>More options</Text>
      </>)}
    </Page>
  );
}
