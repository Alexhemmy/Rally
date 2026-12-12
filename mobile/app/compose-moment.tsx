/** Compose Moment
 * Reels are Moments: videos (single upload, optional mute) and photos
 * (multi-select, swipeable preview). Both can carry a Rally sound.
 * Publishes through POST /api/moments with a media array.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, Text, View, Image as RNImage } from 'react-native';
import { useFocusEffect, Stack, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Page, Footer, Cap } from '@/components/studio/Kit';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';
import { useSounds } from '@/hooks/useSounds';
import { SoundTextInput } from '@/components/SoundTextInput';
import { api, getToken } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { takePhotoEdits } from '@/lib/photoEditBus';
import { encodeSlideshowNative, mergeClipsNative } from '@/lib/videoTrim';

const MAX_PHOTOS = 6;
type Draft = { url: string; kind: 'image' | 'video' };
type SoundRow = { id: string; title: string; ownerHandle?: string | null };

export default function ComposeMomentScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  const { success, click, error: errSound } = useSounds();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [categoryTag, setCategoryTag] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [page, setPage] = useState(0);
  const [videoMuted, setVideoMuted] = useState(false);
  const [sound, setSound] = useState<SoundRow | null>(null);
  const [soundSheet, setSoundSheet] = useState(false);
  const [soundList, setSoundList] = useState<SoundRow[] | null>(null);
  const [soundQuery, setSoundQuery] = useState('');
  const [uploading, setUploading] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const pagerRef = useRef<FlatList<any>>(null);

  const videoDraft = drafts.find((d) => d.kind === 'video') || null;
  const photoDrafts = drafts.filter((d) => d.kind === 'image');
  const videoPlayer = useVideoPlayer(videoDraft ? videoDraft.url : null, (p) => {
    p.loop = true;
    p.muted = videoMuted;
    p.play();
  });
  useEffect(() => { videoPlayer.muted = videoMuted; }, [videoMuted, videoPlayer]);

  // Receive edited photos from the photo editor screen.
  useFocusEffect(useCallback(() => {
    const edits = takePhotoEdits();
    if (edits.length > 0) {
      setDrafts((d) => {
        const next = [...d];
        for (const e of edits) { if (next[e.index]) next[e.index] = { ...next[e.index], url: e.uri }; }
        return next;
      });
    }
  }, []));

  async function ensurePermission(camera: boolean): Promise<boolean> {
    const res = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!res.granted) {
      Alert.alert('Permission needed', camera
        ? 'Rally needs camera access to take photos and videos. Enable it in Settings.'
        : 'Rally needs photo library access to pick media. Enable it in Settings.');
      return false;
    }
    return true;
  }

  /** Multipart upload: works for photos and videos, single or multi-select
   * (Android does not return base64 for multi-select). */
  async function uploadMultipart(localUri: string, mimeType: string): Promise<string> {
    const base = await getApiUrl();
    const token = getToken() || '';
    const form = new FormData();
    // @ts-ignore React Native FormData file part
    form.append('file', { uri: localUri, name: 'upload', type: mimeType });
    const res = await fetch(base + '/api/media/upload-video', {
      method: 'POST',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as any)?.error?.message || 'Upload failed');
    const url = (data as any)?.media?.absoluteUrl || (data as any)?.media?.url;
    if (!url) throw new Error('Upload failed');
    return url;
  }

  async function pickPhotos() {
    impact('medium');
    click();
    if (!(await ensurePermission(false))) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS,
    });
    if (res.canceled || !res.assets?.length) return;
    setUploading(res.assets.length);
    try {
      const uploaded: Draft[] = [];
      for (const a of res.assets) {
        if (!a.uri) throw new Error('Could not read a selected photo.');
        const url = await uploadMultipart(a.uri, a.mimeType || 'image/jpeg');
        uploaded.push({ url, kind: 'image' });
        setUploading((n) => n - 1);
      }
      setDrafts((d) => [...d.filter((x) => x.kind === 'video'), ...uploaded].slice(0, MAX_PHOTOS));
      setPage(0);
      success();
      impact('success');
    } catch (e: any) {
      errSound();
      impact('error');
      Alert.alert('Media upload', e.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(0);
    }
  }

  async function takePhotoOrVideo(kind: 'photo' | 'video') {
    impact('medium');
    click();
    if (!(await ensurePermission(true))) return;
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: kind === 'video' ? ['videos'] : ['images'],
      quality: 0.7,
      videoMaxDuration: 180,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    setUploading(1);
    try {
      if (kind === 'photo') {
        if (!a.uri) throw new Error('Could not read the photo.');
        const url = await uploadMultipart(a.uri, a.mimeType || 'image/jpeg');
        setDrafts((d) => [...d, { url, kind: 'image' }].slice(0, MAX_PHOTOS));
      } else {
        setDrafts((d) => [{ url: a.uri, kind: 'video' }, ...d.filter((x) => x.kind === 'image')]);
      }
      success();
      impact('success');
    } catch (e: any) {
      errSound();
      impact('error');
      Alert.alert('Media upload', e.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(0);
    }
  }

  async function pickVideos() {
    impact('medium');
    click();
    if (!(await ensurePermission(false))) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (res.canceled || !res.assets?.length) return;
    try {
      let local = res.assets[0].uri;
      const durS = Math.round((res.assets.reduce((s, a) => s + (a.duration || 0), 0)) / 1000);
      if (res.assets.length > 1) {
        setPublishing(true);
        const merged = await mergeClipsNative(res.assets.map((a) => a.uri));
        if (!merged) {
          Alert.alert('Merge clips', 'Merging needs the Rally dev build. Only the first clip was added.');
        } else {
          local = merged;
        }
      }
      if (!local) throw new Error('Could not read the video.');
      setDrafts((d) => [{ url: local, kind: 'video' }, ...d.filter((x) => x.kind === 'image')]);
      success();
      impact('success');
      void durS;
    } catch (e: any) {
      errSound();
      impact('error');
      Alert.alert('Video', e.message || 'Could not add the video.');
    } finally { setPublishing(false); }
  }

  async function makeVideo() {
    if (photoDrafts.length < 2) return;
    setPublishing(true);
    try {
      const out = await encodeSlideshowNative(photoDrafts.map((d) => d.url));
      if (!out) {
        Alert.alert('Make video', 'Video encoding needs the Rally dev build. The photos will still post as a swipeable set.');
        return;
      }
      setDrafts([{ url: out, kind: 'video' }]);
      success();
      impact('success');
    } catch (e: any) {
      Alert.alert('Make video', e.message || 'Encoding failed.');
    } finally {
      setPublishing(false);
    }
  }

  function openSoundSheet() {
    setSoundSheet(true);
    setSoundQuery('');
    api<{ sounds: SoundRow[] }>('/api/sounds', { skipAuth: true })
      .then((r) => setSoundList(r.sounds || []))
      .catch(() => setSoundList([]));
  }

  function searchSounds(q: string) {
    setSoundQuery(q);
    api<{ sounds: SoundRow[] }>('/api/sounds?q=' + encodeURIComponent(q), { skipAuth: true })
      .then((r) => setSoundList(r.sounds || []))
      .catch(() => {});
  }

  async function publish() {
    if (!title.trim()) {
      Alert.alert('Moment', 'Please add a title first');
      return;
    }
    if (drafts.length === 0) {
      Alert.alert('Moment', 'Add at least one photo or a video.');
      return;
    }
    setPublishing(true);
    impact('medium');
    try {
      // Videos stay local while editing; upload the final file now.
      let videoUrl: string | null = null;
      if (videoDraft) {
        if (/^https?:/.test(videoDraft.url)) {
          videoUrl = videoDraft.url;
        } else {
          setUploading(1);
          videoUrl = await uploadMultipart(videoDraft.url, 'video/mp4');
        }
      }
      await api('/api/moments', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: body.trim() || undefined,
          categoryTag: categoryTag.trim() || undefined,
          media: drafts.map((d) => ({ url: d.kind === 'video' ? (videoUrl || d.url) : d.url, type: d.kind === 'video' ? 'video' : 'image' })),
          mediaUrl: drafts[0].kind === 'video' ? (videoUrl || drafts[0].url) : drafts[0].url,
          mediaType: drafts[0].kind === 'video' ? 'video' : 'image',
          soundId: sound ? sound.id : undefined,
          videoMuted: drafts.some((d) => d.kind === 'video') ? videoMuted : undefined,
        }),
      });
      success();
      impact('success');
      Alert.alert('Published', 'Your Moment is live.', [
        { text: 'OK', onPress: () => router.replace('/feed' as any) },
      ]);
    } catch (e: any) {
      errSound();
      impact('error');
      Alert.alert('Publish failed', e.message || 'Could not publish your Moment.');
    } finally {
      setPublishing(false);
    }
  }

  const field = { backgroundColor: colors.panel, borderColor: colors.line, color: colors.text, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 16, fontSize: 16 } as const;
  const hasVideo = !!videoDraft;
  return (
    <Page title="New Moment" footer={<Footer label={publishing ? 'Publishing...' : 'Publish Moment'} onPress={publish} loading={publishing} disabled={publishing || uploading > 0 || !title.trim() || drafts.length === 0} />}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6 }}>Videos play as reels. Photos can be a swipeable set of up to 6.</Text>

      <Cap>Title</Cap>
      <SoundTextInput style={[field, { minHeight: 56 }]} accessibilityLabel="Moment title" placeholder="Give your Moment a title" placeholderTextColor={colors.dim} value={title} onChangeText={setTitle} maxLength={120} />

      <Cap>What is happening?</Cap>
      <SoundTextInput style={[field, { minHeight: 140, paddingTop: 14 }]} accessibilityLabel="Moment text" placeholder="Write something interesting..." placeholderTextColor={colors.dim} value={body} onChangeText={setBody} multiline maxLength={1000} textAlignVertical="top" />

      <Cap>Category tag (optional)</Cap>
      <SoundTextInput style={[field, { minHeight: 56 }]} accessibilityLabel="Category tag" placeholder="e.g. music, art, football" placeholderTextColor={colors.dim} value={categoryTag} onChangeText={setCategoryTag} maxLength={40} autoCapitalize="none" />

      <Cap>Media</Cap>
      {uploading > 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <ActivityIndicator color={colors.gold} />
          <Text style={{ color: colors.mute, fontSize: 13.5 }}>Uploading {uploading > 1 ? uploading + ' photos' : 'media'}...</Text>
        </View>
      )}
      {hasVideo && videoDraft && (
        <View style={{ height: 380, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000', marginBottom: 10 }}>
          <VideoView player={videoPlayer} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
          <Pressable
            onPress={() => setVideoMuted((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={videoMuted ? 'Unmute video' : 'Mute video'}
            style={{ position: 'absolute', right: 12, top: 12, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={videoMuted ? 'volume-mute' : 'volume-high'} size={22} color="#fff" />
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/moments/edit', params: { uri: videoDraft.url, dur: '0' } } as any)}
            accessibilityRole="button"
            accessibilityLabel="Edit video"
            style={{ position: 'absolute', left: 12, bottom: 12, paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Edit</Text>
          </Pressable>
          <Pressable
            onPress={() => setDrafts((d) => d.filter((x) => x.kind !== 'video'))}
            accessibilityRole="button"
            accessibilityLabel="Remove video"
            style={{ position: 'absolute', right: 12, bottom: 12, paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Remove</Text>
          </Pressable>
        </View>
      )}
      {!hasVideo && photoDrafts.length > 0 && (
        <View style={{ marginBottom: 10 }}>
          <FlatList
            ref={pagerRef}
            data={photoDrafts}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.url}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (e.nativeEvent.layoutMeasurement.width || 1)))}
            renderItem={({ item }) => (
              <RNImage source={{ uri: item.url }} style={{ width: 300, height: 380, borderRadius: 20 }} resizeMode="cover" />
            )}
          />
          {photoDrafts[page] && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              <GradientButton label="Edit photo" variant="ghost" size="sm" icon="color-wand-outline"
                onPress={() => {
                  const idx = drafts.indexOf(photoDrafts[page]);
                  if (idx >= 0) router.push({ pathname: '/moments/edit-photo', params: { uri: photoDrafts[page].url, index: String(idx) } } as any);
                }}
                disabled={uploading > 0 || publishing} />
            </View>
          )}
          {photoDrafts.length > 1 && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 }}>
              {photoDrafts.map((d, i) => (
                <View key={d.url} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === page ? colors.gold : colors.line }} />
              ))}
            </View>
          )}
          {photoDrafts.length > 1 && (
            <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 4, textAlign: 'center' }}>Swipe left for the next photo, right for the previous.</Text>
          )}
        </View>
      )}
      <View style={{ gap: 10 }}>
        {!hasVideo && photoDrafts.length >= 2 && (
          <GradientButton label="Make video (slideshow)" variant="ghost" icon="film-outline" onPress={makeVideo} disabled={uploading > 0 || publishing} fullWidth />
        )}
        {!hasVideo && (
          <GradientButton label="Add photos (up to 6)" variant="ghost" icon="images-outline" onPress={pickPhotos} disabled={uploading > 0 || publishing} fullWidth />
        )}
        {!hasVideo && (
          <GradientButton label="Take a photo" variant="ghost" icon="camera-outline" onPress={() => takePhotoOrVideo('photo')} disabled={uploading > 0 || publishing} fullWidth />
        )}
        <GradientButton label={hasVideo ? 'Replace video' : 'Choose videos (merge into one)'} variant="ghost" icon="albums-outline" onPress={pickVideos} disabled={uploading > 0 || publishing} fullWidth />
        <GradientButton label={hasVideo ? 'Record a new video' : 'Record a video'} variant="ghost" icon="videocam-outline" onPress={() => takePhotoOrVideo('video')} disabled={uploading > 0 || publishing} fullWidth />
        <GradientButton
          label={sound ? 'Sound: ' + sound.title : 'Add sound'}
          variant="ghost"
          icon="musical-notes-outline"
          onPress={openSoundSheet}
          disabled={publishing}
          fullWidth
        />
      </View>

      <Modal visible={soundSheet} animationType="slide" onRequestClose={() => setSoundSheet(false)}>
        <View style={{ flex: 1, backgroundColor: colors.ink, paddingTop: 60, paddingHorizontal: 16 }}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>Add sound</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <SoundTextInput
              style={[field, { flex: 1, minHeight: 46 }]}
              accessibilityLabel="Search sounds"
              placeholder="Search the Rally library"
              placeholderTextColor={colors.dim}
              value={soundQuery}
              onChangeText={searchSounds}
            />
            <Pressable onPress={() => setSoundSheet(false)} accessibilityRole="button" accessibilityLabel="Close" style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>
          <FlatList
            data={soundList || []}
            keyExtractor={(s) => s.id}
            style={{ marginTop: 12 }}
            ListEmptyComponent={<Text style={{ color: colors.mute, marginTop: 24, textAlign: 'center' }}>{soundList === null ? 'Loading...' : 'No sounds found. Videos without a pick keep their original sound.'}</Text>}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => { setSound(item); setSoundSheet(false); success(); }}
                accessibilityRole="button"
                accessibilityLabel={'Use sound ' + item.title}
                style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="musical-notes" size={20} color={colors.gold} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>{item.title}</Text>
                  {!!item.ownerHandle && <Text style={{ color: colors.mute, fontSize: 12.5 }}>@{item.ownerHandle}</Text>}
                </View>
                {sound?.id === item.id && <Ionicons name="checkmark" size={20} color={colors.teal} />}
              </Pressable>
            )}
          />
          <Pressable
            onPress={() => { setSound(null); setSoundSheet(false); }}
            accessibilityRole="button"
            accessibilityLabel="No sound"
            style={{ paddingVertical: 16, alignItems: 'center' }}>
            <Text style={{ color: colors.mute, fontWeight: '700' }}>No sound (original audio only)</Text>
          </Pressable>
        </View>
      </Modal>

      {(drafts.length > 0) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 10, flexWrap: 'wrap' }}>
          <Text style={{ color: colors.teal, fontSize: 14, fontWeight: '700', flex: 1 }} numberOfLines={1}>
            {hasVideo ? 'Video' : photoDrafts.length > 1 ? photoDrafts.length + ' photos' : 'Photo'} attached
          </Text>
          <GradientButton label="Remove all" variant="ghost" size="sm" onPress={() => { setDrafts([]); setPage(0); }} />
        </View>
      )}
    </Page>
  );
}
