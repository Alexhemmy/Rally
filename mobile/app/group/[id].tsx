/** Group page: members and split - Rally design (screen 228) */
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page, Footer, Cap, Loading, Failed } from '@/components/studio/Kit';
import { Initials } from '@/components/studio/Kit2';
import { useTheme } from '@/components/ThemeProvider';
import { useApi } from '@/lib/useApi';

export default function GroupPage() {
  const { colors } = useTheme(); const router = useRouter(); const { id } = useLocalSearchParams<{ id: string }>();
  const q = useApi<any>(`/api/groups/${id}`); // TODO(api): { group:{name,members:[{id,name,role,sharePct}], isOwner} }
  const g = q.data?.group || q.data || {}; const m: any[] = g.members || [];
  return (
    <Page title="Group page" onRefresh={q.reload} refreshing={q.loading} footer={g.isOwner ? <Footer label="Edit split" onPress={() => router.push({ pathname: '/group/split', params: { id } } as any)} link="Team and roles" onLink={() => router.push('/dashboard/team' as any)} /> : undefined}>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : (<>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginTop: 10 }}><Initials name={g.name || ''} size={54} /><View><Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>{g.name}</Text><Text style={{ color: colors.mute, fontSize: 13 }}>Group Favorite · {m.length} members</Text></View></View>
        <Cap>Members and split</Cap>
        {m.map((x) => <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.line }}><Initials name={x.name} size={42} /><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{x.name}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{x.role}</Text></View><Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{x.sharePct}%</Text></View>)}
      </>)}
    </Page>
  );
}
