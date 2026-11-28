/** Trophies - Rally design (screen 146) */
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, Cap, Tile, Loading, Note } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const BADGES: { id: string; name: string; icon: any; tone: 'gold' | 'coral' | 'teal' | 'violet' }[] = [
  { id: 'first_vote', name: 'First vote', icon: 'trophy', tone: 'gold' }, { id: 'fierce_fan', name: 'Fierce fan', icon: 'flame', tone: 'coral' }, { id: 'fair_play', name: 'Fair play', icon: 'shield-checkmark', tone: 'teal' },
  { id: 'streak_5', name: 'Streak of 5', icon: 'star', tone: 'violet' }, { id: 'fandom_pride', name: 'Fandom pride', icon: 'people', tone: 'violet' }, { id: 'crown', name: 'Locked', icon: 'lock-closed', tone: 'gold' },
];
export default function Trophies() {
  const { colors } = useTheme();
  const q = useApi<any>('/api/rivalries/me/trophies'); // TODO(api)
  const d = q.data || {}; const have: string[] = d.badges || [];
  return (
    <Page title="Trophies">
      {q.loading && !q.data ? <Loading /> : (
        <>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}><Tile label="Face-Offs voted" value={d.voted != null ? String(d.voted) : '—'} /><Tile label="Your side won" value={d.won != null ? String(d.won) : '—'} /></View>
          <Cap>Rivalry badges</Cap>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {BADGES.map((b, i) => { const on = have.includes(b.id); const c = (colors as any)[b.tone]; const locked = !on && i === BADGES.length - 1 || !on; return (
              <View key={b.id} accessibilityLabel={`${b.name}${on ? '' : ', locked'}`} style={{ width: '30%', alignItems: 'center', padding: 12, borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, opacity: on ? 1 : 0.55 }}>
                <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: on ? c : colors.panel2, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={on ? b.icon : 'lock-closed'} size={24} color={on ? '#1A1206' : colors.dim} /></View>
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 6, textAlign: 'center' }}>{on ? b.name : b.name}</Text>
              </View>); })}
          </View>
          <View style={{ marginTop: 16 }}><Note icon="information-circle-outline" tone="mute">Badges come from voting and fair play. Spending never earns them.</Note></View>
        </>
      )}
    </Page>
  );
}
