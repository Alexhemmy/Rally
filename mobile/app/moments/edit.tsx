/** Edit video - live editing preview: watch the clip while you trim,
 * change speed and add on-video text. Everything you see here is passed
 * to Post settings and baked in on publish. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, HeaderLink, Cap } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { mmss } from '@/lib/moments';

const SPEEDS = [[0.5, 'Slow-mo'], [1, 'Normal'], [1.5, 'Fast'], [2, '2x']] as const;

export default function EditMoment() {
  const { colors } = useTheme();
  const router = useRouter();
  const { uri, dur } = useLocalSearchParams<{ uri: string; dur?: string }>();
  const durS = Math.max(1, Number(dur) || 60);
  const [overlay, setOverlay] = useState('');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(durS);
  const [pos, setPos] = useState(0);
  const trimRef = useRef({ start: 0, end: durS });
  trimRef.current = { start: trimStart, end: trimEnd };

  const player = useVideoPlayer(uri ?? null, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });

  // Speed preview: what you pick is what you watch.
  useEffect(() => {
    player.playbackRate = speed;
  }, [speed, player]);

  // Loop playback inside the trim range so you can see exactly what will post.
  useEffect(() => {
    const sub = player.addListener('timeUpdate', (e: any) => {
      setPos(e.currentTime || 0);
      const { start, end } = trimRef.current;
      if (end > start + 0.4 && (e.currentTime > end || e.currentTime < start - 0.5)) {
        player.currentTime = start;
        if (!playing) player.pause();
      }
    });
    return () => sub.remove();
  }, [player, playing]);

  // Seek to the trim start whenever the range changes so changes are visible.
  useEffect(() => {
    player.currentTime = trimStart;
  }, [trimStart, trimEnd]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [playing, player]);

  // Stop preview audio/video when leaving this screen.
  useFocusEffect(useCallback(() => { if (playing) player.play(); return () => player.pause(); }, [player, playing]));

  function goNext() {
    router.push({
      pathname: '/moments/settings',
      params: { uri, dur: String(durS), overlay, sp: String(speed), ts: String(trimStart), te: String(trimEnd) },
    } as any);
  }

  return (
    <Page title="Edit" right={<HeaderLink label="Next" onPress={goNext} />}>
      <View style={{ height: 380, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000', marginTop: 8 }}>
        <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
        <Pressable onPress={() => setPlaying((p) => !p)} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' } as any}>
          {!playing && <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={30} color="#fff" /></View>}
        </Pressable>
        {!!overlay && <View pointerEvents="none" style={{ position: 'absolute', left: 12, right: 12, bottom: 14, padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.6)' }}><Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{overlay}</Text></View>}
        <View pointerEvents="none" style={{ position: 'absolute', left: 12, top: 12, paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{mmss(pos)} / {mmss(trimEnd)}</Text>
        </View>
      </View>

      <Cap>Speed</Cap>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SPEEDS.map(([val, label]) => (
          <Pressable key={String(val)} onPress={() => setSpeed(val as number)} accessibilityRole="button" accessibilityState={{ selected: speed === val }}
            style={{ paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: speed === val ? colors.teal : colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text style={{ color: speed === val ? colors.onTeal : colors.text, fontWeight: '700', fontSize: 12.5 }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <Cap>Trim</Cap>
      <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '600' }}>{trimStart.toFixed(1)}s - {trimEnd.toFixed(1)}s of {durS.toFixed(1)}s</Text>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.panel, marginTop: 8, marginHorizontal: 4 }}>
        <View style={{ position: 'absolute', left: (trimStart / durS) * 100 + '%', width: Math.max(2, ((trimEnd - trimStart) / durS) * 100) + '%', height: 6, borderRadius: 3, backgroundColor: colors.gold }} />
        <View style={{ position: 'absolute', left: Math.min(98, (pos / durS) * 100) + '%', width: 3, height: 6, borderRadius: 2, backgroundColor: colors.teal }} />
      </View>
      <Slider minimumValue={0} maximumValue={Math.max(0.5, durS - 0.5)} value={trimStart} onValueChange={(v) => setTrimStart(Math.min(v, trimEnd - 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim start" />
      <Slider minimumValue={0.5} maximumValue={durS} value={trimEnd} onValueChange={(v) => setTrimEnd(Math.max(v, trimStart + 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim end" />

      <Cap>Text on video</Cap>
      <TextField label="Text on video (optional)" value={overlay} onChangeText={setOverlay} maxLength={80} placeholder="The choir found a harmony I did not write" />
      <Text style={{ color: colors.mute, fontSize: 12, marginTop: 6 }}>The video loops inside your trim range so you can see exactly what will post.</Text>
    </Page>
  );
}
