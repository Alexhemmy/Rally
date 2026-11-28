/** Terms of use - restyled with the studio Kit. */
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const ITEMS: { title: string; body: string }[] = [
  { title: 'Support is voluntary', body: 'Gifts and support are given freely. There is no obligation to continue supporting any Favorite.' },
  { title: 'Tokens are closed-loop', body: 'Tokens can only be spent inside Rally (on Gifts and experiences). They are never withdrawable or convertible to cash.' },
  { title: 'Giveaways are free', body: 'Entry to a giveaway is always free. Money never ranks an entry or gates access.' },
  { title: 'Zero tolerance', body: 'Threats, hate speech, harassment, and exploitation of any kind are strictly prohibited and will result in removal.' },
];

export default function TermsScreen() {
  const { colors } = useTheme();
  return (
    <Page title="Terms of use">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>The essentials of using Rally.</Text>
      <View style={{ gap: 12 }}>
        {ITEMS.map((i) => (
          <View key={i.title} accessible accessibilityLabel={`${i.title}. ${i.body}`} style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 6 }}>{i.title}</Text>
            <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21 }}>{i.body}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 16 }}><Note icon="document-text-outline">Full legal terms are available on the website.</Note></View>
    </Page>
  );
}
