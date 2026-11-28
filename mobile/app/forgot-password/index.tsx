/** Forgot password
 * Request a password reset link. Same layout rules as Log in.
 */
import { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { GradientButton, TopBar, TextField, Note } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useHaptics } from '@/hooks/useHaptics';
import { useSounds } from '@/hooks/useSounds';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { impact } = useHaptics();
  const { success, error: errSound } = useSounds();

  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim()) {
      setMsg({ type: 'error', text: 'Please enter your email' });
      return;
    }
    setLoading(true);
    setMsg(null);
    impact('medium');
    try {
      await api('/api/auth/password-reset/request', { method: 'POST', skipAuth: true, body: JSON.stringify({ email: email.trim() }) });
      setMsg({ type: 'success', text: 'If that email exists, reset instructions were sent.' });
      success();
      impact('success');
    } catch (e: any) {
      errSound();
      setMsg({ type: 'error', text: e.message || 'Request failed' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll enableRefresh={false} edges={['top', 'left', 'right', 'bottom']}>
      <TopBar onBack={() => router.back()} />
      <Text style={[styles.h1, { color: colors.text }]} accessibilityRole="header">Forgot password</Text>
      <Text style={[styles.sub, { color: colors.mute }]}>Enter the email linked to your account and we will send a reset link.</Text>

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        error={msg?.type === 'error' ? msg.text : undefined}
      />

      {msg?.type === 'success' && <Note icon="checkmark-circle-outline">{msg.text}</Note>}

      <GradientButton label="Send reset link" onPress={submit} loading={loading} disabled={loading || !email.trim()} fullWidth style={{ marginTop: 14 }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 },
  sub: { fontSize: 15, lineHeight: 21, fontWeight: '500', marginTop: 8, marginBottom: 20 },
});
