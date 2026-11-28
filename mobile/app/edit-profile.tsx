/** Edit profile - Rally design (screen 105) */
import { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, ToggleRow, HeaderLink, Loading, Note } from '@/components/studio/Kit';
import { Avatar, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { getApiUrl } from '@/lib/config';
import { useApi } from '@/lib/useApi';

export default function EditProfile() {
  const { colors } = useTheme();
  const router = useRouter();
  const me = useApi<any>('/api/auth/me');
  const [f, setF] = useState({ displayName: '', handle: '', bio: '', avatarUrl: '', showLevel: true, showFollowing: false, showCity: true });
  const [ready, setReady] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { const u = me.data?.user || me.data; if (u && !ready) { setF((c) => ({ ...c, displayName: u.displayName || '', handle: u.handle || '', bio: u.bio || '', avatarUrl: u.avatarUrl || '', ...(u.profilePrivacy || {}) })); setReady(true); } }, [me.data]);
  const set = (p: Partial<typeof f>) => setF((c) => ({ ...c, ...p }));

  async function photo() {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!p.granted) return;
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7, base64: true, allowsEditing: true, aspect: [1, 1] });
    if (r.canceled || !r.assets?.[0]?.base64) return;
    try { const up = await api<any>('/api/media/upload', { method: 'POST', body: JSON.stringify({ mimeType: r.assets[0].mimeType || 'image/jpeg', base64: r.assets[0].base64 }) }); set({ avatarUrl: up.media.absoluteUrl || (await getApiUrl()) + up.media.url }); }
    catch (e: any) { Alert.alert('Photo', e.message || 'Upload failed.'); }
  }
  async function save() {
    setBusy(true);
    try {
      await api('/api/users/me', { method: 'PATCH', body: JSON.stringify({ displayName: f.displayName.trim(), bio: f.bio.trim(), ...(f.avatarUrl ? { avatarUrl: f.avatarUrl } : {}), profilePrivacy: { showLevel: f.showLevel, showFollowing: f.showFollowing, showCity: f.showCity } /* TODO(api) */ }) });
      router.back();
    } catch (e: any) { Alert.alert('Could not save', e.message || 'Try again.'); } finally { setBusy(false); }
  }

  return (
    <Page title="Edit profile" right={<HeaderLink label="Save" onPress={save} disabled={busy || !f.displayName.trim()} />}>
      {!ready ? <Loading /> : (
        <>
          <Pressable onPress={photo} accessibilityRole="button" accessibilityLabel="Change photo" style={{ alignSelf: 'center', marginVertical: 18 }}>
            <Avatar name={f.displayName || 'R'} uri={f.avatarUrl || undefined} size={96} />
            <View style={{ position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.gold, borderWidth: 3, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="camera" size={14} color={colors.onPrimary} /></View>
          </Pressable>
          <TextField label="Display name" value={f.displayName} onChangeText={(v) => set({ displayName: v })} maxLength={40} />
          <TextField label="Username" value={f.handle} editable={false} left={<Ionicons name="at" size={18} color={colors.mute} />} hint="Contact support to change your username." />
          <TextField label="Bio" value={f.bio} onChangeText={(v) => set({ bio: v })} maxLength={120} multiline style={{ height: 96, paddingTop: 14, textAlignVertical: 'top' }} />
          <Cap>On my profile</Cap>
          <Group>
            <ToggleRow icon="trophy-outline" title="Show my level" value={f.showLevel} onChange={(v) => set({ showLevel: v })} />
            <ToggleRow icon="heart-outline" title="Show Favorites I follow" value={f.showFollowing} onChange={(v) => set({ showFollowing: v })} />
            <ToggleRow icon="location-outline" title="Show my city" value={f.showCity} onChange={(v) => set({ showCity: v })} last />
          </Group>
          <View style={{ marginTop: 14 }}><Note>Tokens are for sending Gifts. They cannot be withdrawn or sold.</Note></View>
        </>
      )}
    </Page>
  );
}
