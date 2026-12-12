/** Advanced video editor - live preview of trim, speed, filters, text
 * stickers, rotate/flip and cover frame. Everything selected here is passed
 * to Post settings and baked into the video on publish (dev build with
 * ffmpeg). */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image as RNImage, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import Slider from '@react-native-community/slider';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { Canvas, ColorMatrix, Image as SkiaImage, useImage } from '@shopify/react-native-skia';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Page, HeaderLink, Cap } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { mmss } from '@/lib/moments';
import { VIDEO_FILTER_NAMES, VideoFilter, mergeClipsNative, ffmpegAvailable, applyVideoEffectNative } from '@/lib/videoTrim';

const SPEEDS: [number, string][] = [[0.5, 'Slow-mo'], [1, 'Normal'], [1.5, 'Fast'], [2, '2x']];
const STICKER_COLORS = ['#ffffff', '#000000', '#ffd60a', '#ff375f', '#0a84ff', '#34c759'];
const STICKER_SIZES: [number, string][] = [[28, 'S'], [40, 'M'], [56, 'L']];
type Sticker = { id: string; text: string; x: number; y: number; color: string; size: number };

// Skia ColorMatrix approximations of the ffmpeg presets (preview only).
function satMatrix(s: number): number[] {
  const a = 0.213, b = 0.715, c = 0.072;
  return [a + (1 - a) * s, b - b * s, c - c * s, 0, 0, a - a * s, b + (1 - b) * s, c - c * s, 0, 0, a - a * s, b - b * s, c + (1 - c) * s, 0, 0, 0, 0, 0, 1, 0];
}
function mul(bright: number, contrast: number, sat: number, rBias = 0, bBias = 0): number[] {
  const t = (1 - contrast) / 2;
  const m = satMatrix(sat);
  // scale rgb rows by contrast, offset by brightness/contrast and channel bias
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

function FilterThumb({ uri, name, size, h, full }: { uri: string | null; name: VideoFilter; size: number; h?: number; full?: boolean }) {
  const img = useImage(uri || '');
  const m = FILTER_MATRICES[name];
  const style = full ? { flex: 1 } : { width: size, height: size, borderRadius: 10, overflow: 'hidden' as const };
  if (!img) return <View style={full ? { flex: 1 } : { width: size, height: size, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)' }} />;
  return (
    <Canvas style={style}>
      {full
        ? <SkiaImage image={img} fit="cover" width={size} height={h || 380} />
        : <SkiaImage image={img} fit="cover" width={size} height={size} />}
        {m ? <ColorMatrix matrix={m} /> : null}
      </SkiaImage>
    </Canvas>
  );
}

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
  const [filter, setFilter] = useState<VideoFilter>('none');
  const [frame, setFrame] = useState<string | null>(null);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [stickerText, setStickerText] = useState('');
  const [stickerColor, setStickerColor] = useState(STICKER_COLORS[0]);
  const [stickerSize, setStickerSize] = useState(40);
  const [selSticker, setSelSticker] = useState<string | null>(null);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [coverMs, setCoverMs] = useState<number | null>(null);
  const [covers, setCovers] = useState<string[]>([]);
  const [videoSize, setVideoSize] = useState({ w: 1, h: 1 });
  const [merging, setMerging] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [encoding, setEncoding] = useState(false);
  const previewTimer = useRef<any>(null);
  useEffect(() => () => { if (previewTimer.current) clearTimeout(previewTimer.current); }, []);
  const trimRef = useRef({ start: 0, end: durS });
  trimRef.current = { start: trimStart, end: trimEnd };

  const player = useVideoPlayer(uri ?? null, (p) => {
    p.loop = true;
    p.muted = false;
    p.play();
  });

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

  // Grab a still of the current frame for the filter previews.
  async function captureFrame(): Promise<string | null> {
    try {
      const t = Math.round(Math.max(trimStart, Math.min(pos, trimEnd)) * 1000);
      const r = await VideoThumbnails.getThumbnailAsync(uri, { time: t, quality: 0.7 });
      setFrame(r.uri);
      return r.uri;
    } catch { return null; }
  }

  // Cover frame strip: 5 thumbnails across the clip.
  useEffect(() => {
    let alive = true;
    (async () => {
      const out: string[] = [];
      for (let i = 0; i < 5; i++) {
        try {
          const t = Math.round((durS * (i + 0.5) / 5) * 1000);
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
    setShowPreview(true);
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = setTimeout(() => setShowPreview(false), 1500);
    if (name === 'none') { setPreviewUri(null); setEncoding(false); return; }
    if (!ffmpegAvailable()) return; // Expo Go: keep the still-flash fallback
    setEncoding(true);
    try {
      const out = await applyVideoEffectNative(uri, { filter: name });
      if (out) setPreviewUri(out);
    } finally {
      setEncoding(false);
      setShowPreview(false);
      if (previewTimer.current) clearTimeout(previewTimer.current);
    }
  }

  function addSticker() {
    if (!stickerText.trim()) return;
    const s: Sticker = { id: String(Date.now()), text: stickerText.trim(), x: 0.3, y: 0.3, color: stickerColor, size: stickerSize };
    setStickers((p) => [...p, s]);
    setSelSticker(s.id);
    setStickerText('');
  }

  function makeDrag(id: string) {
    const startRef = { x: 0, y: 0, sx: 0, sy: 0 };
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: () => { setSelSticker(id); return true; },
      onMoveShouldSetPanResponderCapture: () => true,
      onStartShouldSetPanResponder: () => { setSelSticker(id); return true; },
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e, g) => {
        const s = stickers.find((k) => k.id === id);
        if (!s) return;
        startRef.sx = g.vx; startRef.sy = g.vy;
        startRef.x = s.x; startRef.y = s.y;
      },
      onPanResponderMove: (e, g) => {
        const s = stickers.find((k) => k.id === id);
        if (!s || !videoSize.w) return;
        const nx = Math.min(0.92, Math.max(0, startRef.x + g.dx / videoSize.w));
        const ny = Math.min(0.92, Math.max(0, startRef.y + g.dy / videoSize.h));
        setStickers((p) => p.map((k) => (k.id === id ? { ...k, x: nx, y: ny } : k)));
      },
    });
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
        uri, dur: String(durS), overlay,
        sp: String(speed), ts: String(trimStart), te: String(trimEnd),
        fl: filter,
        ov: JSON.stringify(stickers),
        rot: String(rotate), fh: flipH ? '1' : '0',
        cover: coverMs != null ? String(Math.round(coverMs)) : '',
      },
    } as any);
  }

  const pv = mul(0, 1, 1);
  void pv;
  const transform = [{ rotate: rotate + 'deg' }, { scaleX: flipH ? -1 : 1 }];
  return (
    <Page title="Edit video" right={<HeaderLink label="Next" onPress={goNext} />}>
      <View style={{ height: 380, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000', marginTop: 8 }}
        onLayout={(e) => setVideoSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <View style={{ flex: 1, transform }}>
          <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
        </View>
        {/* Selected filter previewed on a still of the current frame */}
        {filter !== 'none' && frame && showPreview && (
          <View pointerEvents="none" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            <FilterThumb uri={frame} name={filter} size={videoSize.w} h={videoSize.h} full />
          </View>
        )}
        {/* Caption overlay (bottom center) */}
        {!!overlay && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 12, right: 12, bottom: 14, padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.6)' }}>
            <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{overlay}</Text>
          </View>
        )}
        {/* Draggable text stickers */}
        {stickers.map((s) => (
          <View key={s.id} {...makeDrag(s.id).panHandlers}
            style={{ position: 'absolute', left: s.x * videoSize.w, top: s.y * videoSize.h, borderWidth: selSticker === s.id ? 1.5 : 0, borderColor: colors.gold, borderRadius: 6, padding: 3 }}>
            <Text style={{ color: s.color, fontSize: s.size * (videoSize.w / 360), fontWeight: '800' }}>{s.text}</Text>
          </View>
        ))}
        <Pressable onPress={() => setPlaying((p) => !p)} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -32, marginTop: -32, width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}>
          {!playing && <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="play" size={30} color="#fff" /></View>}
        </Pressable>
        {encoding && (
          <View pointerEvents="none" style={{ position: 'absolute', left: 12, bottom: 52, paddingHorizontal: 12, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Applying filter...</Text>
          </View>
        )}
        <View pointerEvents="none" style={{ position: 'absolute', left: 12, top: 12, paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{mmss(pos)} / {mmss(trimEnd)}</Text>
        </View>
      </View>

      {/* Filters with real frame previews */}
      <Cap>Filters</Cap>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 4 }}>
        {VIDEO_FILTER_NAMES.map((name) => (
          <Pressable key={name} onPress={() => { selectFilter(name); }} accessibilityRole="button" accessibilityState={{ selected: filter === name }} style={{ alignItems: 'center', width: 62 }}>
            <View style={{ borderRadius: 12, borderWidth: 2, borderColor: filter === name ? colors.gold : 'transparent', overflow: 'hidden' }}>
              <FilterThumb uri={frame} name={name} size={54} />
            </View>
            <Text style={{ color: filter === name ? colors.gold : colors.mute, fontSize: 11, fontWeight: '700', marginTop: 3, textTransform: 'capitalize' }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Speed */}
      <Cap>Speed</Cap>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {SPEEDS.map(([val, label]) => (
          <Pressable key={String(val)} onPress={() => setSpeed(val as number)} accessibilityRole="button" accessibilityState={{ selected: speed === val }}
            style={{ paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: speed === val ? colors.teal : colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text style={{ color: speed === val ? colors.onTeal : colors.text, fontWeight: '700', fontSize: 12.5 }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Trim */}
      <Cap>Trim</Cap>
      <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '600' }}>{trimStart.toFixed(1)}s - {trimEnd.toFixed(1)}s of {durS.toFixed(1)}s</Text>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.panel, marginTop: 8, marginHorizontal: 4 }}>
        <View style={{ position: 'absolute', left: (trimStart / durS) * 100 + '%', width: Math.max(2, ((trimEnd - trimStart) / durS) * 100) + '%', height: 6, borderRadius: 3, backgroundColor: colors.gold }} />
        <View style={{ position: 'absolute', left: Math.min(98, (pos / durS) * 100) + '%', width: 3, height: 6, borderRadius: 2, backgroundColor: colors.teal }} />
      </View>
      <Slider minimumValue={0} maximumValue={Math.max(0.5, durS - 0.5)} value={trimStart} onValueChange={(v) => setTrimStart(Math.min(v, trimEnd - 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim start" />
      <Slider minimumValue={0.5} maximumValue={durS} value={trimEnd} onValueChange={(v) => setTrimEnd(Math.max(v, trimStart + 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim end" />

      {/* Transform */}
      <Cap>Rotate and flip</Cap>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={() => setRotate((r) => (r + 270) % 360)} accessibilityRole="button" accessibilityLabel="Rotate left" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="refresh" size={20} color={colors.text} style={{ transform: [{ scaleX: -1 }] }} />
        </Pressable>
        <Pressable onPress={() => setRotate((r) => (r + 90) % 360)} accessibilityRole="button" accessibilityLabel="Rotate right" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="refresh" size={20} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => setFlipH((f) => !f)} accessibilityRole="button" accessibilityLabel="Flip horizontally" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: flipH ? colors.teal : colors.panel, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="swap-horizontal" size={20} color={flipH ? colors.onTeal : colors.text} />
        </Pressable>
        <Pressable onPress={addClip} disabled={merging} accessibilityRole="button" accessibilityLabel="Merge another clip" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 42, borderRadius: 21, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="add-circle-outline" size={20} color={colors.text} />
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12.5 }}>Merge clip</Text>
        </Pressable>
      </View>

      {/* Text stickers */}
      <Cap>Text stickers</Cap>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <View style={{ flex: 1 }}><TextField label="Sticker text" value={stickerText} onChangeText={setStickerText} maxLength={40} placeholder="Add a sticker" /></View>
        <Pressable onPress={addSticker} accessibilityRole="button" accessibilityLabel="Add sticker" style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="add" size={24} color={colors.onPrimary} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, alignItems: 'center' }}>
        {STICKER_COLORS.map((c) => (
          <Pressable key={c} onPress={() => setStickerColor(c)} accessibilityRole="button" accessibilityLabel={'Color ' + c}
            style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c, borderWidth: stickerColor === c ? 2.5 : 1, borderColor: stickerColor === c ? colors.gold : colors.line }} />
        ))}
        {STICKER_SIZES.map(([v, l]) => (
          <Pressable key={l} onPress={() => setStickerSize(v)} accessibilityRole="button" accessibilityState={{ selected: stickerSize === v }}
            style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: stickerSize === v ? colors.teal : colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text style={{ color: stickerSize === v ? colors.onTeal : colors.text, fontWeight: '800', fontSize: 12 }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      {stickers.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {stickers.map((s) => (
            <Pressable key={s.id} onPress={() => setSelSticker(s.id)} accessibilityRole="button" accessibilityLabel={'Sticker ' + s.text}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: selSticker === s.id ? colors.gold : colors.panel, borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ color: selSticker === s.id ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '700' }}>{s.text}</Text>
              <Pressable onPress={() => setStickers((p) => p.filter((k) => k.id !== s.id))} accessibilityRole="button" accessibilityLabel="Remove sticker" hitSlop={6}>
                <Ionicons name="close" size={14} color={selSticker === s.id ? colors.onPrimary : colors.mute} />
              </Pressable>
            </Pressable>
          ))}
        </View>
      )}
      <Text style={{ color: colors.mute, fontSize: 12, marginTop: 4 }}>Drag stickers on the video to place them.</Text>

      {/* Cover frame */}
      <Cap>Cover frame</Cap>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
        {covers.map((c, i) => {
          const t = Math.round((durS * (i + 0.5) / 5) * 1000);
          const sel = coverMs != null && Math.abs(coverMs - t) < durS * 50;
          return c ? (
            <Pressable key={i} onPress={() => setCoverMs(t)} accessibilityRole="button" accessibilityLabel={'Cover frame ' + (i + 1)}
              style={{ borderRadius: 10, borderWidth: 2, borderColor: sel ? colors.gold : 'transparent', overflow: 'hidden' }}>
              <RNImage source={{ uri: c }} style={{ width: 54, height: 72 }} resizeMode="cover" />
            </Pressable>
          ) : null;
        })}
      </ScrollView>
      <Text style={{ color: colors.mute, fontSize: 12, marginTop: 2 }}>{coverMs != null ? 'Cover at ' + mmss(coverMs / 1000) : 'No custom cover. The first frame is used.'}</Text>

      {/* Caption */}
      <Cap>Caption</Cap>
      <TextField label="Text on video (optional)" value={overlay} onChangeText={setOverlay} maxLength={80} placeholder="The choir found a harmony I did not write" />
      <Text style={{ color: colors.mute, fontSize: 12, marginTop: 6 }}>The video loops inside your trim range so you see exactly what will post. Filters play with the video once applied (short encode on the dev build) and are baked in on publish.</Text>
    </Page>
  );
}
