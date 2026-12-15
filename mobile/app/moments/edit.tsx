/** Edit video - fullscreen TikTok-style editor.
 * Full-bleed video, right tool rail, bottom contextual panels.
 * Trim loops during preview, filters play live (ffmpeg preview file on the
 * dev build), stickers drag on the video, cover frame and rotate/flip.
 * Everything is passed to Post settings and baked in on publish. */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image as RNImage,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import Slider from '@react-native-community/slider';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { Canvas, ColorMatrix, Image as SkiaImage, useImage } from '@shopify/react-native-skia';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useTheme } from '@/components/ThemeProvider';
import { mmss } from '@/lib/moments';
import { VIDEO_FILTER_NAMES, VideoFilter, mergeClipsNative, ffmpegAvailable, applyVideoEffectNative } from '@/lib/videoTrim';

const SPEEDS: [number, string][] = [[0.5, '0.5x'], [1, '1x'], [1.5, '1.5x'], [2, '2x']];
const STICKER_COLORS = ['#ffffff', '#000000', '#ffd60a', '#ff375f', '#0a84ff', '#34c759'];
const STICKER_SIZES: [number, string][] = [[28, 'S'], [40, 'M'], [56, 'L']];
type Sticker = { id: string; text: string; x: number; y: number; color: string; size: number };
type Tool = 'filters' | 'text' | 'speed' | 'trim' | 'cover' | null;

// Skia ColorMatrix approximations of the ffmpeg presets (chip previews).
function satMatrix(s: number): number[] {
  const a = 0.213, b = 0.715, c = 0.072;
  return [a + (1 - a) * s, b - b * s, c - c * s, 0, 0, a - a * s, b + (1 - b) * s, c - c * s, 0, 0, a - a * s, b - b * s, c + (1 - c) * s, 0, 0, 0, 0, 0, 1, 0];
}
function mul(bright: number, contrast: number, sat: number, rBias = 0, bBias = 0): number[] {
  const t = (1 - contrast) / 2;
  const m = satMatrix(sat);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) m[i * 5 + j] = m[i * 5 + j] * contrast + (j === 4 ? bright + t * (1 - contrast) + 0 : 0);
  }
  m[4] += rBias; m[14] += bBias;
  return m;
}
const GRAY = [0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152, 0.0722, 0, 0, 0.2126, 0.7152, 0.0722, 0, 0, 0, 0, 0, 1, 0];
const FILTER_MATRICES: Record<VideoFilter, number[] | null> = {
  none: null,
  vivid: mul(0, 1.1, 1.35),
  mono: GRAY,
  vintage: mul(0.04, 0.95, 0.75, 0.12, -0.08),
  warm: mul(0, 1, 1, 0.15, -0.12),
  cool: mul(0, 1, 1, -0.1, 0.15),
  noir: mul(-0.04, 1.3, 0, 0, 0),
  dreamy: mul(0.05, 0.95, 1.1),
  punch: mul(0, 1.2, 1.5),
};

