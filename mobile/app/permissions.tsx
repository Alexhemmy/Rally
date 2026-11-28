/** Permissions
 * App permissions — currently notification permission (extensible).
 * Clean status display + request flow.
 */
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Stack } from 'expo-router';
import { Page, Footer } from '@/components/studio/Kit';
import { Badge } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import * as Notifications from 'expo-notifications';
import { useHaptics } from '@/hooks/useHaptics';

type PermStatus = 'unknown' | 'granted' | 'denied' | 'undetermined';

export default function PermissionsScreen() {
  const { colors } = useTheme();
  const { impact } = useHaptics();

  const [notif, setNotif] = useState<PermStatus>('unknown');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const current = await Notifications.getPermissionsAsync();
        setNotif(
          current.granted
            ? 'granted'
            : current.canAskAgain
            ? 'undetermined'
            : 'denied',
        );
      } catch {
        setNotif('unknown');
      }
    })();
  }, []);

  const request = async () => {
    setBusy(true);
    impact('medium');

    try {
      const res = await Notifications.requestPermissionsAsync();
      setNotif(
        res.granted
          ? 'granted'
          : res.canAskAgain
          ? 'undetermined'
          : 'denied',
      );

      if (res.granted) {
        impact('success');
      }
    } catch {
      setNotif('unknown');
    } finally {
      setBusy(false);
    }
  };

  const statusLabel =
    notif === 'granted'
      ? 'Granted'
      : notif === 'denied'
      ? 'Blocked'
      : notif === 'undetermined'
      ? 'Not asked yet'
      : 'Unknown';

  const tone = notif === 'granted' ? 'teal' : notif === 'denied' ? 'coral' : 'mute';
  return (
    <Page title="Permissions" footer={notif !== 'granted' ? <Footer label={busy ? 'Asking...' : 'Allow notifications'} onPress={request} loading={busy} disabled={busy || notif === 'denied'} /> : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, marginTop: 6, marginBottom: 14 }}>Control what Rally can access on your device.</Text>
      <View style={{ padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Notifications</Text>
          <Badge label={statusLabel} tone={tone} />
        </View>
        <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21 }}>
          Rally sends alerts for new Moments, gifts, campaign updates, and security events.
          {notif === 'denied' ? ' You previously declined. Please re-enable notifications in your phone settings.' : ''}
        </Text>
        {notif === 'granted' && <Text style={{ marginTop: 12, color: colors.teal, fontWeight: '700', fontSize: 13.5 }}>You are all set. You will receive important updates.</Text>}
      </View>
    </Page>
  );
}
