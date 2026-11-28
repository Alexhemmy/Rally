/** Record - Rally design (screen 120). Needs expo-camera. */
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeProvider';
import { GradientButton } from '@/components/ui';
import { useHaptics } from '@/hooks/useHaptics';
import { mmss } from '@/lib/moments';

const LIMITS = [[15, '15s'], [60, '60s'], [180, '3 min']] as const;

export default function Record() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const cam = useRef<CameraView>(null);
  const [cp, askCam] = useCameraPermissions(); const [mp, askMic] = useMicrophonePermissions();
  const [front, setFront] = useState(false); const [limit, setLimit] = useState(60);
  const [rec, setRec] = useState(false); const [sec, setSec] = useState(0);
  const [clip, setClip] = useState<{ uri: string; dur: number } | null>(null);

  useEffect(() => { if (!rec) return; const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, [rec]);
  useEffect(() => { if (rec && sec >= limit) stop(); }, [sec, rec]);

  async function start() {
    if (!cam.current) return;
    impact('medium'); setSec(0); setRec(true);
    try { const r = await cam.current.recordAsync({ maxDuration: limit }); if (r?.uri) setClip({ uri: r.uri, dur: sec }); }
    catch (e: any) { Alert.alert('Recording', e.message || 'Could not record.'); } finally { setRec(false); }
  }
  function stop() { impact('light'); cam.current?.stopRecording(); }
  async function gallery() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Videos, quality: 0.8 });
    if (!r.canceled && r.assets?.[0]) go(r.assets[0].uri, Math.round((r.assets[0].duration || 0) / 1000));
  }
  const go = (uri: string, dur: number) => router.push({ pathname: '/moments/edit', params: { uri, dur: String(dur) } } as any);

  if (!cp || !mp) return <View style={{ flex: 1, backgroundColor: '#000' }} />;
  if (!cp.granted || !mp.granted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink, padding: 24, justifyContent: 'center', gap: 14 }}>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>Camera and microphone</Text>
        <Text style={{ color: colors.mute, fontSize: 15, textAlign: 'center', lineHeight: 22 }}>Rally needs both to record a Moment. You can also pick a video from your library.</Text>
        <GradientButton label="Allow access" onPress={async () => { await askCam(); await askMic(); }} fullWidth />
        <GradientButton label="Choose from library" variant="secondary" onPress={gallery} fullWidth />
        <GradientButton label="Close" variant="ghost" onPress={() => router.back()} fullWidth />
      </SafeAreaView>
    );
  }
  const Tool = ({ icon, label, onPress }: { icon: any; label: string; onPress?: () => void }) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ alignItems: 'center', marginBottom: 18 }}><Ionicons name={icon} size={26} color="#fff" /><Text style={{ color: '#fff', fontSize: 11, marginTop: 2 }}>{label}</Text></Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={cam} style={{ flex: 1 }} facing={front ? 'front' : 'back'} mode="video" />
      <SafeAreaView style={{ position: 'absolute', inset: 0 } as any} pointerEvents="box-none">
        <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' }}><View style={{ width: `${Math.min(100, (sec / limit) * 100)}%`, height: 3, borderRadius: 2, backgroundColor: colors.gold }} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close"><Ionicons name="close" size={28} color="#fff" /></Pressable>
            {rec && <View style={{ paddingHorizontal: 12, height: 30, borderRadius: 15, backgroundColor: colors.coral, justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800' }}>{mmss(sec)}</Text></View>}
            <View style={{ width: 28 }} />
          </View>
        </View>
        <View style={{ position: 'absolute', right: 14, top: 110 }}>
          <Tool icon="camera-reverse-outline" label="Flip" onPress={() => setFront((f) => !f)} />
          {/* TODO: Speed, Filters, Timer, Tools need an on-device video pipeline */}
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 14 }}>
          <Pressable onPress={gallery} accessibilityRole="button" accessibilityLabel="Choose from library" style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="images-outline" size={22} color="#fff" /></Pressable>
          <Pressable onPress={rec ? stop : start} accessibilityRole="button" accessibilityLabel={rec ? 'Stop recording' : 'Start recording'} style={{ width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: rec ? 30 : 60, height: rec ? 30 : 60, borderRadius: rec ? 8 : 30, backgroundColor: colors.coral }} />
          </Pressable>
          <Pressable onPress={() => clip && go(clip.uri, clip.dur)} disabled={!clip} accessibilityRole="button" accessibilityLabel="Use clip" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: clip ? colors.gold : 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="checkmark" size={24} color={clip ? colors.onPrimary : '#fff'} /></Pressable>
        </View>
        <Pressable onPress={() => router.replace('/new-post' as any)} accessibilityRole="button" style={{ alignSelf: 'center', paddingVertical: 6 }}><Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' }}>Photo, text or poll post</Text></Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26, paddingBottom: 8 }}>
          {LIMITS.map(([v, l]) => <Pressable key={v} onPress={() => !rec && setLimit(v)} accessibilityRole="button" accessibilityState={{ selected: limit === v }}><Text style={{ color: limit === v ? '#fff' : 'rgba(255,255,255,0.55)', fontSize: 14, fontWeight: limit === v ? '800' : '600' }}>{l}</Text></Pressable>)}
        </View>
      </SafeAreaView>
    </View>
  );
}
