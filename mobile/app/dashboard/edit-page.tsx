/** Edit page - Rally design (screen 90) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Page, Cap, HeaderLink, Loading } from '@/components/studio/Kit';
import { Avatar, TextField, Chip } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { useApi } from '@/lib/useApi';

export default function EditPage() {
  const { colors } = useTheme();
  const router = useRouter();
  const me = useApi<any>('/api/auth/me');
  const tax = useApi<{ industries: any[] }>('/api/discover/taxonomy');
  const [name, setName] = useState(''); const [bio, setBio] = useState(''); const [link, setLink] = useState('');
  const [avatar, setAvatar] = useState(''); const [spec, setSpec] = useState<string[]>([]);
  const [busy, setBusy] = useState(false); const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = me.data?.user || me.data; if (!u || ready) return;
    setName(u.displayName || ''); setBio(u.bio || ''); setAvatar(u.avatarUrl || '');
    setSpec((u.favoriteProfile?.specialties || []).map((s: any) => s.slug || s.name || s));
    setLink(u.favoriteProfile?.links?.[0]?.url || u.favoriteProfile?.website || '');
    setReady(true);
  }, [me.data]);

  const options: { slug: string; name: string }[] = (tax.data?.industries || []).flatMap((i: any) => (i.specialties || []).map((s: any) => ({ slug: s.slug, name: s.name }))).slice(0, 24);
  const toggle = (s: string) => setSpec((c) => c.includes(s) ? c.filter((x) => x !== s) : c.length >= 5 ? c : [...c, s]);

  async function photo() {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) return;
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true, allowsEditing: true, aspect: [1, 1] });
    if (r.canceled || !r.assets?.[0]?.base64) return;
    try {
      const up = await api<{ media: { url: string; absoluteUrl?: string } }>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: r.assets[0].mimeType || 'image/jpeg', base64: r.assets[0].base64 }) });
      setAvatar(up.media.absoluteUrl || (await getApiUrl()) + up.media.url);
    } catch (e: any) { Alert.alert('Photo', e.message || 'Upload failed.'); }
  }

  async function save() {
    setBusy(true);
    try {
      await api('/api/users/me', { method: 'PATCH', body: JSON.stringify({ displayName: name.trim(), bio: bio.trim(), ...(avatar ? { avatarUrl: avatar } : {}) }) });
      // TODO(api): specialties and links endpoint is assumed
      await api('/api/favorites/me', { method: 'PATCH', body: JSON.stringify({ specialties: spec, links: link.trim() ? [{ url: link.trim() }] : [] }) }).catch(() => {});
      router.back();
    } catch (e: any) { Alert.alert('Could not save', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Edit page" right={<HeaderLink label={busy ? 'Saving' : 'Save'} onPress={save} disabled={busy || !name.trim()} />}>
      {!ready ? <Loading /> : (
        <>
          <Pressable onPress={photo} accessibilityRole="button" accessibilityLabel="Change photo" style={{ alignSelf: 'center', marginVertical: 18 }}>
            <Avatar name={name || 'R'} uri={avatar || undefined} size={104} />
            <View style={{ position: 'absolute', right: 0, bottom: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: colors.gold, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="camera" size={15} color={colors.onPrimary} /></View>
          </Pressable>
          <TextField label="Display name" value={name} onChangeText={setName} maxLength={40} />
          <TextField label="Bio" value={bio} onChangeText={setBio} maxLength={160} multiline style={{ height: 100, paddingTop: 14, textAlignVertical: 'top' }} />
          <Cap>Specialties (up to 5)</Cap>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(options.length ? options : spec.map((s) => ({ slug: s, name: s }))).map((o) => <Chip key={o.slug} label={o.name} active={spec.includes(o.slug)} onPress={() => toggle(o.slug)} />)}
          </View>
          <View style={{ marginTop: 14 }}><TextField label="Links" value={link} onChangeText={setLink} autoCapitalize="none" keyboardType="url" placeholder="youtube.com/@yourname" left={<Ionicons name="link-outline" size={18} color={colors.mute} />} /></View>
        </>
      )}
    </Page>
  );
}
