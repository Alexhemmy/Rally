/** Shared pieces for the onboarding flow (mockups 56-62). */
import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/components/ThemeProvider';
import { radii } from '@/constants/theme';

/** Back chevron, six progress segments, "n of 6". */
export function StepHeader({ step, total = 6, onBack }: { step: number; total?: number; onBack?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ height: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Pressable onPress={onBack} disabled={!onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" style={{ width: 32, height: 44, justifyContent: 'center', opacity: onBack ? 1 : 0 }}>
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </Pressable>
      <View style={{ flex: 1, flexDirection: 'row', gap: 5 }} accessibilityLabel={`Step ${step} of ${total}`}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < step ? colors.gold : colors.line }} />
        ))}
      </View>
      <Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '600' }}>{step} of {total}</Text>
    </View>
  );
}

/** Large rounded tile with a glyph. tone gold (default) or teal. */
export function HeroTile({ icon, tone = 'gold' }: { icon: keyof typeof Ionicons.glyphMap; tone?: 'gold' | 'teal' }) {
  const { colors } = useTheme();
  const g = tone === 'gold' ? [...colors.gradient] : ['#33D6B5', '#12A08A'];
  const glow = tone === 'gold' ? colors.gold : colors.teal;
  return (
    <View style={{ alignSelf: 'center', marginTop: 28, marginBottom: 22, shadowColor: glow, shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}>
      <LinearGradient colors={g as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 86, height: 86, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={38} color={tone === 'gold' ? colors.onPrimary : '#06241E'} />
      </LinearGradient>
    </View>
  );
}

/** Radio card: gold border and tinted fill when selected. */
export function ChoiceCard({ title, body, selected, onPress }: { title: string; body?: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68, paddingHorizontal: 16, paddingVertical: 12, borderRadius: radii.lg, borderWidth: selected ? 1.5 : 1, borderColor: selected ? colors.gold : colors.line, backgroundColor: selected ? colors.gold + '14' : colors.panel }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selected ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>
        {selected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{title}</Text>
        {!!body && <Text style={{ color: colors.mute, fontSize: 13, marginTop: 2 }}>{body}</Text>}
      </View>
    </Pressable>
  );
}

/** Checklist row used by Safe mode, All set and Page ready. */
export function InfoRow({ icon, title, trailing, done, active, onPress }: { icon?: keyof typeof Ionicons.glyphMap; title: string; trailing?: string; done?: boolean; active?: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  const lead = icon ? (
    <Ionicons name={icon} size={24} color={colors.text} />
  ) : done === undefined ? null : done ? (
    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name="checkmark" size={15} color={colors.onTeal} />
    </View>
  ) : (
    <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.dim }} />
  );
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : 'text'}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.lg, borderWidth: active ? 1.5 : 1, borderColor: active ? colors.gold : colors.line, backgroundColor: active ? colors.gold + '14' : colors.panel }}>
      {lead}
      <Text style={{ flex: 1, color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{title}</Text>
      {!!trailing && <Text style={{ color: active ? colors.gold : colors.mute, fontSize: 13.5, fontWeight: '600' }}>{trailing}</Text>}
    </Pressable>
  );
}
