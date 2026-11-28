/** Notice: a Moment was removed - Rally design (screen 103) */
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HeroTile } from '@/components/onboarding/Kit';
import { Page, Group, Row, Footer, Note, Loading } from '@/components/studio/Kit';
import { useTheme } from '@/components/ThemeProvider';
import { api } from '@/lib/api';
import { useApi } from '@/lib/useApi';

export default function Notice() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/notices/${id}`); // TODO(api)
  const n = q.data?.notice || q.data || {};

  async function appeal() {
    try { await api(`/api/notices/${id}/appeal`, { method: 'POST' }); Alert.alert('Appeal sent', 'A person will review it. We will notify you of the result.'); router.back(); }
    catch (e: any) { Alert.alert('Appeal', e.message || 'Could not send your appeal.'); }
  }
  async function del() {
    try { await api(`/api/notices/${id}/delete-content`, { method: 'POST' }); router.back(); } catch (e: any) { Alert.alert('Delete', e.message || 'Could not delete.'); }
  }

  return (
    <Page title="Notice" footer={<Footer label="Appeal this decision" onPress={appeal} link="Delete the Moment" onLink={del} />}>
      {q.loading && !q.data ? <Loading /> : (
        <>
          <View style={{ alignSelf: 'center', marginTop: 24, marginBottom: 18, width: 86, height: 86, borderRadius: 28, backgroundColor: colors.coral + '26', borderWidth: 1.5, borderColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.coral, fontSize: 38 }}>!</Text>
          </View>
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' }}>{n.title || 'A Moment was removed'}</Text>
          <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>{n.summary || ''}</Text>
          <View style={{ marginTop: 22 }}>
            <Group>
              <Row title="Rule" body={n.rule} />
              <Row title="Your account" body={n.strikes} />
              <Row title="Appeal by" body={n.appealBy} last />
            </Group>
          </View>
          <View style={{ marginTop: 14 }}><Note>This does not affect your rank or earnings. A person reviews every appeal.</Note></View>
        </>
      )}
    </Page>
  );
}
