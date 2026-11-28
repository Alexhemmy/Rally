/** Centered dialog over a dimmed screen. Used by the delete, session-ended and slow-down screens (244 to 246). */
import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeProvider';

export function Dialog({ icon, title, body, children, onDismiss }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; children: ReactNode; onDismiss?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }} accessibilityViewIsModal>
      <Pressable style={{ ...({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as any) }} onPress={onDismiss} accessibilityLabel="Dismiss" accessibilityRole="button" />
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 18 }} pointerEvents="box-none">
        <View accessibilityRole="alert" style={{ borderRadius: 26, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, padding: 20, alignItems: 'center' }}>
          <View style={{ width: 62, height: 62, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={icon} size={30} color={colors.onPrimary} /></View>
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 21, fontWeight: '900', marginTop: 14, textAlign: 'center' }}>{title}</Text>
          <Text style={{ color: colors.mute, fontSize: 14.5, lineHeight: 21, textAlign: 'center', marginTop: 6, marginBottom: 16 }}>{body}</Text>
          <View style={{ alignSelf: 'stretch', gap: 8 }}>{children}</View>
        </View>
      </SafeAreaView>
    </View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return <Pressable onPress={onPress} accessibilityRole="button" style={{ height: 52, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{label}</Text></Pressable>;
}
