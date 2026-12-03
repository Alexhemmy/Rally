/** The + button chooser. Posts and Moments are different things, so the person picks one first. */
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BottomSheet } from '@/components/BottomSheet';
import { useTheme } from '@/components/ThemeProvider';

const OPTIONS: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; href: string }[] = [
  { icon: 'create-outline', title: 'Post', body: 'Text, photo, link or poll. Shows in the Feed.', href: '/new-post' },
  { icon: 'play-circle-outline', title: 'Moment', body: 'A short video. Shows in Moments.', href: '/record' },
  { icon: 'radio-outline', title: 'Go live', body: 'Stream to your fans.', href: '/live/setup' },
];

export function CreateSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginBottom: 12 }}>Create</Text>
      {OPTIONS.map((o) => (
        <Pressable key={o.title} onPress={() => { onClose(); router.push(o.href as any); }} accessibilityRole="button" accessibilityLabel={`${o.title}. ${o.body}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10 }}>
          <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={o.icon} size={24} color={colors.gold} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 16.5, fontWeight: '800' }}>{o.title}</Text>
            <Text style={{ color: colors.mute, fontSize: 13.5 }}>{o.body}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.dim} />
        </Pressable>
      ))}
    </BottomSheet>
  );
}
