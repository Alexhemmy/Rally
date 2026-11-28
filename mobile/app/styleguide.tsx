/** Style guide (mockups 255 to 258): colour, type, buttons, inputs, chips, cards, controls. Open it to compare the app with the design. Not linked from the UI; use `router.push('/styleguide')`. */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Page, Cap, Note, Group, ToggleRow } from '@/components/studio/Kit';
import { Badge, Progress } from '@/components/studio/Kit2';
import { Avatar, Chip, GradientButton, Segmented, TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

export default function StyleGuide() {
  const { colors, isDark } = useTheme();
  const [seg, setSeg] = useState('one'); const [on, setOn] = useState(true); const [t, setT] = useState('Filled value');
  const sw = ['ink', 'panel', 'panel2', 'line', 'gold', 'gold2', 'teal', 'coral', 'violet'] as const;
  return (
    <Page title={`Style guide · ${isDark ? 'dark' : 'light'}`}>
      <Cap>Colour</Cap>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{sw.map((k) => <View key={k} style={{ width: '23%', height: 54, borderRadius: 12, backgroundColor: (colors as any)[k], borderWidth: 1, borderColor: colors.line, justifyContent: 'flex-end', padding: 6 }}><Text style={{ color: ['gold', 'gold2', 'teal', 'coral', 'violet'].includes(k) ? colors.onPrimary : colors.text, fontSize: 11, fontWeight: '800' }}>{k}</Text></View>)}</View>
      <Cap>Type scale</Cap>
      <Text style={{ color: colors.text, fontSize: 30, fontWeight: '900' }}>Display 30</Text>
      <Text style={{ color: colors.text, fontSize: 25, fontWeight: '800' }}>Heading 25</Text>
      <Text style={{ color: colors.text, fontSize: 19, fontWeight: '700' }}>Title 19</Text>
      <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '600' }}>Body 15.5 semibold</Text>
      <Text style={{ color: colors.mute, fontSize: 14 }}>Secondary 14 muted</Text>
      <Text style={{ color: colors.mute, fontSize: 12.5 }}>Caption 12.5</Text>
      <Cap>Buttons</Cap>
      <View style={{ gap: 10 }}>
        <GradientButton label="Primary" onPress={() => {}} fullWidth /><GradientButton label="Secondary" variant="secondary" onPress={() => {}} fullWidth /><GradientButton label="Outline" variant="outline" onPress={() => {}} fullWidth /><GradientButton label="Teal" variant="teal" onPress={() => {}} fullWidth /><GradientButton label="Destructive" variant="danger" onPress={() => {}} fullWidth /><GradientButton label="Disabled" disabled onPress={() => {}} fullWidth />
      </View>
      <Cap>Inputs</Cap>
      <TextField label="Text input" value={t} onChangeText={setT} /><TextField label="Placeholder" value="" onChangeText={() => {}} placeholder="Search" /><TextField label="Error" value="Wrong code" onChangeText={() => {}} error="That code did not match." />
      <Cap>Pills</Cap>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Chip label="Selected" active /><Chip label="Default" /><Chip label="Count 12" /></View>
      <Cap>Tags and levels</Cap>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}><Badge label="Verified" tone="teal" /><Badge label="Limited" tone="gold" /><Badge label="Rumour" tone="coral" /><Badge label="Neutral" tone="mute" /><Badge label="Bronze" tone="gold" /><Badge label="Diamond" tone="violet" /></View>
      <Cap>Avatars</Cap>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Avatar name="Mia Adebayo" size={30} /><Avatar name="Mia Adebayo" size={40} /><Avatar name="Mia Adebayo" size={58} /><Avatar name="Mia Adebayo" size={72} ring /></View>
      <Cap>Card, switches, progress, segmented</Cap>
      <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}><Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>Card</Text><Text style={{ color: colors.mute, fontSize: 13.5 }}>Panel with a 1px line and 20px radius.</Text></View>
      <View style={{ marginTop: 12 }}><Group><ToggleRow title="Switch" value={on} onChange={setOn} last /></Group></View>
      <View style={{ marginVertical: 14 }}><Progress pct={62} /></View>
      <Segmented value={seg} onChange={setSeg} options={[{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }, { value: 'three', label: 'Three' }]} />
      <Note>Notes explain rules in one short line.</Note>
    </Page>
  );
}
