/** New post (Text / Photo / Audio / Link / Poll) - Rally design (screen 171). Creates a Post (not a Moment) through POST /api/posts. Posts show in the Home Feed. */
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { POSTS } from '@/lib/content';
import { Page, Group, Row, HeaderLink, Pills, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { AudienceSheet } from '@/components/AudienceSheet';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';

type Kind = 'text' | 'photo' | 'audio' | 'link' | 'poll';
const KINDS: { value: Kind; label: string }[] = [{ value: 'text', label: 'Text' }, { value: 'photo', label: 'Photo' }, { value: 'audio', label: 'Audio' }, { value: 'link', label: 'Link' }, { value: 'poll', label: 'Poll' }];

export default function NewPost() {
  const { colors } = useTheme();
  const router = useRouter();
  const [kind, setKind] = useState<Kind>('text');
  const [text, setText] = useState(''); const [link, setLink] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const [media, setMedia] = useState<{ url: string; type: 'image' | 'audio' } | null>(null);
  const [who, setWho] = useState('Everyone'); const [replies, setReplies] = useState('Everyone'); const [aud, setAud] = useState(false);
  const [busy, setBusy] = useState(false);

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission needed', 'Allow photo access in Settings.'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true });
    if (res.canceled || !res.assets?.[0]?.base64) return;
    const a = res.assets[0];
    if ((a.base64 as string).length > 12 * 1024 * 1024) { Alert.alert('Too large', 'Choose a photo under 12 MB.'); return; }
    setBusy(true);
    try {
      const up = await api<{ media: { url: string; absoluteUrl?: string } }>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: a.mimeType || 'image/jpeg', base64: a.base64 }) });
      const base = await getApiUrl();
      setMedia({ url: up.media.absoluteUrl || base + up.media.url, type: 'image' });
    } catch (e: any) { Alert.alert('Upload', e.message || 'Upload failed.'); } finally { setBusy(false); }
  }
  // TODO(audio): record or pick audio (expo-av) and upload; needs an audio upload endpoint.

  const pollOk = opts.filter((o) => o.trim()).length >= 2;
  const ready = !!text.trim() && (kind !== 'link' || /^https?:\/\//i.test(link.trim())) && (kind !== 'poll' || pollOk) && (kind !== 'photo' || !!media);

  async function post() {
    if (!ready) { Alert.alert('New post', kind === 'poll' ? 'Add a question and at least two options.' : kind === 'link' ? 'Add some text and a link starting with https://.' : 'Add the details first.'); return; }
    setBusy(true);
    try {
      const tags = (text.match(/#\w+/g) || []).map((t) => t.slice(1));
      const r: any = await api(POSTS.create, { method: 'POST', body: JSON.stringify({
        title: text.trim().slice(0, 80), description: text.trim(), categoryTag: tags[0],
        postType: kind, // TODO(api): /api/posts is assumed; see lib/content.ts
        mediaUrl: media?.url, mediaType: media?.type, linkUrl: kind === 'link' ? link.trim() : undefined,
        pollOptions: kind === 'poll' ? opts.map((o) => o.trim()).filter(Boolean) : undefined,
        audience: who.toLowerCase(), replyAudience: replies.toLowerCase() }) });
      router.replace({ pathname: '/post/[id]', params: { id: r?.post?.id || r?.id || '' } } as any);
    } catch (e: any) { Alert.alert('Could not post', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="New post" right={<HeaderLink label={busy ? 'Posting' : 'Post'} onPress={post} disabled={busy} />}>
      <View style={{ marginTop: 10 }}><Pills value={kind} onChange={(v: any) => setKind(v)} options={KINDS} /></View>
      <View style={{ marginTop: 14 }}><TextField value={text} onChangeText={setText} multiline maxLength={500} placeholder={kind === 'poll' ? 'Ask a question' : "What's new? Add #tags"} accessibilityLabel="Post text" style={{ height: 120, paddingTop: 14, textAlignVertical: 'top' }} /></View>
      {kind === 'photo' && (
        <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="Choose a photo" style={{ marginTop: 12, height: 120, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: media ? colors.teal : colors.line, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Ionicons name={media ? 'checkmark-circle' : 'image-outline'} size={28} color={media ? colors.teal : colors.mute} /><Text style={{ color: colors.mute, fontSize: 14, fontWeight: '600' }}>{media ? 'Photo added. Tap to change' : 'Choose a photo'}</Text>
        </Pressable>)}
      {kind === 'audio' && <View style={{ marginTop: 12 }}><Note icon="mic-outline" tone="mute">Audio posts are coming soon. Post as Text for now.</Note></View>}
      {kind === 'link' && <View style={{ marginTop: 12 }}><TextField value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" placeholder="https://" accessibilityLabel="Link" /></View>}
      {kind === 'poll' && (
        <View style={{ marginTop: 12, gap: 10 }}>
          {opts.map((o, i) => <TextField key={i} value={o} onChangeText={(t) => setOpts(opts.map((x, j) => (j === i ? t : x)))} maxLength={40} placeholder={`Option ${i + 1}`} accessibilityLabel={`Option ${i + 1}`} />)}
          {opts.length < 4 && <Pressable onPress={() => setOpts([...opts, ''])} accessibilityRole="button" style={{ height: 44, justifyContent: 'center' }}><Text style={{ color: colors.gold, fontWeight: '800', fontSize: 15 }}>+ Add option</Text></Pressable>}
        </View>)}
      <View style={{ marginTop: 10 }}><Group><Row icon="globe-outline" title="Who can see and reply" value={who} onPress={() => setAud(true)} last /></Group></View>
      <AudienceSheet visible={aud} onClose={() => setAud(false)} watch={who} reply={replies} onSave={(w, r) => { setWho(w); setReplies(r); }} />
    </Page>
  );
}
