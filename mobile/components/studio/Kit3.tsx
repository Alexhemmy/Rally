/** Small shared pieces for the commerce and account screens (mockups 20-26, 50-55). */
import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeProvider';
import { radii } from '@/constants/theme';

export type Msg = { type: 'success' | 'error'; text: string } | null;

/** Inline success or error banner. */
export function MsgBar({ msg }: { msg: Msg }) {
  const { colors } = useTheme();
  if (!msg) return null;
  const c = msg.type === 'success' ? colors.teal : colors.coral;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: radii.md, backgroundColor: c + '1F', borderWidth: 1, borderColor: c + '55', marginTop: 10 }}>
      <Ionicons name={msg.type === 'success' ? 'checkmark-circle' : 'alert-circle'} size={18} color={c} />
      <Text style={{ flex: 1, color: c, fontWeight: '700', fontSize: 13.5 }}>{msg.text}</Text>
    </View>
  );
}

/** Card surface: radius 20, panel fill, hairline border. */
export function Card({ children, tone, style }: { children: ReactNode; tone?: 'gold' | 'teal' | 'coral'; style?: any }) {
  const { colors } = useTheme();
  const c = tone ? colors[tone] : null;
  return (
    <View style={[{ borderRadius: 20, padding: 16, backgroundColor: c ? c + '14' : colors.panel, borderWidth: 1, borderColor: c ? c + '66' : colors.line }, style]}>
      {children}
    </View>
  );
}

/** Pill button, 44px touch target. */
export function Pill({ label, onPress, tone = 'neutral', active, disabled, busy, icon, flex }: { label: string; onPress: () => void; tone?: 'neutral' | 'gold' | 'coral'; active?: boolean; disabled?: boolean; busy?: boolean; icon?: keyof typeof Ionicons.glyphMap; flex?: boolean }) {
  const { colors } = useTheme();
  const off = disabled || busy;
  const fg = off ? colors.dim : tone === 'gold' ? colors.onPrimary : tone === 'coral' ? colors.coral : active ? colors.gold : colors.text;
  const bg = tone === 'gold' ? colors.gold : tone === 'coral' ? colors.coral + '26' : active ? colors.gold + '1A' : colors.panel2;
  return (
    <Pressable onPress={onPress} disabled={off} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off, busy: !!busy, selected: active }}
      style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: 18, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, flex: flex ? 1 : undefined, backgroundColor: bg, borderWidth: active ? 1.5 : 0, borderColor: colors.gold, opacity: pressed ? 0.85 : 1 })}>
      {icon && <Ionicons name={icon} size={16} color={fg} />}
      <Text numberOfLines={1} style={{ color: fg, fontSize: 14, fontWeight: '800' }}>{busy ? '…' : label}</Text>
    </Pressable>
  );
}

/** Two or three option segmented switch with a larger touch target than ui.Segmented. */
export function Switch2<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={o.label}
            style={{ flex: 1, minHeight: 44, paddingHorizontal: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.ink : 'transparent' }}>
            <Text style={{ color: on ? colors.text : colors.mute, fontWeight: '700', fontSize: 14 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Circular progress with "5 / 7" in the middle. */
export function Ring({ done, total, size = 92 }: { done: number; total: number; size?: number }) {
  const { colors } = useTheme();
  const sw = 10; const r = (size - sw) / 2; const c = 2 * Math.PI * r;
  const frac = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${done} of ${total} signals`} accessibilityValue={{ min: 0, max: total, now: done }} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.panel2} strokeWidth={sw} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.teal} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={`${c * frac} ${c}`} />
      </Svg>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>{done}<Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}> / {total}</Text></Text>
    </View>
  );
}

/** Small meta tag ("Instant download", "Escrow"). */
export function Tag({ label }: { label: string }) {
  const { colors } = useTheme();
  return <View style={{ paddingHorizontal: 10, height: 26, borderRadius: 9, backgroundColor: colors.panel2, justifyContent: 'center' }}><Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '700' }}>{label}</Text></View>;
}

/** Gradient-free tinted square used as an item thumbnail. */
export function Thumb({ icon, i = 0, size = 76 }: { icon: keyof typeof Ionicons.glyphMap; i?: number; size?: number }) {
  const { colors } = useTheme();
  const tints = [colors.violet, colors.coral, colors.teal, colors.gold];
  return (
    <View style={{ width: size, height: size, borderRadius: 18, backgroundColor: tints[i % tints.length], alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={Math.round(size * 0.4)} color={tints[i % tints.length] === colors.gold ? colors.onPrimary : '#fff'} />
    </View>
  );
}

export const when = (iso?: string | null) => { if (!iso) return ''; const d = new Date(iso); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }); };
