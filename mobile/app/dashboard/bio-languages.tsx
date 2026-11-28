/** Bio in other languages - Rally design (screen 176) */
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Page, Cap, HeaderLink, Note, Loading } from '@/components/studio/Kit';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

const LANGS: [string, string][] = [['fr', 'Français'], ['pt', 'Português'], ['ar', 'العربية'], ['pcm', 'Naijá Pidgin'], ['yo', 'Yorùbá']];
export default function BioLanguages() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/favorites/me/bio-translations'); // TODO(api): { bio, translations: {fr:'...'} }
  const [vals, setVals] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.data?.translations) setVals(q.data.translations); }, [q.data]);
  async function save() { setBusy(true); try { await api('/api/favorites/me/bio-translations', { method: 'PUT', body: JSON.stringify({ translations: vals }) }); Alert.alert('Saved', 'Your bio is saved in these languages.'); } catch (e: any) { Alert.alert('Bio', e.message || 'Could not save.'); } finally { setBusy(false); } }
  return (
    <Page title="Bio in other languages" right={<HeaderLink label="Save" onPress={save} disabled={busy} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Cap>Original</Cap>
        <View style={{ padding: 14, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}><Text style={{ color: colors.text, fontSize: 15, lineHeight: 21 }}>{q.data?.bio || 'Add a bio on your page first.'}</Text></View>
        {LANGS.map(([k, l]) => (<View key={k}><Cap>{l}</Cap><TextField value={vals[k] || ''} onChangeText={(t) => setVals({ ...vals, [k]: t })} multiline maxLength={160} placeholder="Leave empty to auto-translate" accessibilityLabel={`Bio in ${l}`} style={{ height: 84, paddingTop: 12, textAlignVertical: 'top' }} /></View>))}
        <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Fans see the bio in their language. Empty fields are translated automatically.</Note></View>
      </>)}
    </Page>
  );
}
