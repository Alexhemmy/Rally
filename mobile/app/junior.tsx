/** Junior Favorite program
 * 16–17 year-olds can become Junior Favorites with guardian consent.
 * No payouts, no giveaways, no cash prizes.
 */
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Footer, Cap, Note } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { TextField } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { api, getToken } from '@/lib/api';
import { useHaptics } from '@/hooks/useHaptics';

type Application = {
  id: string;
  status: string;
  guardianName: string;
  note: string | null;
};

export default function JuniorScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();

  const [app, setApp] = useState<Application | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!getToken()) return;
    setRefreshing(true);
    try {
      const r = await api<{ application: Application | null }>('/api/junior/me');
      setApp(r.application || null);
    } catch {
      // ignore
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function apply() {
    if (!name.trim() || !phone.trim()) {
      setMsg({ type: 'error', text: 'Please fill in both guardian name and phone' });
      return;
    }

    setMsg(null);
    setSubmitting(true);
    impact('medium');

    try {
      const r = await api<{ devConsentCode?: string }>('/api/junior/apply', {
        method: 'POST',
        body: JSON.stringify({
          guardianName: name.trim(),
          guardianPhone: phone.trim(),
        }),
      });

      let successText = 'Application submitted. Guardian consent is next.';
      if (r.devConsentCode) {
        successText = `Application submitted. Dev consent code: ${r.devConsentCode}`;
      }

      setMsg({ type: 'success', text: successText });
      impact('success');
      setName('');
      setPhone('');
      await load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  }

  async function verify() {
    if (!app || code.length < 6) return;

    setMsg(null);
    setSubmitting(true);
    impact('medium');

    try {
      await api(`/api/junior/${app.id}/verify`, {
        method: 'POST',
        body: JSON.stringify({ code }),
      });

      setMsg({ type: 'success', text: 'Guardian consent verified!' });
      impact('success');
      setCode('');
      await load();
    } catch (e: any) {
      setMsg({ type: 'error', text: e.message || 'Verification failed' });
    } finally {
      setSubmitting(false);
    }
  }

  const pending = !!app && app.status === 'pending';
  const footer = app
    ? (pending ? <Footer label="Verify guardian consent" onPress={verify} loading={submitting} disabled={submitting || code.length < 6} /> : undefined)
    : <Footer label="Submit application" onPress={apply} loading={submitting} disabled={submitting || !name.trim() || !phone.trim()} />;
  const tone = !app ? 'mute' : app.status === 'approved' ? 'teal' : app.status === 'rejected' ? 'coral' : 'gold';

  return (
    <Page title="Junior Favorite" onRefresh={load} refreshing={refreshing} footer={footer}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>
        16-17 year-olds become Junior Favorites with guardian consent. No payouts, no giveaways, no cash prizes.
      </Text>
      {msg && (
        <View style={{ marginBottom: 14 }} accessibilityLiveRegion="polite">
          <Note icon={msg.type === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline'} tone={msg.type === 'success' ? 'teal' : 'gold'}>{msg.text}</Note>
        </View>
      )}
      {app ? (
        <>
          <Cap>Your application</Cap>
          <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Status</Text>
              <Badge label={app.status} tone={tone} />
            </View>
            <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 8 }}>Guardian: {app.guardianName}</Text>
            {!!app.note && <Text style={{ color: colors.mute, fontSize: 14.5, marginTop: 4 }}>Note: {app.note}</Text>}
          </View>
          {pending && (
            <View style={{ marginTop: 14 }}>
              <TextField label="Consent code" hint="Enter the 6-digit code sent to your guardian" placeholder="123456" keyboardType="number-pad" maxLength={6} value={code} onChangeText={setCode} accessibilityLabel="Six digit guardian consent code" />
            </View>
          )}
        </>
      ) : (
        <>
          <Cap>Submit application</Cap>
          <TextField label="Guardian full name" placeholder="Full legal name" value={name} onChangeText={setName} accessibilityLabel="Guardian full name" />
          <View style={{ marginTop: 12 }}>
            <TextField label="Guardian phone" placeholder="+234 800 000 0000" keyboardType="phone-pad" value={phone} onChangeText={setPhone} accessibilityLabel="Guardian phone number" />
          </View>
        </>
      )}
    </Page>
  );
}
