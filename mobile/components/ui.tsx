/** Rally premium UI kit — gradients, glass cards, pills, stats & more
 * Shared building blocks so every screen stays consistent, friendly & polished.
 */
import { ReactNode, useState } from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  Image,
  ViewStyle,
  TextStyle,
  Platform,
  TextInput,
  TextInputProps,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeProvider';
import { radii, type as typo, spacing, shadows, sizes } from '@/constants/theme';
import { useHaptics } from '@/hooks/useHaptics';

/* ------------------------------------------------------------------ */
/*  GradientButton                                                     */
/* ------------------------------------------------------------------ */
type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** primary = gold gradient; secondary/ghost = panel2 fill; outline = line border; teal = confirm; danger = coral */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'teal';
  icon?: keyof typeof Ionicons.glyphMap;
  size?: 'md' | 'sm' | 'lg';
  fullWidth?: boolean;
  style?: ViewStyle;
};

export function GradientButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  icon,
  size = 'md',
  fullWidth = false,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const { impact } = useHaptics();

  // Guide: primary 54 px / radius 18; compact 44 px / radius 12
  const compact = size === 'sm';
  const height = compact ? sizes.buttonCompact : sizes.button;
  const radius = compact ? 12 : 18;
  const horizontalPad = compact ? 16 : 20;
  const iconSize = compact ? 16 : 18;

  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';
  const isSecondary = variant === 'secondary' || variant === 'ghost';
  const isDanger = variant === 'danger';
  const isTeal = variant === 'teal';
  const off = disabled && !loading;

  const textColor = off
    ? colors.dim
    : isPrimary ? colors.onPrimary
    : isTeal ? colors.onTeal
    : isDanger ? '#FFFFFF'
    : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={() => {
        impact('light');
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        {
          height,
          borderRadius: radius,
          paddingHorizontal: horizontalPad,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        isSecondary && { backgroundColor: colors.panel2 },
        isOutline && {
          backgroundColor: pressed ? colors.panel2 : 'transparent',
          borderWidth: 1.5,
          borderColor: colors.line,
        },
        isTeal && { backgroundColor: colors.teal },
        isDanger && { backgroundColor: colors.coral },
        off && { backgroundColor: colors.panel2, borderWidth: 0 },
        pressed && !disabled && !loading && { opacity: 0.92 },
        style,
      ]}
    >
      {isPrimary && !off && (
        <LinearGradient
          colors={[...colors.gradient] as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
        />
      )}

      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.onPrimary : colors.text} />
      ) : (
        <View style={styles.row}>
          {icon && (
            <Ionicons name={icon} size={iconSize} color={textColor} style={{ marginRight: 7 }} />
          )}
          <Text
            style={[compact ? { fontSize: 14, fontWeight: '700' } : typo.button, { color: textColor }]}
            numberOfLines={1}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  GlassCard                                                          */
/* ------------------------------------------------------------------ */
type GlassCardProps = {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
  elevated?: boolean;
  onPress?: () => void;
};

export function GlassCard({
  children,
  style,
  padded = true,
  elevated = false,
  onPress,
}: GlassCardProps) {
  const { colors } = useTheme();

  const content = (
    <View
      style={[
        {
          backgroundColor: colors.panel,
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: colors.line,
          overflow: 'hidden',
        },
        elevated && shadows.md,
        padded && { padding: spacing.md },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

/* ------------------------------------------------------------------ */
/*  Avatar (gradient ring)                                             */
/* ------------------------------------------------------------------ */
type AvatarProps = {
  uri?: string | null;
  name?: string;
  size?: number;
  ring?: boolean;
};

export function Avatar({ uri, name = '?', size = 44, ring = false }: AvatarProps) {
  const { colors } = useTheme();
  const initials = (name || '?').trim().slice(0, 2).toUpperCase();
  // Two-hue gradient picked from the name so each person keeps the same colour
  const hues: [string, string][] = [
    ['#33D6B5', '#4F7CFF'], ['#FF5468', '#FFB429'], ['#8B7BFF', '#FF5468'], ['#FFB429', '#FF8A1F'], ['#4F7CFF', '#8B7BFF'],
  ];
  const pair = hues[(name.charCodeAt(0) || 0) % hues.length];

  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, overflow: 'hidden',
        borderWidth: ring ? 2 : 0, borderColor: colors.gold,
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
      ) : (
        <LinearGradient
          colors={pair}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: size * 0.38 }}>{initials}</Text>
        </LinearGradient>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Chip / Pill                                                        */
/* ------------------------------------------------------------------ */
type ChipProps = {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function Chip({ label, active = false, onPress, icon }: ChipProps) {
  const { colors } = useTheme();
  const { impact } = useHaptics();

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected: active }}
      onPress={() => {
        if (onPress) {
          impact('light');
          onPress();
        }
      }}
      disabled={!onPress}
      hitSlop={{ top: 8, bottom: 8 }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: colors.panel2,
          borderColor: active ? colors.gold : 'transparent',
        },
        pressed && onPress && { opacity: 0.85 },
      ]}
    >
      <View style={styles.row}>
        {icon && (
          <Ionicons
            name={icon}
            size={13}
            color={active ? colors.gold : colors.mute}
            style={{ marginRight: 5 }}
          />
        )}
        <Text style={{ color: active ? colors.text : colors.mute, fontWeight: '600', fontSize: 12.5 }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  StatTile                                                           */
/* ------------------------------------------------------------------ */
type StatTileProps = {
  label: string;
  value: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'primary' | 'success' | 'accent';
  style?: ViewStyle;
};

export function StatTile({
  label,
  value,
  icon,
  tone = 'primary',
  style,
}: StatTileProps) {
  const { colors } = useTheme();
  const tint =
    tone === 'success'
      ? colors.teal
      : tone === 'accent'
      ? colors.violet
      : colors.gold;

  return (
    <View
      style={[
        styles.tile,
        {
          backgroundColor: colors.panel,
          borderColor: colors.line,
        },
        style,
      ]}
    >
      <View style={[styles.tileIcon, { backgroundColor: colors.panel2 }]}>
        {icon && <Ionicons name={icon} size={15} color={tint} />}
      </View>
      <Text style={[typo.stat, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
      <Text
        style={[
          typo.micro,
          {
            color: colors.muted,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  EmptyState                                                         */
/* ------------------------------------------------------------------ */
type EmptyStateProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  body?: string;
  action?: ReactNode;
};

export function EmptyState({
  icon = 'sparkles',
  title,
  body,
  action,
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line }]}>
        <Ionicons name={icon} size={30} color={colors.gold} />
      </View>

      <Text style={[typo.h2, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>

      {body ? (
        <Text
          style={[
            typo.caption,
            {
              color: colors.muted,
              textAlign: 'center',
              marginTop: 6,
              lineHeight: 18,
            },
          ]}
        >
          {body}
        </Text>
      ) : null}

      {action && <View style={{ marginTop: spacing.md }}>{action}</View>}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  SectionHeader                                                      */
/* ------------------------------------------------------------------ */
type SectionHeaderProps = {
  title: string;
  action?: string;
  onAction?: () => void;
  style?: ViewStyle;
};

export function SectionHeader({
  title,
  action,
  onAction,
  style,
}: SectionHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.section, style]}>
      <Text style={[typo.h2, { color: colors.text }]}>{title}</Text>
      {action && onAction && (
        <Pressable onPress={onAction} hitSlop={12}>
          <Text
            style={{
              color: colors.gold,
              fontWeight: '700',
              fontSize: 13,
            }}
          >
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  );
}


/* ------------------------------------------------------------------ */
/*  TextField - 56 px, radius 16, 1.5 px line border                   */
/*  Focus: gold border. Error: coral border + message. Placeholder: dim*/
/* ------------------------------------------------------------------ */
type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  left?: ReactNode;
  right?: ReactNode;
};

export function TextField({ label, error, hint, left, right, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? (
        <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 7 }}>{label}</Text>
      ) : null}
      <View
        style={{
          height: sizes.input,
          borderRadius: radii.md,
          borderWidth: 1.5,
          borderColor: error ? colors.coral : focus ? colors.gold : colors.line,
          backgroundColor: colors.panel,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        {left}
        <TextInput
          {...rest}
          accessibilityLabel={label ?? rest.placeholder}
          placeholderTextColor={colors.dim}
          onFocus={(e) => { setFocus(true); onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); onBlur?.(e); }}
          style={[{ flex: 1, color: colors.text, fontSize: 16, fontWeight: '500', paddingVertical: 0 }, style as any]}
        />
        {right}
      </View>
      {error ? (
        <Text style={{ color: colors.coral, fontSize: 12.5, fontWeight: '600', marginTop: 6 }}>{error}</Text>
      ) : hint ? (
        <Text style={{ color: colors.mute, fontSize: 12.5, lineHeight: 17, marginTop: 6 }}>{hint}</Text>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Segmented - 40 px, radius 12, selected segment panel2              */
/* ------------------------------------------------------------------ */
export function Segmented<T extends string>({
  options, value, onChange,
}: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', height: sizes.segmented + 8, padding: 4, borderRadius: radii.md - 2,
        backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, marginBottom: 14,
      }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
              backgroundColor: on ? colors.panel2 : 'transparent',
            }}
          >
            <Text style={{ color: on ? colors.text : colors.mute, fontWeight: '700', fontSize: 13.5 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  TopBar - 44 px, centred 16 px / 700 title, back chevron, action    */
/* ------------------------------------------------------------------ */
export function TopBar({ title, right, onBack, hideBack = false }: {
  title?: string; right?: ReactNode; onBack?: () => void; hideBack?: boolean;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ height: sizes.topBar, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ width: 64, alignItems: 'flex-start' }}>
        {!hideBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            onPress={onBack ?? (() => router.back())}
            style={{ width: sizes.touch, height: sizes.touch, alignItems: 'flex-start', justifyContent: 'center' }}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
        )}
      </View>
      <Text numberOfLines={1} style={{ flex: 1, textAlign: 'center', color: colors.text, fontSize: 16, fontWeight: '700' }}>
        {title}
      </Text>
      <View style={{ width: 64, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Note - shield + 12.5 px mute text, radius 16, panel fill           */
/* ------------------------------------------------------------------ */
export function Note({ children, icon = 'shield-checkmark-outline', tone = 'teal' }: {
  children: ReactNode; icon?: keyof typeof Ionicons.glyphMap; tone?: 'teal' | 'gold' | 'mute';
}) {
  const { colors } = useTheme();
  const c = tone === 'teal' ? colors.teal : tone === 'gold' ? colors.gold : colors.mute;
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: radii.md,
      backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line,
    }}>
      <Ionicons name={icon} size={17} color={c} style={{ marginTop: 1 }} />
      <Text style={{ flex: 1, color: colors.mute, fontSize: 12.5, lineHeight: 18, fontWeight: '500' }}>{children}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  IconWell - 36 px, radius 11, panel2 fill, gold glyph               */
/* ------------------------------------------------------------------ */
export function IconWell({ name, size = sizes.iconWell, color }: {
  name: keyof typeof Ionicons.glyphMap; size?: number; color?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: radii.sm, backgroundColor: colors.panel2, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={Math.round(size * 0.55)} color={color ?? colors.gold} />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  ProgressBar - 6 px, radius 4, panel2 track, gold fill              */
/* ------------------------------------------------------------------ */
export function ProgressBar({ value, height = 6 }: { value: number; height?: number }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={{ height, borderRadius: 4, backgroundColor: colors.panel2, overflow: 'hidden' }}>
      <LinearGradient colors={[...colors.gradient] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${pct}%`, height }} />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/*  Checkbox row - 24 px box, gold when checked, 44 px hit area        */
/* ------------------------------------------------------------------ */
export function CheckRow({ checked, onToggle, title, body }: {
  checked: boolean; onToggle: () => void; title: string; body?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={{ flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line }}
    >
      <View style={{
        width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center', marginTop: 1,
        backgroundColor: checked ? colors.gold : 'transparent', borderWidth: checked ? 0 : 2, borderColor: colors.line,
      }}>
        {checked && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 15.5, fontWeight: '700' }}>{title}</Text>
        {body ? <Text style={{ color: colors.mute, fontSize: 12.5, lineHeight: 18, marginTop: 3 }}>{body}</Text> : null}
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.full,
    borderWidth: 1.5,
  },
  tile: {
    flex: 1,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
});
