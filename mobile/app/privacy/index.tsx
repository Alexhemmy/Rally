/** Privacy policy - restyled with the studio Kit. */
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Page } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const ITEMS: { title: string; body: string }[] = [
  { title: 'Data we process', body: 'Account details and payment information are processed according to our full privacy policy.' },
  { title: 'Your rights', body: 'You can request access to your data, export it, or ask for permanent deletion at any time.' },
  { title: 'Session security', body: 'Sessions automatically expire after 7 days of inactivity for your protection.' },
];

export default function PrivacyScreen() {
  const { colors } = useTheme();
  return (
    <Page title="Privacy policy">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>How we handle your information.</Text>
      <View style={{ gap: 12 }}>
        {ITEMS.map((i) => (
          <View key={i.title} accessible accessibilityLabel={`${i.title}. ${i.body}`} style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 6 }}>{i.title}</Text>
            <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21 }}>{i.body}</Text>
          </View>
        ))}
      </View>
    </Page>
  );
}
