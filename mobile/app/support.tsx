/** Support
 * Simple feedback / issue reporting screen.
 * Clean, friendly, and ready for real submission later.
 */
import { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Footer } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useHaptics } from '@/hooks/useHaptics';

export default function SupportScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();

  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;

    setSending(true);
    impact('medium');

    // TODO(api): POST /api/support { message }. Until it exists this only simulates sending.
    await new Promise((r) => setTimeout(r, 600));

    setSending(false);
    setSent(true);
    setMessage('');
    impact('success');

    // Reset success message after a few seconds
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <Page title="Support" footer={<Footer label={sent ? 'Sent' : 'Send message'} onPress={handleSend} loading={sending} disabled={sending || !message.trim() || sent} />}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Tell us what is going on. We are here to help.</Text>
      <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '600', marginBottom: 8 }}>Describe the issue</Text>
      <TextInput
        style={{ backgroundColor: colors.panel, borderColor: colors.line, borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, minHeight: 150, fontSize: 15.5, lineHeight: 22, color: colors.text }}
        multiline value={message} onChangeText={setMessage} accessibilityLabel="Describe the issue"
        placeholder="What happened? Steps to reproduce, screenshots, etc." placeholderTextColor={colors.dim} textAlignVertical="top" maxLength={1200} />
      {sent && <Text accessibilityRole="alert" style={{ marginTop: 12, textAlign: 'center', color: colors.teal, fontWeight: '700', fontSize: 14 }}>Thanks! We will get back to you soon.</Text>}
    </Page>
  );
}
