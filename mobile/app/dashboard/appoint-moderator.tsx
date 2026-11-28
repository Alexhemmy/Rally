/** Appoint moderator - Rally design (screen 230). ?handle=&name=&meta= */
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Group, ToggleRow, Note } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { act } from '@/lib/act';

export default function AppointModerator() {
  const { colors } = useTheme(); const router = useRouter();
  const p = useLocalSearchParams<{ handle?: string; name?: string; meta?: string }>();
  const [handle, setHandle] = useState(p.handle || '');
  const [hold, setHold] = useState(true); const [mute, setMute] = useState(true); const [remove, setRemove] = useState(true); const [ban, setBan] = useState(false); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); const r = await act('/api/favorites/me/moderators', 'POST', { handle: handle.trim().replace(/^@/, ''), powers: { hold, mute24h: mute, removeReplies: remove, banFromChat: ban } }, 'Moderator'); setBusy(false); if (r !== undefined) Alert.alert('Appointed', 'They can now moderate your page.', [{ text: 'OK', onPress: () => router.back() }]); } // TODO(api)
  return (
    <Page title="Appoint moderator" footer={<Footer label="Appoint" onPress={go} loading={busy} disabled={!handle.trim()} />}>
      {p.name ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}><Initials name={p.name} size={44} /><View><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{p.name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{p.meta}</Text></View></View> : <View style={{ marginTop: 10 }}><TextField label="Supporter" value={handle} onChangeText={setHandle} autoCapitalize="none" placeholder="@handle" /></View>}
      <Cap>What they can do</Cap>
      <Group>
        <ToggleRow icon="checkmark" title="Hold comments" value={hold} onChange={setHold} />
        <ToggleRow icon="checkmark" title="Mute a fan for 24 hours" value={mute} onChange={setMute} />
        <ToggleRow icon="checkmark" title="Remove replies" value={remove} onChange={setRemove} />
        <ToggleRow icon="checkmark" title="Ban from chat" value={ban} onChange={setBan} last />
      </Group>
      <View style={{ marginTop: 14 }}><Note>Moderators never see money or private details.</Note></View>
    </Page>
  );
}
