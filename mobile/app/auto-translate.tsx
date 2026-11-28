/** Auto-translate - Rally design (screen 174). Preferences are stored on the device. TODO(api): translation service and account sync. */
import { useEffect, useState } from 'react';
import { Page, Cap, Group, ToggleRow, Row, Pills, Note } from '@/components/studio/Kit';
import { View } from 'react-native';
import { storage } from '@/lib/storage';
import { useFeedPrefs } from '@/lib/feedPrefs';

const TO = ['English', 'Français', 'Português', 'العربية'];
export default function AutoTranslate() {
  const { prefs, set } = useFeedPrefs();
  const [to, setTo] = useState('English'); const [orig, setOrig] = useState(true); const [dm, setDm] = useState(false);
  useEffect(() => { storage.getString('rally_translate_to').then((v) => v && setTo(v)); storage.getString('rally_translate_extra').then((v) => { if (v) try { const j = JSON.parse(v); setOrig(!!j.orig); setDm(!!j.dm); } catch {} }); }, []);
  const save = (o: boolean, d: boolean) => { setOrig(o); setDm(d); storage.setString('rally_translate_extra', JSON.stringify({ orig: o, dm: d })); };
  return (
    <Page title="Auto-translate">
      <View style={{ marginTop: 10 }}><Group>
        <ToggleRow icon="language-outline" title="Translate posts and captions" value={prefs.translate} onChange={(v) => set({ translate: v })} />
        <ToggleRow icon="eye-outline" title="Show original" body="Tap a post to see the original words" value={orig} onChange={(v) => save(v, dm)} />
        <ToggleRow icon="chatbubble-outline" title="Translate messages" value={dm} onChange={(v) => save(orig, v)} last />
      </Group></View>
      <Cap>Translate into</Cap>
      <Pills value={to} onChange={(v) => { setTo(v); storage.setString('rally_translate_to', v); }} options={TO.map((l) => ({ value: l, label: l }))} />
      <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Translations are automatic and can be wrong. Names and terms in your Glossary are never translated.</Note></View>
    </Page>
  );
}
