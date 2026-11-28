/** Credits: people you worked with, confirmed by both sides - Rally design (screen 226). ?momentId= */
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Page, Group, Row, Loading, Failed, Note } from '@/components/studio/Kit';
import { Badge, Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

const TONE: Record<string, any> = { confirmed: 'teal', waiting: 'gold', declined: 'coral' };
export default function Credits() {
  const { colors } = useTheme(); const router = useRouter(); const { momentId } = useLocalSearchParams<{ momentId?: string }>();
  const q = useApi<any>(`/api/credits${momentId ? `?momentId=${momentId}` : ''}`); // TODO(api): { items:[{id,name,role,status}] }
  const list: any[] = q.data?.items || [];
  return (
    <Page title="Credits" onRefresh={q.reload} refreshing={q.loading}>
      <Text style={{ color: colors.mute, fontSize: 14, marginVertical: 10 }}>Credit people you worked with. They must confirm too.</Text>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : <Group>{list.map((c, i) => <Row key={c.id} title={c.name} body={c.role} last={i === list.length - 1} right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Badge label={c.status} tone={TONE[c.status] || 'mute'} /><Initials name={c.name} size={38} /></View>} />)}</Group>}
      <Pressable onPress={() => router.push({ pathname: '/credits-add', params: { momentId } } as any)} accessibilityRole="button" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 14 }}><Ionicons name="add" size={20} color={colors.text} /><Text style={{ color: colors.text, fontWeight: '800', fontSize: 15.5 }}>Add credit</Text></Pressable>
      <Note>A credit only shows once both sides agree. Anyone can remove a credit about themselves.</Note>
    </Page>
  );
}
