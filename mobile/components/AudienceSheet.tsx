/** Who can see and reply - Rally design (screen 172) */
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet } from '@/components/BottomSheet';
import { GradientButton } from '@/components/ui';
import { useTheme } from '@/components/ThemeProvider';

const WATCH = [['Everyone', 'Anyone on Rally can watch'], ['Followers', 'Only people who follow you'], ['Fan Club', 'Only Fan Club members']];
const REPLY = [['Everyone', 'Anyone who can watch'], ['Followers', 'Only people who follow you'], ['Nobody', 'Turn replies off']];

export function AudienceSheet({ visible, onClose, watch, reply, onSave }: { visible: boolean; onClose: () => void; watch: string; reply: string; onSave: (w: string, r: string) => void }) {
  const { colors } = useTheme();
  const [w, setW] = useState(watch); const [r, setR] = useState(reply);
  useEffect(() => { if (visible) { setW(watch); setR(reply); } }, [visible]);
  const List = ({ title, opts, val, set }: any) => (
    <View style={{ marginBottom: 6 }}>
      <Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 10, marginBottom: 4 }}>{title}</Text>
      <View accessibilityRole="radiogroup">{opts.map(([k, b]: string[]) => { const on = val === k; return (
        <Pressable key={k} onPress={() => set(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View>
          <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{k}</Text><Text style={{ color: colors.mute, fontSize: 12.5 }}>{b}</Text></View>
        </Pressable>); })}</View>
    </View>);
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 8 }}>
        <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>Who can see and reply</Text>
        <List title="Who can watch" opts={WATCH} val={w} set={setW} />
        <List title="Who can reply" opts={REPLY} val={r} set={setR} />
        <View style={{ marginTop: 12 }}><GradientButton label="Done" onPress={() => { onSave(w, r); onClose(); }} fullWidth /></View>
      </View>
    </BottomSheet>
  );
}
