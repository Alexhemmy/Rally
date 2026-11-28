/** Live ended (viewer) - Rally design (screen 131) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Avatar } from '@/components/ui';
import { Footer, Group, Row, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function LiveOver() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/live/${id}/my-summary`); // TODO(api)
  const d = q.data?.summary || q.data || {};
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <View style={{ flex: 1 }}>
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Avatar name={d.hostName || '?'} size={96} />
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '800', marginTop: 16 }}>{(d.hostName || 'The host')}'s live has ended</Text>
          <Text style={{ color: colors.mute, fontSize: 15, textAlign: 'center', marginTop: 6 }}>{d.watchedMinutes != null ? `You watched ${d.watchedMinutes} minutes with ${Number(d.viewers || 0).toLocaleString()} others.` : ''}</Text>
        </View>
        <View style={{ marginTop: 26 }}><Group><Row title="Gifts you sent" value={String(d.giftsSent ?? 0)} /><Row title="You joined as" value={d.level || 'Fan'} last /></Group></View>
        {!!d.replayDays && <View style={{ marginTop: 14 }}><Note icon="videocam-outline" tone="mute">A replay is available for {d.replayDays} days if {(d.hostName || 'the host').split(' ')[0]} saves it.</Note></View>}
      </View>
      <Footer label={d.following ? 'Following' : `Follow ${(d.hostName || '').split(' ')[0] || 'host'}`} disabled={!!d.following} onPress={() => { api(`/api/favorites/${d.hostHandle}/follow`, { method: 'POST' }).catch(() => {}); router.replace('/live' as any); }} link="Back to Live" onLink={() => router.replace('/live' as any)} />
    </Screen>
  );
}
