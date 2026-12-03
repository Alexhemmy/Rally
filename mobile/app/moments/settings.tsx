/** Post settings - Rally design (screen 122). Posts through the existing POST /api/moments. */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Group, Row, ToggleRow, HeaderLink, Note } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { AudienceSheet } from '@/components/AudienceSheet';
import { api, getToken } from '@/lib/api';
import { getApiUrl } from '@/lib/config';


export default function PostSettings() {
  const router = useRouter();
  const { uri, dur, overlay } = useLocalSearchParams<{ uri: string; dur?: string; overlay?: string }>();
  const [caption, setCaption] = useState(overlay || '');
  const [who, setWho] = useState('Everyone'); const [replies, setReplies] = useState('Everyone'); const [aud, setAud] = useState(false);
  const [gifts, setGifts] = useState(true); const [comments, setComments] = useState(true); const [translate, setTranslate] = useState(true); const [club, setClub] = useState(false);
  const [busy, setBusy] = useState(false);

  async function post() {
    if (!caption.trim()) { Alert.alert('Caption', 'Add a caption first.'); return; }
    setBusy(true);
    try {
      // TODO(api): video upload endpoint is assumed (multipart). The image upload endpoint takes base64 JSON.
      const base = await getApiUrl();
      const up = await FileSystem.uploadAsync(`${base}/api/media/upload-video`, uri, { httpMethod: 'POST', uploadType: FileSystem.FileSystemUploadType.MULTIPART, fieldName: 'file', mimeType: 'video/mp4', headers: { Authorization: `Bearer ${getToken()}` } });
      const media = JSON.parse(up.body)?.media;
      const tags = (caption.match(/#\w+/g) || []).map((t) => t.slice(1));
      const r: any = await api('/api/moments', { method: 'POST', body: JSON.stringify({ title: caption.trim().slice(0, 80), description: caption.trim(), categoryTag: tags[0], mediaUrl: media?.absoluteUrl || media?.url, mediaType: 'video', durationSec: Number(dur) || undefined, audience: club ? 'club' : who.toLowerCase(), replyAudience: replies.toLowerCase(), allowGifts: gifts, allowComments: comments, autoTranslate: translate }) });
      router.replace({ pathname: '/moments/live', params: { id: r?.moment?.id || r?.id || '' } } as any);
    } catch (e: any) { Alert.alert('Could not post', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Post settings" right={<HeaderLink label={busy ? 'Posting' : 'Post'} onPress={post} disabled={busy} />}>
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
