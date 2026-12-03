/** Shared pieces for the Favorite Studio screens (mockups 88-103). */
import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeProvider';
import { IconWell, Note, EmptyState, GradientButton } from '@/components/ui';
import { radii } from '@/constants/theme';
import { useHaptics } from '@/hooks/useHaptics';

export const Cap = ({ children }: { children: string }) => {
  const { colors } = useTheme();
  return <Text style={{ color: colors.mute, fontSize: 11, fontWeight: '700', letterSpacing: 0.7, marginTop: 18, marginBottom: 8 }}>{children.toUpperCase()}</Text>;
};

export function Group({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={{ borderRadius: radii.lg, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' }}>{children}</View>;
}

export function Row({ icon, title, body, value, onPress, right, last }: { icon?: keyof typeof Ionicons.glyphMap; title: string; body?: string; value?: string; onPress?: () => void; right?: ReactNode; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.line, backgroundColor: pressed ? colors.panel2 : 'transparent' })}>
      {icon && <IconWell name={icon} />}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '600' }}>{title}</Text>
        {!!body && <Text style={{ color: colors.mute, fontSize: 12.5, marginTop: 1 }}>{body}</Text>}
      </View>
      {!!value && <Text style={{ color: colors.mute, fontSize: 13.5 }}>{value}</Text>}
      {right}
      {onPress && !right && <Ionicons name="chevron-forward" size={17} color={colors.dim} />}
    </Pressable>
  );
}

export function ToggleRow({ icon, title, body, value, onChange, last }: { icon?: keyof typeof Ionicons.glyphMap; title: string; body?: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  const { colors } = useTheme();
  const { impact } = useHaptics();
  return (
    <Row icon={icon} title={title} body={body} last={last}
      right={<Switch accessibilityLabel={title} value={value} onValueChange={(v) => { impact('selection'); onChange(v); }} trackColor={{ true: colors.teal, false: colors.panel2 }} thumbColor="#fff" ios_backgroundColor={colors.panel2} />} />
  );
}

/** Pill tabs (gold outline when active). */
export function Pills<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ height: 36, paddingHorizontal: 16, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: on ? colors.gold : colors.line, backgroundColor: on ? colors.gold + '1A' : colors.panel2 }}>
            <Text style={{ color: on ? colors.gold : colors.mute, fontSize: 13.5, fontWeight: '700' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Tile({ label, value, delta, tone }: { label: string; value: string; delta?: string; tone?: 'up' | 'down' }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, minWidth: '45%', padding: 14, borderRadius: radii.lg, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }}>
      <Text style={{ color: colors.mute, fontSize: 12.5, fontWeight: '600' }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', marginTop: 4, letterSpacing: -0.4 }}>{value}</Text>
      {!!delta && <Text style={{ color: tone === 'down' ? colors.coral : colors.teal, fontSize: 12.5, fontWeight: '700', marginTop: 2 }}>{delta}</Text>}
    </View>
  );
}

/** Pinned footer with primary action and optional text link. */
export function Footer({ label, onPress, loading, disabled, link, onLink, danger }: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean; link?: string; onLink?: () => void; danger?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ paddingTop: 10, paddingBottom: 8 }}>
      <GradientButton label={label} onPress={onPress} loading={loading} disabled={disabled || loading} variant={danger ? 'danger' : 'primary'} fullWidth />
      {!!link && (
        <Pressable onPress={onLink} hitSlop={8} accessibilityRole="button" style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.mute, fontSize: 15, fontWeight: '600' }}>{link}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Loading() {
  const { colors } = useTheme();
  return <ActivityIndicator color={colors.gold} style={{ marginTop: 40 }} />;
}

export function Failed({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <EmptyState icon="cloud-offline-outline" title="Could not load" body={message} action={<GradientButton label="Try again" size="sm" onPress={onRetry} />} />;
}

export { Note };

import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView } from 'react-native';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/ui';

/** Page shell: top bar, scrolling body, optional pinned footer. */
import { useEmbedded } from '@/lib/embed';
export function Page({ title, right, children, footer, onRefresh, refreshing, onBack, hideBack }: { title?: string; right?: ReactNode; children: ReactNode; footer?: ReactNode; onRefresh?: () => void; refreshing?: boolean; onBack?: () => void; hideBack?: boolean }) {
  const embedded = useEmbedded();
  if (embedded) {
    return (
      <View style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 18 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}>
          {right ? <View style={{ alignItems: 'flex-end', minHeight: 36, justifyContent: 'center' }}>{right}</View> : null}
          {children}
        </ScrollView>
        {footer}
      </View>
    );
  }
  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} enableRefresh={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TopBar title={title} right={right} onBack={onBack} hideBack={hideBack} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}>
          {children}
        </ScrollView>
        {footer}
      </KeyboardAvoidingView>
    </Screen>
  );
}

export function HeaderLink({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return <Pressable onPress={onPress} disabled={disabled} hitSlop={10} accessibilityRole="button"><Text style={{ color: disabled ? colors.dim : colors.gold, fontSize: 15, fontWeight: '700' }}>{label}</Text></Pressable>;
}
