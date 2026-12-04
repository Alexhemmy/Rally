/** Photo editor: Skia filter presets, rotate, flip, crop ratio.
 * Applies edits to the selected photo and hands the result back to the
 * composer through lib/photoEditBus. Works in Expo Go (Skia is bundled).
 */
import { useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Canvas, ColorMatrix, Image as SkiaImage, Skia, useImage } from '@shopify/react-native-skia';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/Screen';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { pushPhotoEdits } from '@/lib/photoEditBus';

type Preset = { name: string; matrix: number[] };

// 4x5 color matrices (RGBA). Identity with tweaks per look.
const PRESETS: Preset[] = [
  { name: 'Original', matrix: [1,0,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0] },
  { name: 'Vivid', matrix: [1.25,0,0,0,-0.05, 0,1.2,0,0,-0.03, 0,0,1.25,0,-0.05, 0,0,0,1,0] },
  { name: 'Warm', matrix: [1.1,0,0,0,0.02, 0,1.02,0,0,0.01, 0,0,0.9,0,0, 0,0,0,1,0] },
  { name: 'Cool', matrix: [0.92,0,0,0,0, 0,1,0,0,0.01, 0,0,1.12,0,0.03, 0,0,0,1,0] },
  { name: 'Mono', matrix: [0.33,0.59,0.11,0,0, 0.33,0.59,0.11,0,0, 0.33,0.59,0.11,0,0, 0,0,0,1,0] },
  { name: 'Noir', matrix: [0.4,0.5,0.2,0,-0.06, 0.4,0.5,0.2,0,-0.06, 0.4,0.5,0.2,0,-0.06, 0,0,0,1,0] },
  { name: 'Fade', matrix: [0.85,0,0,0,0.08, 0,0.85,0,0,0.08, 0,0,0.85,0,0.08, 0,0,0,1,0] },
  { name: 'Gold', matrix: [1.15,0.05,0,0,0.02, 0.05,1.05,0,0,0.01, 0,0.05,0.8,0,0, 0,0,0,1,0] },
  { name: 'Sunset', matrix: [1.12,0,0.05,0,0.03, 0,0.95,0.05,0,0.02, 0.05,0,0.85,0,0.04, 0,0,0,1,0] },
  { name: 'Punch', matrix: [1.35,-0.15,0,0,0, -0.1,1.3,-0.1,0,0, 0,-0.15,1.35,0,0, 0,0,0,1,0] },
];

type Crop = { name: string; ratio: number | null };
const CROPS: Crop[] = [
  { name: 'Full', ratio: null },
  { name: 'Reel', ratio: 9 / 16 },
  { name: 'Square', ratio: 1 },
  { name: 'Wide', ratio: 16 / 9 },
  { name: 'Portrait', ratio: 4 / 5 },
];

