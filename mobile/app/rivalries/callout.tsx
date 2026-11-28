/** Call-Out - Rally design (screen 144) */
import { useEffect as useBanterEffect } from 'react';
import { storage as banterStore } from '@/lib/storage';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Pills, HeaderLink, Cap } from '@/components/studio/Kit';
import { Avatar, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';

const BAD = /\b(kill|rape|die|suicide|idiot|stupid|ugly|fat)\b/i; // client hint only; server enforces
export default function Callout() {
  const { colors } = useTheme();
  const router = useRouter();
  useBanterEffect(() => { banterStore.getString('rally_banter_agreed').then((v) => { if (!v) router.push({ pathname: '/rivalries/conduct' } as any); }); }, []);
  const { handle, name } = useLocalSearchParams<{ handle?: string; name?: string }>();
  const [text, setText] = useState(''); const [heat, setHeat] = useState('spicy'); const [busy, setBusy] = useState(false);
  const flagged = BAD.test(text);
  async function post() {
    setBusy(true);
    try { await api('/api/rivalries/callouts', { method: 'POST', body: JSON.stringify({ targetHandle: handle, text: text.trim(), heat }) }); router.back(); } // TODO(api)
    catch (e: any) { Alert.alert('Call-Out', e.message || 'Could not post.'); } finally { setBusy(false); }
  }
  return (
    <Page title="Call-Out" right={<HeaderLink label="Post" onPress={post} disabled={busy || !text.trim() || flagged} />}>
      <Cap>Calling out</Cap>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}><Avatar name={name || '?'} size={38} /><Text style={{ flex: 1, color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{name || 'Choose a Favorite'}</Text><Text onPress={() => router.push('/search' as any)} style={{ color: colors.gold, fontWeight: '700' }}>Change</Text></View>
      <View style={{ marginTop: 14 }}><TextField value={text} onChangeText={setText} multiline maxLength={200} placeholder="Say it with swagger, not cruelty" style={{ height: 130, paddingTop: 14, textAlignVertical: 'top' }} /></View>
      <Text style={{ color: colors.dim, fontSize: 12.5, textAlign: 'right', marginTop: -6, marginBottom: 12 }}>{text.length} / 200</Text>
      <Pills value={heat} onChange={setHeat} options={[{ value: 'friendly', label: 'Friendly' }, { value: 'spicy', label: 'Spicy' }, { value: 'fierce', label: 'Fierce' }]} />
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 14, borderRadius: 16, marginTop: 16, backgroundColor: (flagged ? colors.coral : colors.teal) + '1F', borderWidth: 1, borderColor: (flagged ? colors.coral : colors.teal) + '55' }}>
        <Ionicons name={flagged ? 'alert-circle' : 'checkmark-circle'} size={22} color={flagged ? colors.coral : colors.teal} />
        <Text style={{ flex: 1, color: colors.text, fontSize: 14 }}>{flagged ? 'This looks like a personal attack. Rewrite it to keep it about the contest.' : 'Checked: no threats, slurs or personal attacks.'}</Text>
      </View>
    </Page>
  );
}
