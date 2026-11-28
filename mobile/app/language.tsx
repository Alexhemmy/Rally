/** Languages - Rally design (screen 173; Arabic right-to-left is 177 and 178).
 * Strings are not translated yet: TODO(i18n) wire i18next + expo-localization. Direction switches now via lib/rtl.
 */
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row, Note } from '@/components/studio/Kit';
import { ChoiceCard } from '@/components/onboarding/Kit';
import { storage } from '@/lib/storage';
import { useFeedPrefs } from '@/lib/feedPrefs';
import { applyDirection, reloadApp } from '@/lib/rtl';

const LANGS = ['English', 'Français', 'Português', 'العربية', 'Naijá Pidgin', 'Yorùbá'];

export default function LanguageRegion() {
  const router = useRouter();
  const [lang, setLang] = useState('English');
  const { prefs } = useFeedPrefs();
  useEffect(() => { storage.getString('rally_lang').then((v) => v && setLang(v)); }, []);
  async function pick(l: string) {
    if (l === lang) return;
    setLang(l); await storage.setString('rally_lang', l);
    if (applyDirection(l)) Alert.alert(l === 'العربية' ? 'Switching to right-to-left' : 'Switching to left-to-right', 'Rally needs to restart to change the layout direction.', [{ text: 'Restart now', onPress: reloadApp }, { text: 'Later', style: 'cancel' }]);
  }
  return (
    <Page title="Languages">
      <Cap>App language</Cap>
      <View style={{ gap: 8 }} accessibilityRole="radiogroup">{LANGS.map((l) => <ChoiceCard key={l} title={l} selected={lang === l} onPress={() => pick(l)} />)}</View>
      <View style={{ marginTop: 16 }}>
        <Group>
          <Row icon="language-outline" title="Auto-translate" value={prefs.translate ? 'On' : 'Off'} onPress={() => router.push('/auto-translate' as any)} />
          <Row icon="book-outline" title="Glossary" onPress={() => router.push('/glossary' as any)} />
          <Row icon="location-outline" title="Region" value="Nigeria" />
          <Row icon="cash-outline" title="Currency" value="Naira (₦)" last />
        </Group>
      </View>
      <View style={{ marginTop: 12 }}><Note icon="information-circle-outline" tone="mute">Arabic switches the whole app to right-to-left.</Note></View>
    </Page>
  );
}