export default function PhotoEditorScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const router = useRouter();
  const { uri, index } = useLocalSearchParams<{ uri: string; index?: string }>();
  const [preset, setPreset] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [crop, setCrop] = useState(0);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<any>(null);

  const image = useImage(uri ?? null);
  const matrix = PRESETS[preset].matrix;

  // Fit the image inside the editor canvas area.
  const layout = useMemo(() => {
    const W = 360, H = 480;
    if (!image) return { w: W, h: H };
    const rot = rotation % 180 !== 0;
    const iw = rot ? image.height : image.width;
    const ih = rot ? image.width : image.height;
    const c = CROPS[crop].ratio;
    const scale = c ? Math.min(W / (ih * c), H / ih) : Math.min(W / iw, H / ih);
    return { w: iw * scale, h: ih * scale };
  }, [image, rotation, crop]);

  function transform(x: number, y: number, w: number, h: number, deg: number, fx: boolean) {
    'worklet';
    return [
      { translateX: x + w / 2, translateY: y + h / 2 },
      { rotate: (deg * Math.PI) / 180 },
      { scaleX: fx ? -1 : 1 },
    ];
  }

  async function apply() {
    if (!uri || busy) return;
    setBusy(true);
    impact('medium');
    try {
      let outUri = uri;
      const needsManip = rotation !== 0 || flipX;
      if (needsManip) {
        const actions: ImageManipulator.Action[] = [];
        if (rotation !== 0) actions.push({ rotate: rotation });
        if (flipX) actions.push({ flip: ImageManipulator.FlipMode.Horizontal });
        const ctx = ImageManipulator.ImageManipulator.manipulate(uri);
        let m = ctx;
        if (rotation !== 0) m = m.rotate(rotation);
        if (flipX) m = m.flip(ImageManipulator.FlipMode.Horizontal);
        const rendered = await m.renderAsync();
        const shaped = await rendered.save({ compress: 0.9 });
        outUri = shaped.uri;
      }

      // Bake the color filter through a Skia snapshot.
      if (preset !== 0) {
        const img = await (async () => {
          const { makeImageFromView } = await import('@shopify/react-native-skia');
          return null;
        })();
        void img;
        const snapshot = await canvasRef.current?.makeImageSnapshotAsync?.();
        if (!snapshot) throw new Error('Could not render the filter');
        const bytes = snapshot.encodeToBytes();
        const path = FileSystem.cacheDirectory + 'edited-' + Date.now() + '.png';
        await FileSystem.writeAsStringAsync(path, Skia.Data.fromBytes(bytes).toBase64(), { encoding: FileSystem.EncodingType.Base64 });
        outUri = path;
      }

      pushPhotoEdits([{ uri: outUri, index: Number(index) || 0 }]);
      impact('success');
      router.back();
    } catch (e: any) {
      Alert.alert('Edit', e.message || 'Could not apply the edit.');
    } finally {
      setBusy(false);
    }
  }

  const Chip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: active }}
      style={[styles.chip, { backgroundColor: active ? colors.gold : colors.panel, borderColor: colors.line }]}>
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '700', fontSize: 12.5 }}>{label}</Text>
    </Pressable>
  );

  return (
    <Screen scroll edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8}>
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>Edit photo</Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={{ alignItems: 'center', paddingVertical: 14 }}>
        <Canvas ref={canvasRef} style={{ width: layout.w, height: layout.h, borderRadius: 18, backgroundColor: '#000' }}>
          {image && (
            <SkiaImage
              image={image}
              x={0}
              y={0}
              width={layout.w}
              height={layout.h}
              fit="cover"
              transform={transform(0, 0, layout.w, layout.h, rotation, flipX)}
              origin={{ x: layout.w / 2, y: layout.h / 2 }}
            >
              <ColorMatrix matrix={matrix} />
            </SkiaImage>
          )}
        </Canvas>
      </View>

      <View style={styles.tools}>
        <Pressable onPress={() => setRotation((r) => (r + 90) % 360)} accessibilityRole="button" accessibilityLabel="Rotate" style={[styles.tool, { backgroundColor: colors.panel }]}>
          <Ionicons name="refresh" size={20} color={colors.text} /><Text style={{ color: colors.text, fontSize: 11, marginTop: 2 }}>Rotate</Text>
        </Pressable>
        <Pressable onPress={() => setFlipX((f) => !f)} accessibilityRole="button" accessibilityLabel="Flip" style={[styles.tool, { backgroundColor: colors.panel }]}>
          <Ionicons name="swap-horizontal" size={20} color={colors.text} /><Text style={{ color: colors.text, fontSize: 11, marginTop: 2 }}>Flip</Text>
        </Pressable>
      </View>

      <Text style={[styles.cap, { color: colors.mute }]}>CROP</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {CROPS.map((c, i) => <Chip key={c.name} label={c.name} active={crop === i} onPress={() => setCrop(i)} />)}
      </ScrollView>

      <Text style={[styles.cap, { color: colors.mute }]}>FILTERS</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 20 }}>
        {PRESETS.map((p, i) => <Chip key={p.name} label={p.name} active={preset === i} onPress={() => { setPreset(i); impact('selection'); }} />)}
      </ScrollView>

      <View style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <GradientButton label={busy ? 'Applying...' : 'Apply'} onPress={apply} loading={busy} fullWidth />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 },
  tools: { flexDirection: 'row', justifyContent: 'center', gap: 14, paddingVertical: 10 },
  tool: { alignItems: 'center', justifyContent: 'center', width: 64, height: 56, borderRadius: 14 },
  chip: { paddingHorizontal: 14, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  cap: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, marginTop: 12, marginBottom: 8, paddingHorizontal: 16 },
});
