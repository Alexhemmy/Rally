/** Rally Moment (made by Rally from real activity) - Rally design (screen 234) */
import { Share, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Page, Footer, Note, Loading } from '@/components/studio/Kit';
import { Hero } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function RallyMoment() {
  const { colors } = useTheme(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/rally-moments/${id}`); // TODO(api): { moment:{title,body,shareUrl} }
  const m = q.data?.moment || q.data || {};
  return (
    <Page title="Moments" footer={<Footer label="Share" onPress={() => Share.share({ message: [m.title, m.shareUrl].filter(Boolean).join(' ') })} disabled={!m.title} />}>
      {q.loading && !q.data ? <Loading /> : (<>
        <Hero icon="trophy-outline" tone="gold" title={m.title || ''} body={m.body} />
        <View style={{ alignSelf: 'center', marginTop: 12, paddingHorizontal: 10, height: 24, borderRadius: 12, backgroundColor: colors.gold + '26', justifyContent: 'center' }}><Text style={{ color: colors.gold, fontSize: 10.5, fontWeight: '900', letterSpacing: 0.6 }}>RALLY MOMENT</Text></View>
        <View style={{ marginTop: 18 }}><Note icon="sparkles-outline" tone="teal">Made by Rally from real activity. Supporters can hide their name.</Note></View>
      </>)}
    </Page>
  );
}
