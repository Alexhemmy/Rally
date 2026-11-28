/** Account - Rally design (screen 151). Password and 2-step setup stay in the existing Security screen. */
import { useEffect, useState } from 'react';
import { Alert, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { Page, Cap, Group, Row, ToggleRow } from '@/components/studio/Kit';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

const mask = (p?: string) => (p ? p.replace(/(\+\d{3})(\d{3})(\d+)(\d{4})$/, '$1 $2 ••• $4') : '—');
export default function Account() {
  const router = useRouter();
  const me = useApi<any>('/api/auth/me');
  const sec = useApi<any>('/api/security/me');
  const dev = useApi<any>('/api/security/sessions'); // TODO(api)
  const u = me.data?.user || me.data || {};
  const [alerts, setAlerts] = useState(true);
  useEffect(() => { if (typeof sec.data?.security?.loginAlerts === 'boolean') setAlerts(sec.data.security.loginAlerts); }, [sec.data]);
  const two = sec.data?.security?.twoFactorEnabled;
  const goSec = () => router.push('/security' as any);
  async function exportData() { try { await api('/api/users/me/export', { method: 'POST' }); Alert.alert('Request received', 'We will email you a download link within 48 hours.'); } catch (e: any) { Alert.alert('Download', e.message || 'Try again later.'); } } // TODO(api)
  function del() { Alert.alert('Delete account?', 'This permanently removes your profile, Tokens and saved items after a 30-day grace period.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => api('/api/users/me', { method: 'DELETE' }).then(() => router.replace('/login' as any)).catch((e) => Alert.alert('Delete', e.message || 'Contact support.')) }]); } // TODO(api)
  return (
    <Page title="Account">
      <Group>
        <Row icon="phone-portrait-outline" title="Phone" value={mask(u.phone)} onPress={goSec} />
        <Row icon="mail-outline" title="Email" value={u.email} onPress={goSec} />
        <Row icon="key-outline" title="Password" value={u.passwordChangedAt ? 'Changed recently' : undefined} onPress={goSec} last />
      </Group>
      <Cap>Security</Cap>
      <Group>
        <Row icon="shield-checkmark-outline" title="Two-step verification" value={two ? 'On' : 'Off'} onPress={goSec} />
        <Row icon="phone-landscape-outline" title="Devices" value={dev.data?.sessions ? String(dev.data.sessions.length) : undefined} onPress={() => router.push('/devices' as any)} />
        <ToggleRow icon="warning-outline" title="Login alerts" value={alerts} onChange={(v) => { setAlerts(v); api('/api/security/login-alerts', { method: 'PUT', body: JSON.stringify({ enabled: v }) }).catch(() => setAlerts(!v)); }} last />
      </Group>
      <Cap>Data</Cap>
      <Group>
        <Row icon="download-outline" title="Download your data" onPress={exportData} />
        <Row icon="trash-outline" title="Delete account" onPress={del} last />
      </Group>
    </Page>
  );
}
