/** About Rally - restyled with the studio Kit. */
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const ITEMS: { title: string; body: string }[] = [
  { title: 'Vision', body: 'Make supporting someone you love as easy as following them.' },
  { title: 'Mission', body: 'Turn passive fandom into active support, so creators and Favorites can thrive with the people who believe in them.' },
];

export default function AboutScreen() {
  const { colors } = useTheme();
  return (
    <Page title="About Rally">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Supporting the people you love, made simple.</Text>
      <View style={{ gap: 12 }}>
        {ITEMS.map((i) => (
          <View key={i.title} accessible accessibilityLabel={`${i.title}. ${i.body}`} style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 6 }}>{i.title}</Text>
            <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21 }}>{i.body}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 16 }}><Note icon="heart-outline">Built with care for fans and Favorites.</Note></View>
    </Page>
  );
}