function FilterChip({ uri, name, size }: { uri: string | null; name: VideoFilter; size: number }) {
  const img = useImage(uri || '');
  const m = FILTER_MATRICES[name];
  if (!img) return <View style={{ width: size, height: size, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)' }} />;
  return (
    <Canvas style={{ width: size, height: size, borderRadius: 10, overflow: 'hidden' }}>
      <SkiaImage image={img} fit="cover" width={size} height={size}>
        {m ? <ColorMatrix matrix={m} /> : null}
      </SkiaImage>
    </Canvas>
  );
}

const SCREEN_W = Dimensions.get('window').width;
const SCREEN_H = Dimensions.get('window').height;

export default function EditMoment() {
  const { colors } = useTheme();
  const router = useRouter();
  const { uri, dur } = useLocalSearchParams<{ uri: string; dur?: string }>();
  const durS = Math.max(1, Number(dur) || 60);
  const [tool, setTool] = useState<Tool>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(durS);
  const [pos, setPos] = useState(0);
  const [filter, setFilter] = useState<VideoFilter>('none');
  const [frame, setFrame] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [encoding, setEncoding] = useState(false);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [stickerText, setStickerText] = useState('');
  const [stickerColor, setStickerColor] = useState(STICKER_COLORS[0]);
  const [stickerSize, setStickerSize] = useState(40);
  const [selSticker, setSelSticker] = useState<string | null>(null);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [coverMs, setCoverMs] = useState<number | null>(null);
  const [covers, setCovers] = useState<string[]>([]);
  const [videoSize, setVideoSize] = useState({ w: SCREEN_W, h: SCREEN_H });
  const [merging, setMerging] = useState(false);
  const previewTimer = useRef<any>(null);
  const trimRef = useRef({ start: 0, end: durS });
  trimRef.current = { start: trimStart, end: trimEnd };

  const player = useVideoPlayer(uri ?? null, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });

  useEffect(() => () => { if (previewTimer.current) clearTimeout(previewTimer.current); }, []);
  useEffect(() => { player.playbackRate = speed; }, [speed, player]);

  // Play the ffmpeg-filtered copy so the look is visible during playback.
  const activeSource = previewUri || uri;
  useEffect(() => {
    let alive = true;
    (async () => {
      try { await player.replace({ uri: activeSource }); } catch {}
      if (!alive) return;
      try { player.currentTime = trimRef.current.start; player.playbackRate = speed; if (playing) player.play(); } catch {}
    })();
    return () => { alive = false; };
  }, [activeSource, player]); // eslint-disable-line react-hooks/exhaustive-deps

  // Loop playback inside the trim range.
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

  useEffect(() => { player.currentTime = trimStart; }, [trimStart, trimEnd]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (playing) player.play(); else player.pause(); }, [playing, player]);
  useFocusEffect(useCallback(() => { if (playing) player.play(); return () => player.pause(); }, [player, playing]));

  async function captureFrame(): Promise<string | null> {
    try {
      const t = Math.round(Math.max(trimStart, Math.min(pos, trimEnd)) * 1000);
      const r = await VideoThumbnails.getThumbnailAsync(uri, { time: t, quality: 0.7 });
      setFrame(r.uri);
      return r.uri;
    } catch { return null; }
  }

  // Filmstrip: 6 thumbnails across the clip (used for trim + cover).
  useEffect(() => {
    let alive = true;
    (async () => {
      const out: string[] = [];
      for (let i = 0; i < 6; i++) {
        try {
          const t = Math.round((durS * (i + 0.5) / 6) * 1000);
          const r = await VideoThumbnails.getThumbnailAsync(uri, { time: t, quality: 0.5 });
          out.push(r.uri);
        } catch { out.push(''); }
      }
      if (alive) setCovers(out);
    })();
    return () => { alive = false; };
  }, [uri, durS]);

  async function selectFilter(name: VideoFilter) {
    setFilter(name);
    captureFrame();
    if (name === 'none') { setPreviewUri(null); setEncoding(false); return; }
    if (!ffmpegAvailable()) return; // Expo Go: filter bakes at publish
    setEncoding(true);
    try {
      const out = await applyVideoEffectNative(uri, { filter: name });
      if (out) setPreviewUri(out);
    } finally {
      setEncoding(false);
      if (previewTimer.current) clearTimeout(previewTimer.current);
    }
  }

  function addSticker() {
    if (!stickerText.trim()) return;
    const s: Sticker = { id: String(Date.now()), text: stickerText.trim(), x: 0.3, y: 0.35, color: stickerColor, size: stickerSize };
    setStickers((p) => [...p, s]);
    setSelSticker(s.id);
    setStickerText('');
  }

  // Stickers are read through a ref and each sticker gets ONE cached
  // PanResponder, so re-renders during a drag never tear down the gesture.
  const stickersRef = useRef<Sticker[]>([]);
  stickersRef.current = stickers;
  const dragCache = useRef<any>(new Map());
  function getDrag(id: string) {
    let pr = dragCache.current.get(id);
    if (pr) return pr;
    const startRef = { x: 0, y: 0 };
    pr = PanResponder.create({
      onStartShouldSetPanResponderCapture: () => { setSelSticker(id); return true; },
      onMoveShouldSetPanResponderCapture: () => true,
      onStartShouldSetPanResponder: () => { setSelSticker(id); return true; },
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        const s = stickersRef.current.find((k) => k.id === id);
        if (!s) return;
        startRef.x = s.x; startRef.y = s.y;
      },
      onPanResponderMove: (e, g) => {
        const s = stickersRef.current.find((k) => k.id === id);
        if (!s || !videoSize.w || !isFinite(g.dx) || !isFinite(g.dy)) return;
        const nx = Math.min(0.92, Math.max(0, startRef.x + g.dx / videoSize.w));
        const ny = Math.min(0.92, Math.max(0, startRef.y + g.dy / videoSize.h));
        setStickers((p) => p.map((k) => (k.id === id ? { ...k, x: nx, y: ny } : k)));
      },
    });
    dragCache.current.set(id, pr);
    return pr;
  }

  async function addClip() {
    if (merging) return;
    setMerging(true);
    try {
      const ip = require('expo-image-picker');
      const res = await ip.launchImageLibraryAsync({ mediaTypes: ['videos'], quality: 0.8 });
      if (res.canceled || !res.assets?.[0]) return;
      const merged = await mergeClipsNative([uri, res.assets[0].uri], {});
      if (!merged) {
        Alert.alert('Merge clips', 'Merging needs the Rally dev build with the video module.');
        return;
      }
      router.replace({ pathname: '/moments/edit', params: { uri: merged, dur: String(durS + Math.round(res.assets[0].duration || 0) / 1000) } } as any);
    } finally { setMerging(false); }
  }

  function goNext() {
    router.push({
      pathname: '/moments/settings',
      params: {
        uri, dur: String(durS),
        sp: String(speed), ts: String(trimStart), te: String(trimEnd),
        fl: filter,
        ov: JSON.stringify(stickers),
        rot: String(rotate), fh: flipH ? '1' : '0',
        cover: coverMs != null ? String(Math.round(coverMs)) : '',
      },
    } as any);
  }

  const RAIL: { id: string; icon: string; label: string }[] = [
    { id: 'filters', icon: 'color-wand-outline', label: 'Filters' },
    { id: 'text', icon: 'text-outline', label: 'Text' },
    { id: 'speed', icon: 'speedometer-outline', label: 'Speed' },
    { id: 'trim', icon: 'cut-outline', label: 'Trim' },
    { id: 'cover', icon: 'image-outline', label: 'Cover' },
    { id: 'rotate', icon: 'refresh-outline', label: 'Rotate' },
    { id: 'flip', icon: 'swap-horizontal-outline', label: 'Flip' },
    { id: 'merge', icon: 'duplicate-outline', label: 'Merge' },
  ];
  const pct = (v: number) => Math.min(100, Math.max(0, (v / durS) * 100));
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      {/* Full-bleed video */}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        onLayout={(e) => setVideoSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <View style={{ flex: 1, transform: [{ rotate: rotate + 'deg' }, { scaleX: flipH ? -1 : 1 }] }}>
          <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
        </View>
        <Pressable onPress={() => setPlaying((p) => !p)} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>
          {!playing && <View style={{ position: 'absolute', left: SCREEN_W / 2 - 36, top: SCREEN_H / 3, width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={34} color="#fff" /></View>}
        </Pressable>
        {stickers.map((s) => (
          <View key={s.id} {...getDrag(s.id).panHandlers}
            style={{ position: 'absolute', left: s.x * videoSize.w, top: s.y * videoSize.h, borderWidth: selSticker === s.id ? 1.5 : 0, borderColor: '#ffd60a', borderRadius: 6, padding: 3 }}>
            <Text style={{ color: s.color, fontSize: Math.round(s.size * (videoSize.w / 360)), fontWeight: '800' }}>{s.text}</Text>
          </View>
        ))}
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: 100, flexDirection: 'row', gap: 8 }}>
          <View style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{mmss(Math.max(trimStart, Math.min(pos, trimEnd)))} / {mmss(trimEnd)}</Text>
          </View>
          {filter !== 'none' && (
            <View style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,214,10,0.85)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#000', fontSize: 12, fontWeight: '800', textTransform: 'capitalize' }}>{filter}{encoding ? ' ...' : ''}</Text>
            </View>
          )}
          {merging && (
            <View style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Merging...</Text>
            </View>
          )}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 14, right: 14, bottom: 240, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' }}>
          <View style={{ position: 'absolute', left: pct(trimStart) + '%', width: Math.max(1.5, pct(trimEnd) - pct(trimStart)) + '%', height: 3, borderRadius: 2, backgroundColor: '#ffd60a' }} />
          <View style={{ position: 'absolute', left: Math.min(99, pct(pos)) + '%', width: 3, height: 3, borderRadius: 2, backgroundColor: '#fff' }} />
        </View>
      </View>

      {/* Top bar */}
      <SafeAreaView style={{ position: 'absolute', top: 0, left: 0, right: 0 }} edges={['top']}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 4 }}>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back"
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </Pressable>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800', flex: 1, textAlign: 'center' }}>Edit</Text>
          <Pressable onPress={goNext} accessibilityRole="button" accessibilityLabel="Next"
            style={{ paddingHorizontal: 16, height: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 14 }}>Next</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* Right tool rail */}
      <View style={{ position: 'absolute', right: 6, top: '18%', gap: 14 }}>
        {RAIL.map((it) => {
          const isTool = ['filters', 'text', 'speed', 'trim', 'cover'].includes(it.id);
          const on = isTool && tool === it.id;
          return (
            <Pressable key={it.id} accessibilityRole="button" accessibilityLabel={it.label}
              onPress={() => {
                if (it.id === 'rotate') { setRotate((r) => (r + 90) % 360); return; }
                if (it.id === 'flip') { setFlipH((f) => !f); return; }
                if (it.id === 'merge') { addClip(); return; }
                setTool((cur) => (cur === it.id ? null : (it.id as Tool)));
                if (it.id === 'filters' || it.id === 'cover') captureFrame();
              }}
              style={{ alignItems: 'center' }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: on ? colors.gold : 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={it.icon as any} size={22} color={on ? colors.onPrimary : '#fff'} />
              </View>
              <Text style={{ color: on ? colors.gold : '#fff', fontSize: 10.5, fontWeight: '700', marginTop: 3 }}>{it.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Bottom contextual panel */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        {tool && (
          <View style={{ backgroundColor: 'rgba(10,10,14,0.94)', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 10, paddingBottom: 18, maxHeight: 300 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingHorizontal: 16 }}>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14, flex: 1, textTransform: 'uppercase', letterSpacing: 1 }}>{tool}</Text>
              <Pressable onPress={() => setTool(null)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close tool">
                <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
              </Pressable>
            </View>
            {tool === 'filters' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
                {VIDEO_FILTER_NAMES.map((name) => (
                  <Pressable key={name} onPress={() => selectFilter(name)} accessibilityRole="button" accessibilityState={{ selected: filter === name }} style={{ alignItems: 'center', width: 58 }}>
                    <View style={{ borderRadius: 12, borderWidth: 2, borderColor: filter === name ? colors.gold : 'transparent', overflow: 'hidden' }}>
                      <FilterChip uri={frame} name={name} size={50} />
                    </View>
                    <Text style={{ color: filter === name ? colors.gold : '#fff', fontSize: 10.5, fontWeight: '700', marginTop: 3, textTransform: 'capitalize' }}>{name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {tool === 'speed' && (
              <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16 }}>
                {SPEEDS.map(([val, label]) => (
                  <Pressable key={String(val)} onPress={() => setSpeed(val as number)} accessibilityRole="button" accessibilityState={{ selected: speed === val }}
                    style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: speed === val ? colors.gold : 'rgba(255,255,255,0.1)' }}>
                    <Text style={{ color: speed === val ? colors.onPrimary : '#fff', fontWeight: '800', fontSize: 13 }}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {tool === 'trim' && (
              <View style={{ paddingHorizontal: 16 }}>
                <View style={{ flexDirection: 'row', gap: 2, marginBottom: 10 }}>
                  {covers.map((c, i) => (
                    <RNImage key={i} source={{ uri: c }} style={{ flex: 1, height: 44, borderRadius: 4 }} resizeMode="cover" />
                  ))}
                </View>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700', marginBottom: 4 }}>{trimStart.toFixed(1)}s - {trimEnd.toFixed(1)}s of {durS.toFixed(1)}s</Text>
                <Slider minimumValue={0} maximumValue={Math.max(0.5, durS - 0.5)} value={trimStart} onValueChange={(v) => setTrimStart(Math.min(v, trimEnd - 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor="rgba(255,255,255,0.25)" thumbTintColor={colors.gold} accessibilityLabel="Trim start" />
                <Slider minimumValue={0.5} maximumValue={durS} value={trimEnd} onValueChange={(v) => setTrimEnd(Math.max(v, trimStart + 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor="rgba(255,255,255,0.25)" thumbTintColor={colors.gold} accessibilityLabel="Trim end" />
              </View>
            )}
            {tool === 'cover' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
                {covers.map((c, i) => {
                  const t = Math.round((durS * (i + 0.5) / 6) * 1000);
                  const sel = coverMs != null && Math.abs(coverMs - t) < durS * 50;
                  return c ? (
                    <Pressable key={i} onPress={() => setCoverMs(t)} accessibilityRole="button" accessibilityLabel={'Cover frame ' + (i + 1)}
                      style={{ borderRadius: 10, borderWidth: 2, borderColor: sel ? colors.gold : 'transparent', overflow: 'hidden' }}>
                      <RNImage source={{ uri: c }} style={{ width: 50, height: 68 }} resizeMode="cover" />
                    </Pressable>
                  ) : null;
                })}
              </ScrollView>
            )}
                        {tool === 'text' && (
              <View style={{ paddingHorizontal: 16 }}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <View style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, justifyContent: 'center' }}>
                    <TextInput
                      value={selSticker ? (stickers.find((k) => k.id === selSticker)?.text || '') : stickerText}
                      onChangeText={(txt) => {
                        if (selSticker) setStickers((p) => p.map((k) => (k.id === selSticker ? { ...k, text: txt } : k)));
                        else setStickerText(txt);
                      }}
                      placeholder={selSticker ? "Editing selected sticker" : "Sticker text"}
                      placeholderTextColor="rgba(255,255,255,0.5)"
                      maxLength={40}
                      style={{ color: '#fff', fontWeight: '700', fontSize: 14, paddingVertical: 12 }}
                      accessibilityLabel="Sticker text"
                    />
                  </View>
                  <Pressable onPress={() => { if (selSticker) setSelSticker(null); else addSticker(); }} accessibilityRole="button" accessibilityLabel={selSticker ? 'Done editing sticker' : 'Add sticker'}
                    style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={selSticker ? 'checkmark' : 'add'} size={24} color={colors.onPrimary} />
                  </Pressable>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center' }}>
                  {STICKER_COLORS.map((c) => (
                    <Pressable key={c} onPress={() => setStickerColor(c)} accessibilityRole="button" accessibilityLabel={'Color ' + c}
                      style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c, borderWidth: stickerColor === c ? 2.5 : 1, borderColor: stickerColor === c ? colors.gold : 'rgba(255,255,255,0.3)' }} />
                  ))}
                  {STICKER_SIZES.map(([v, l]) => (
                    <Pressable key={l} onPress={() => setStickerSize(v)} accessibilityRole="button" accessibilityState={{ selected: stickerSize === v }}
                      style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: stickerSize === v ? colors.gold : 'rgba(255,255,255,0.1)' }}>
                      <Text style={{ color: stickerSize === v ? colors.onPrimary : '#fff', fontWeight: '800', fontSize: 12 }}>{l}</Text>
                    </Pressable>
                  ))}
                </View>
                {stickers.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
                    {stickers.map((s) => (
                      <Pressable key={s.id} onPress={() => setSelSticker(s.id)} accessibilityRole="button" accessibilityLabel={'Sticker ' + s.text}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 28, borderRadius: 14, backgroundColor: selSticker === s.id ? colors.gold : 'rgba(255,255,255,0.12)' }}>
                        <Text style={{ color: selSticker === s.id ? colors.onPrimary : '#fff', fontSize: 12, fontWeight: '700' }}>{s.text}</Text>
                        <Pressable onPress={() => setStickers((p) => p.filter((k) => k.id !== s.id))} accessibilityRole="button" accessibilityLabel="Remove sticker" hitSlop={6}>
                          <Ionicons name="close" size={14} color={selSticker === s.id ? colors.onPrimary : 'rgba(255,255,255,0.7)'} />
                        </Pressable>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </View>
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
