/** Help - Rally design (screen 118) */
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const TOPICS: { icon: any; title: string; href: string }[] = [
  { icon: 'card-outline', title: 'My payment failed', href: '/support' },
  { icon: 'gift-outline', title: 'How Gifts and Tokens work', href: '/how-to-use' },
  { icon: 'lock-closed-outline', title: 'Recover my account', href: '/forgot-password' },
  { icon: 'flag-outline', title: 'Report someone', href: '/support' },
  { icon: 'trophy-outline', title: 'How ranking works', href: '/faq' },
];

export default function Help() {
  const { colors } = useTheme();
  const router = useRouter();
  const [q, setQ] = useState('');
  const shown = TOPICS.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Help">
      <View style={{ height: 46, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 8 }}>
        <Ionicons name="search" size={18} color={colors.mute} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search for help" placeholderTextColor={colors.dim} accessibilityLabel="Search help" style={{ flex: 1, color: colors.text, fontSize: 16 }} />
      </View>
      <Cap>Popular</Cap>
      <Group>{shown.map((t, i) => <Row key={t.title} icon={t.icon} title={t.title} onPress={() => router.push(t.href as any)} last={i === shown.length - 1} />)}</Group>
      <View style={{ marginTop: 16 }}><Group><Row icon="chatbubble-ellipses-outline" title="Talk to support" body="Usually replies in under 2 hours" onPress={() => router.push('/support' as any)} last /></Group></View>
    </Page>
  );
}
