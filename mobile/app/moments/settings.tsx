/** Post settings - Rally design (screen 122). Posts through the existing POST /api/moments. */
import { useState } from 'react';
import Slider from '@react-native-community/slider';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Group, Row, ToggleRow, HeaderLink, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { AudienceSheet } from '@/components/AudienceSheet';
import { api, getToken } from '@/lib/api';
import { trimVideoNative, applyVideoEffectNative, rotateFlipNative, drawTextOverlaysNative, TextOverlay, VIDEO_FILTER_NAMES, VideoFilter } from '@/lib/videoTrim';
import { getApiUrl } from '@/lib/config';


export default function PostSettings() {
  const { colors } = useTheme();
  const router = useRouter();
  const { uri, dur, overlay, ts, te, sp, fl, ov, rot, fh, cover } = useLocalSearchParams<{ uri: string; dur?: string; overlay?: string; ts?: string; te?: string; sp?: string; fl?: string; ov?: string; rot?: string; fh?: string; cover?: string }>();
  const [caption, setCaption] = useState(overlay || '');
  const [who, setWho] = useState('Everyone'); const [replies, setReplies] = useState('Everyone'); const [aud, setAud] = useState(false);
  const [gifts, setGifts] = useState(true); const [comments, setComments] = useState(true); const [translate, setTranslate] = useState(true); const [club, setClub] = useState(false);
  const [busy, setBusy] = useState(false);
  const durS = Math.max(1, Number(dur) || 60);
  const [trimStart, setTrimStart] = useState(Number(ts) || 0);
  const [look, setLook] = useState<VideoFilter>((VIDEO_FILTER_NAMES as string[]).includes(fl || '') ? (fl as VideoFilter) : 'none');
  const [speed, setSpeed] = useState(Number(sp) || 1);
  const [trimEnd, setTrimEnd] = useState(Number(te) || durS);
  const [stickers] = useState<TextOverlay[]>(() => { try { return ov ? JSON.parse(ov) : []; } catch { return []; } });
  const coverMs = cover ? Number(cover) : undefined;

  async function post() {
    if (!caption.trim()) { Alert.alert('Caption', 'Add a caption first.'); return; }
    setBusy(true);
    try {
      // TODO(api): video upload endpoint is assumed (multipart). The image upload endpoint takes base64 JSON.
      // Re-encode the trimmed range with ffmpeg when the dev build has the module;
      // falls back to uploading the full clip (playback still honors the range).
      let uploadUri = uri;
      // Bake pipeline: trim -> rotate/flip -> filter/speed -> text stickers.
      // Each step returns null when the native module is missing and the
      // previous uri is kept (playback still honors the trim range).
      if (trimStart > 0.3 || trimEnd < durS - 0.3) {
        const trimmed = await trimVideoNative(uri, Math.round(trimStart * 1000), Math.round(trimEnd * 1000));
        if (trimmed) uploadUri = trimmed;
      }
      const rotv = Number(rot) || 0;
      if (rotv % 360 !== 0 || fh === '1') {
        const rf = await rotateFlipNative(uploadUri, { rotate: rotv, flipH: fh === '1' });
        if (rf) uploadUri = rf;
      }
      if (look !== 'none' || speed !== 1) {
        const eff = await applyVideoEffectNative(uploadUri, { filter: look, speed: speed !== 1 ? speed : undefined });
        if (eff) uploadUri = eff;
      }
      if (stickers.length > 0) {
        const txt = await drawTextOverlaysNative(uploadUri, stickers);
        if (txt) uploadUri = txt;
      }
      const base = await getApiUrl();
      const up = await FileSystem.uploadAsync(`${base}/api/media/upload-video`, uploadUri, { httpMethod: 'POST', uploadType: FileSystem.FileSystemUploadType.MULTIPART, fieldName: 'file', mimeType: 'video/mp4', headers: { Authorization: `Bearer ${getToken()}` } });
      const media = JSON.parse(up.body)?.media;
      const trimStartMs = trimStart > 0.3 ? Math.round(trimStart * 1000) : undefined;
      const trimEndMs = trimEnd < durS - 0.3 ? Math.round(trimEnd * 1000) : undefined;
      const tags = (caption.match(/#\w+/g) || []).map((t) => t.slice(1));
      const r: any = await api('/api/moments', { method: 'POST', body: JSON.stringify({ title: caption.trim().slice(0, 80), description: caption.trim(), categoryTag: tags[0], mediaUrl: media?.absoluteUrl || media?.url, mediaType: 'video', durationSec: Math.max(1, Math.round(trimEnd - trimStart)) || undefined, trimStartMs, trimEndMs, coverTimeMs: coverMs, audience: club ? 'club' : who.toLowerCase(), replyAudience: replies.toLowerCase(), allowGifts: gifts, allowComments: comments, autoTranslate: translate }) });
      router.replace({ pathname: '/moments/live', params: { id: r?.moment?.id || r?.id || '' } } as any);
    } catch (e: any) { Alert.alert('Could not post', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Post settings" right={<HeaderLink label={busy ? 'Posting' : 'Post'} onPress={post} disabled={busy} />}>
      {/* Looks + speed (baked with ffmpeg on the dev build) */}
      <View style={{ marginTop: 8 }}>
        <Text style={{ color: colors.mute, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>EFFECTS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
          {VIDEO_FILTER_NAMES.map((name) => (
            <Pressable key={name} onPress={() => setLook(name)} accessibilityRole="button" accessibilityState={{ selected: look === name }}
              style={{ paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: look === name ? colors.gold : colors.panel, borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ color: look === name ? colors.onPrimary : colors.text, fontWeight: '700', fontSize: 12.5, textTransform: 'capitalize' }}>{name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          {[['Slow-mo', 0.5], ['Normal', 1], ['Fast', 1.5], ['2x', 2]].map(([label, val]) => (
            <Pressable key={String(label)} onPress={() => setSpeed(val as number)} accessibilityRole="button" accessibilityState={{ selected: speed === val }}
              style={{ paddingHorizontal: 14, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: speed === val ? colors.teal : colors.panel, borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ color: speed === val ? colors.onTeal : colors.text, fontWeight: '700', fontSize: 12.5 }}>{String(label)}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {/* Trim: pick the part of the clip that posts */}
      <View style={{ marginTop: 8 }}>
        <Text style={{ color: colors.mute, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 }}>TRIM</Text>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>{trimStart.toFixed(1)}s - {trimEnd.toFixed(1)}s</Text>
        <Slider minimumValue={0} maximumValue={durS} value={trimStart} onSlidingComplete={(v) => setTrimStart(Math.min(v, trimEnd - 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim start" />
        <Slider minimumValue={0} maximumValue={durS} value={trimEnd} onSlidingComplete={(v) => setTrimEnd(Math.max(v, trimStart + 0.5))} minimumTrackTintColor={colors.gold} maximumTrackTintColor={colors.line} thumbTintColor={colors.gold} accessibilityLabel="Trim end" />
      </View>
      <View style={{ marginTop: 12 }}><TextField value={caption} onChangeText={setCaption} multiline maxLength={300} placeholder="Describe your Moment. Add #tags" style={{ height: 110, paddingTop: 14, textAlignVertical: 'top' }} /></View>
      <Group>
        <Row icon="globe-outline" title="Who can watch" value={club ? 'Fan Club' : who} onPress={() => setAud(true)} />
        <ToggleRow icon="gift-outline" title="Allow Gifts" value={gifts} onChange={setGifts} />
        <ToggleRow icon="chatbox-outline" title="Allow comments" value={comments} onChange={setComments} />
        <ToggleRow icon="language-outline" title="Auto-translate captions" value={translate} onChange={setTranslate} />
        <Row icon="calendar-outline" title="Schedule" value="Post now" />
        <ToggleRow icon="ribbon-outline" title="Fan Club only" value={club} onChange={setClub} last />
      </Group>
      <View style={{ marginTop: 14 }}><Note>Music you do not own can get a Moment removed. Use sounds from the Rally library.</Note></View>
      <AudienceSheet visible={aud} onClose={() => setAud(false)} watch={who} reply={replies} onSave={(w, r) => { setWho(w); setReplies(r); }} />
    </Page>
  );
}
