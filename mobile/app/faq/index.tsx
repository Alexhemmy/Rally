/** FAQ - restyled with the studio Kit. Tap a question to open the answer. */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Page } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';

const FAQS = [
  { question: 'What are Tokens?', answer: 'Tokens are a closed-loop currency used only inside Rally. You can spend them on Gifts, but they can never be withdrawn or converted to cash.' },
  { question: 'How do Gift Points work?', answer: 'When you send a Gift, Gift Points go to the Favorite after platform fees. Favorites can later cash these out once verified.' },
  { question: 'Do giveaways cost anything?', answer: 'No. Entry is free, and spending never changes your chance of winning.' },
  { question: 'How long do sessions last?', answer: 'Sessions automatically expire after 7 days of inactivity for security.' },
];

export default function FAQScreen() {
  const { colors } = useTheme();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Page title="FAQ">
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Answers to the most common questions.</Text>
      <View style={{ gap: 12 }}>
        {FAQS.map((f, i) => {
          const on = open === i;
          return (
            <Pressable key={f.question} onPress={() => setOpen(on ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: on }} accessibilityLabel={f.question}
              style={{ minHeight: 44, padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 }}>{f.question}</Text>
                <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={18} color={colors.dim} />
              </View>
              {on && <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 8 }}>{f.answer}</Text>}
            </Pressable>
          );
        })}
      </View>
    </Page>
  );
}
