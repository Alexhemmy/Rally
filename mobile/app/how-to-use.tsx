/** How to use - restyled with the studio Kit. */
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const STEPS = [
  { title: 'Register as Fan or Favorite', body: 'Create an account and choose your role.' },
  { title: 'Buy Tokens', body: 'Tokens are used to send Gifts and support Favorites.' },
  { title: 'Send Gifts', body: 'Gift on profiles and Moments to show support.' },
  { title: 'Enter giveaways', body: 'Entry is always free. Spending never changes your chance.' },
  { title: 'Share profiles', body: 'Use the system share sheet to spread the word.' },
  { title: 'Favorites: Verify & cash out', body: 'Complete KYC to withdraw earnings safely.' },
];

export default function HowToUseScreen() {
  const { colors } = useTheme();
  return (
    <Page title="How to use">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>A quick overview of the core flow on Rally.</Text>
      <View style={{ gap: 12 }}>
        {STEPS.map((s, i) => (
          <View key={s.title} accessible accessibilityLabel={`Step ${i + 1}. ${s.title}. ${s.body}`} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14, padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.gold + '26', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.gold, fontWeight: '800', fontSize: 15 }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{s.title}</Text>
              <Text style={{ color: colors.mute, fontSize: 14, lineHeight: 20, marginTop: 2 }}>{s.body}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 16 }}><Note>Money never ranks anyone or gates access.</Note></View>
    </Page>
  );
}
