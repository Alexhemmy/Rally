/** First-run coach tip - Rally design (screen 251). Shows once per id; "Next" moves through steps. */
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import { storage } from '@/lib/storage';

export function CoachTip({ id, steps, bottom = 96 }: { id: string; steps: string[]; bottom?: number }) {
  const { colors } = useTheme();
  const [i, setI] = useState(0); const [show, setShow] = useState(false);
  useEffect(() => { storage.getString('rally_tip_' + id).then((v) => setShow(!v)); }, [id]);
  if (!show) return null;
  const last = i === steps.length - 1;
  const next = () => { if (last) { storage.setString('rally_tip_' + id, '1'); setShow(false); } else setI(i + 1); };
  return (
    <View accessibilityRole="alert" style={{ position: 'absolute', left: 14, right: 14, bottom, padding: 14, borderRadius: 18, backgroundColor: colors.gold }}>
      <Text style={{ color: colors.onPrimary, fontSize: 15, fontWeight: '800', lineHeight: 20 }}>{steps[i]}</Text>
      <Pressable onPress={next} accessibilityRole="button" style={{ minHeight: 36, justifyContent: 'center', marginTop: 4 }}><Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '600' }}>{i + 1} of {steps.length} · {last ? 'Done' : 'Next'}</Text></Pressable>
    </View>
  );
}
