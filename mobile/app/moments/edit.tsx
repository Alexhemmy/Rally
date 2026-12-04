/** Edit video - Rally design (screen 121). Preview + on-video text. Trim, filters and cover need a native editor (TODO). */
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, HeaderLink } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { mmss } from '@/lib/moments';

export default function EditMoment() {
  const { colors } = useTheme();
  const router = useRouter();
  const { uri, dur } = useLocalSearchParams<{ uri: string; dur?: string }>();
  const [overlay, setOverlay] = useState('');
  const [playing, setPlaying] = useState(true);

  const player = useVideoPlayer(uri ?? null, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });

  useEffect(() => {
    if (playing) {
      player.play();
    } else {
      player.pause();
    }
  }, [playing, player]);

  // Stop preview audio/video when leaving this screen (e.g. tapping Next),
  // otherwise it keeps playing in the background.
  useFocusEffect(useCallback(() => { if (playing) player.play(); return () => player.pause(); }, [player, playing]));

  return (
    <Page title="Edit" right={<HeaderLink label="Next" onPress={() => router.push({ pathname: '/moments/settings', params: { uri, dur, overlay } } as any)} />}>
      <View style={{ height: 380, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000', marginTop: 8 }}>
        <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
        <Pressable onPress={() => setPlaying((p) => !p)} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' } as any}>
          {!playing && <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={30} color="#fff" /></View>}
        </Pressable>
        {!!overlay && <View style={{ position: 'absolute', left: 12, right: 12, bottom: 14, padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.6)' }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{overlay}</Text></View>}
      </View>
      <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 8 }}>Length {mmss(Number(dur) || 0)}</Text>
      <View style={{ marginTop: 14 }}><TextField label="Text on video (optional)" value={overlay} onChangeText={setOverlay} maxLength={80} placeholder="The choir found a harmony I did not write" /></View>
    </Page>
  );
}
