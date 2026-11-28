/** Statement - Rally design (screen 93) */
import { useState } from 'react';
import { Share, Text, View } from 'react-native';
import { Page, Pills, Cap, Group, Row, HeaderLink, Loading, Failed, Note } from '@/components/studio/Kit';
import { EmptyState } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';
import { useApi, ngn } from '@/lib/useApi';

type Kind = 'all' | 'gifts' | 'orders' | 'club' | 'cashouts';
const ICON: Record<string, any> = { gift: 'gift-outline', order: 'flash-outline', club: 'ribbon-outline', cashout: 'business-outline' };

export default function Statement() {
  const { colors } = useTheme();
  const [kind, setKind] = useState<Kind>('all');
  const q = useApi<{ items: any[] }>(`/api/favorites/me/statement?type=${kind}`); // TODO(api)
  const items = q.data?.items || [];

  const exportCsv = () => Share.share({ message: ['Date,Type,Description,Amount NGN', ...items.map((i) => `${i.date},${i.type},"${i.title}",${i.amountNgn}`)].join('\n') });

  return (
    <Page title="Statement" right={<HeaderLink label="Export" onPress={exportCsv} disabled={!items.length} />} onRefresh={q.reload} refreshing={q.loading}>
      <View style={{ marginVertical: 12 }}>
        <Pills value={kind} onChange={setKind} options={[{ value: 'all', label: 'All' }, { value: 'gifts', label: 'Gifts' }, { value: 'orders', label: 'Orders' }, { value: 'club', label: 'Fan Club' }, { value: 'cashouts', label: 'Cash-outs' }]} />
      </View>
      {q.loading && !q.data ? <Loading /> : q.error ? <Failed message={q.error} onRetry={q.reload} /> : !items.length ? <EmptyState icon="receipt-outline" title="Nothing here yet" body="Gifts, orders and cash-outs show up as they happen." /> : (
        <>
          <Cap>This month</Cap>
          <Group>
            {items.map((i, idx) => {
              const neg = Number(i.amountNgn) < 0;
              return <Row key={i.id || idx} icon={ICON[i.type] || 'receipt-outline'} title={i.title} body={i.subtitle} last={idx === items.length - 1}
                right={<Text style={{ color: neg ? colors.coral : colors.teal, fontSize: 15, fontWeight: '800' }}>{neg ? '−' : '+'}{ngn(Math.abs(Number(i.amountNgn)))}</Text>} />;
            })}
          </Group>
          <View style={{ marginTop: 14 }}><Note>Amounts are after the 30% platform fee. Tokens fans spend never appear here.</Note></View>
        </>
      )}
    </Page>
  );
}
