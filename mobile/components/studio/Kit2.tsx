/** Shared pieces for the Phase 2 screens (mockups 179+). */
import { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeProvider';

type Tone = 'gold' | 'teal' | 'coral' | 'violet';
type Ic = keyof typeof Ionicons.glyphMap;

/** Big rounded icon with a title and a line of text (decision, success and error screens). */
export function Hero({ icon, tone = 'gold', title, body }: { icon: Ic; tone?: Tone; title: string; body?: string }) {
  const { colors } = useTheme();
  const bg = colors[tone];
  return (
    <View style={{ alignItems: 'center', paddingTop: 28, paddingHorizontal: 8 }}>
      <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={42} color={tone === 'gold' ? colors.onPrimary : '#fff'} />
      </View>
      <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 25, fontWeight: '900', letterSpacing: -0.4, textAlign: 'center', marginTop: 18 }}>{title}</Text>
      {!!body && <Text style={{ color: colors.mute, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 }}>{body}</Text>}
    </View>
  );
}

/** Rows of label and value in one card (Gift, Returned, Back in your Wallet). */
export function KV({ rows }: { rows: [string, string | undefined | null][] }) {
  const { colors } = useTheme();
  const list = rows.filter((r) => r[1] != null && r[1] !== '');
  return (
    <View style={{ borderRadius: 20, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, marginTop: 12 }}>
      {list.map(([l, v], i) => (
        <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44, borderBottomWidth: i === list.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
          <Text style={{ color: colors.mute, fontSize: 14.5 }}>{l}</Text>
          <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '800', flexShrink: 1, textAlign: 'right', marginLeft: 12 }}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

/** Single-choice list with radio dots. */
export function Radios<T extends string>({ options, value, onChange }: { options: { value: T; label: string; body?: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="radio" accessibilityState={{ selected: on }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, borderBottomWidth: i === options.length - 1 ? 0 : 1, borderBottomColor: colors.line }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? colors.gold : colors.dim, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold }} />}</View>
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{o.label}</Text>{!!o.body && <Text style={{ color: colors.mute, fontSize: 12.5 }}>{o.body}</Text>}</View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Progress({ pct, tone = 'gold' }: { pct: number; tone?: Tone }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(100, Math.max(0, pct))) }} style={{ height: 8, borderRadius: 4, backgroundColor: colors.panel2, overflow: 'hidden' }}>
      <View style={{ width: `${Math.min(100, Math.max(0, pct))}%`, height: 8, borderRadius: 4, backgroundColor: colors[tone] }} />
    </View>
  );
}

export function Badge({ label, tone = 'teal' }: { label: string; tone?: Tone | 'mute' }) {
  const { colors } = useTheme();
  const c = tone === 'mute' ? colors.mute : colors[tone];
  return <View style={{ paddingHorizontal: 8, height: 22, borderRadius: 11, backgroundColor: c + '26', justifyContent: 'center' }}><Text style={{ color: c, fontSize: 10.5, fontWeight: '900', letterSpacing: 0.5 }}>{label.toUpperCase()}</Text></View>;
}

export function Initials({ name, size = 40 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  const t = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.violet, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.34 }}>{t}</Text></View>;
}

/** Vertical timeline: status 'done' | 'now' | 'next'. */
export function Timeline({ steps }: { steps: { title: string; body?: string; state: 'done' | 'now' | 'next' }[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginTop: 16 }}>
      {steps.map((s, i) => {
        const c = s.state === 'done' ? colors.teal : s.state === 'now' ? colors.gold : colors.dim;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 12, minHeight: 54 }}>
            <View style={{ alignItems: 'center', width: 14 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c, marginTop: 4 }} />
              {i < steps.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: colors.line, marginVertical: 2 }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 12 }}>
              <Text style={{ color: s.state === 'next' ? colors.dim : colors.text, fontSize: 15, fontWeight: '800' }}>{s.title}</Text>
              {!!s.body && <Text style={{ color: s.state === 'next' ? colors.dim : colors.mute, fontSize: 12.5, marginTop: 1 }}>{s.body}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function Bullets({ title, items }: { title: string; items: string[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ borderRadius: 18, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, padding: 16, marginTop: 14 }}>
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 6 }}>{title}</Text>
      {items.map((t, i) => <Text key={i} style={{ color: colors.mute, fontSize: 14, lineHeight: 21 }}>{'•'} {t}</Text>)}
    </View>
  );
}

export function Gap({ h = 12 }: { h?: number }) { return <View style={{ height: h }} />; }
export type { ReactNode };
