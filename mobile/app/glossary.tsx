/** Glossary: words that are never translated (screen 175). Stored on the device. TODO(api): sync per account. */
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Cap, Group, Row, Note } from '@/components/studio/Kit';
import { TextField, GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { storage } from '@/lib/storage';

const KEY = 'rally_glossary';
export default function Glossary() {
  const { colors } = useTheme();
  const [terms, setTerms] = useState<string[]>([]); const [t, setT] = useState('');
  useEffect(() => { storage.getString(KEY).then((v) => { if (v) try { setTerms(JSON.parse(v)); } catch {} }); }, []);
  const save = (n: string[]) => { setTerms(n); storage.setString(KEY, JSON.stringify(n)); };
  const add = () => { const v = t.trim(); if (!v || terms.some((x) => x.toLowerCase() === v.toLowerCase())) return; save([...terms, v]); setT(''); };
  return (
    <Page title="Glossary">
      <View style={{ marginTop: 10, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}><View style={{ flex: 1 }}><TextField value={t} onChangeText={setT} onSubmitEditing={add} maxLength={40} placeholder="Name or word to keep as is" accessibilityLabel="Glossary term" /></View><View style={{ width: 84 }}><GradientButton label="Add" onPress={add} disabled={!t.trim()} fullWidth /></View></View>
      <Cap>Never translated</Cap>
      {terms.length ? <Group>{terms.map((x, i) => <Row key={x} title={x} last={i === terms.length - 1} right={<Pressable onPress={() => save(terms.filter((y) => y !== x))} accessibilityRole="button" accessibilityLabel={`Remove ${x}`} hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="close" size={20} color={colors.mute} /></Pressable>} />)}</Group> : <Text style={{ color: colors.mute, fontSize: 14 }}>No terms yet. Add stage names, song titles or slang.</Text>}
      <View style={{ marginTop: 14 }}><Note icon="information-circle-outline" tone="mute">Words here stay the same in every language.</Note></View>
    </Page>
  );
}
