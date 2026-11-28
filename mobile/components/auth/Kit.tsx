/** Shared pieces for the sign-up, log-in and verify screens (mockups 09-11, 69).
 *  Title 28/800, muted labels, 56 px inputs (radius 16), 54 px buttons (radius 18), 44 px touch targets.
 */
import { ReactNode, useState } from 'react';
import { Pressable, Text, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeProvider';
import { GradientButton } from '@/components/ui';
import { radii, sizes } from '@/constants/theme';

export function AuthTitle({ title, body }: { title: string; body?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginTop: 28, marginBottom: 22 }}>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.7 }}>{title}</Text>
      {!!body && <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 21, fontWeight: '500', marginTop: 10 }}>{body}</Text>}
    </View>
  );
}

/** Phone / Email switch: panel2 track, ink selected segment with a hairline border. */
export function AuthSegmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', height: 40, padding: 3, borderRadius: radii.md - 2, backgroundColor: colors.panel2, marginBottom: 18 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="tab" accessibilityLabel={o.label} accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
            style={{ flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.ink : 'transparent', borderWidth: on ? 1 : 0, borderColor: colors.line }}>
            <Text style={{ color: on ? colors.text : colors.mute, fontWeight: '700', fontSize: 14 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string; left?: ReactNode; right?: ReactNode };
/** 56 px / radius 16 input with a muted bold label above. Gold border on focus, coral on error. */
export function AuthField({ label, error, hint, left, right, style, onFocus, onBlur, ...rest }: FieldProps) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: colors.mute, fontSize: 13, fontWeight: '700', marginBottom: 8 }}>{label}</Text>
      <View style={{ height: sizes.input, borderRadius: radii.md, borderWidth: 1.5, borderColor: error ? colors.coral : focus ? colors.gold : colors.line, backgroundColor: colors.panel, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {left}
        <TextInput
          {...rest}
          accessibilityLabel={label}
          placeholderTextColor={colors.dim}
          onFocus={(e) => { setFocus(true); onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); onBlur?.(e); }}
          style={[{ flex: 1, color: colors.text, fontSize: 17, fontWeight: '500', paddingVertical: 0 }, style as any]}
        />
        {right}
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: colors.coral, fontSize: 12.5, fontWeight: '600', marginTop: 6 }}>{error}</Text>
        : hint ? <Text style={{ color: colors.mute, fontSize: 13, lineHeight: 17, marginTop: 8 }}>{hint}</Text> : null}
    </View>
  );
}

/** "NG  +234 |" prefix used inside AuthField. */
export function CountryPrefix() {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }} accessible accessibilityLabel="Nigeria, plus 234">
      <View style={{ paddingHorizontal: 7, paddingVertical: 4, borderRadius: 7, backgroundColor: colors.panel2 }}><Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>NG</Text></View>
      <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] }}>+234</Text>
      <View style={{ width: 1, height: 24, backgroundColor: colors.line, marginLeft: 3 }} />
    </View>
  );
}

export function OrDivider() {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
      <Text style={{ color: colors.dim, fontSize: 14, fontWeight: '500' }}>or</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
    </View>
  );
}

/** Google and Apple buttons (52 px, radius 18, panel2). */
export function SocialRow({ onPress }: { onPress: (provider: 'Google' | 'Apple') => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {(['Google', 'Apple'] as const).map((p) => (
        <Pressable key={p} accessibilityRole="button" accessibilityLabel={`Continue with ${p}`} onPress={() => onPress(p)}
          style={({ pressed }) => ({ flex: 1, height: 50, borderRadius: 18, backgroundColor: colors.panel2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: pressed ? 0.85 : 1 })}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>{p === 'Google' ? 'G' : 'A'}</Text>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{p}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Six code boxes (48x60, radius 14). The active box has a gold border and caret. */
export function OtpBoxes({ value, length = 6, error }: { value: string; length?: number; error?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }} accessible accessibilityRole="text" accessibilityLabel={`Code, ${value.length} of ${length} digits entered`}>
      {Array.from({ length }).map((_, i) => {
        const active = i === value.length && value.length < length;
        return (
          <View key={i} style={{ width: 48, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.panel, borderWidth: active || error ? 1.5 : 1, borderColor: error ? colors.coral : active ? colors.gold : colors.line }}>
            {value[i] ? <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{value[i]}</Text>
              : active ? <View style={{ width: 2, height: 26, borderRadius: 1, backgroundColor: colors.gold }} /> : null}
          </View>
        );
      })}
    </View>
  );
}

const LETTERS: Record<string, string> = { '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ' };
/** In-app numeric keypad (key 54 px, radius 14). Keeps the code boxes the only text surface. */
export function Keypad({ onDigit, onBackspace }: { onDigit: (d: string) => void; onBackspace: () => void }) {
  const { colors } = useTheme();
  const key = (content: ReactNode, label: string, onPress?: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} disabled={!onPress} onPress={onPress}
      style={({ pressed }) => ({ flex: 1, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: onPress ? (pressed ? colors.panel2 : colors.panel) : 'transparent' })}>
      {content}
    </Pressable>
  );
  const digit = (d: string) => key(
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: colors.text, fontSize: 26, lineHeight: 28, fontWeight: '600' }}>{d}</Text>
      {!!LETTERS[d] && <Text style={{ color: colors.mute, fontSize: 10, fontWeight: '700', letterSpacing: 1.6 }}>{LETTERS[d]}</Text>}
    </View>, d, () => onDigit(d));
  const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']];
  return (
    <View style={{ gap: 8 }}>
      {rows.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: 8 }}>{r.map(digit)}</View>)}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {key(null, 'spacer')}
        {digit('0')}
        {key(<Ionicons name="chevron-back" size={24} color={colors.text} />, 'Delete', onBackspace)}
      </View>
    </View>
  );
}

export { GradientButton };
