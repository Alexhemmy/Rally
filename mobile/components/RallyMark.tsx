/** RallyMark - brand mark (gold-to-coral rounded square with the open arc).
 *  Arc is dark on the dark theme and white on the light theme, as in the screens.
 */
import { Text, View } from 'react-native';
import { useTheme } from '@/components/ThemeProvider';
import Svg, { Defs, LinearGradient, Stop, Rect, Path } from 'react-native-svg';

export function RallyMark({ size = 44, arc = '#1A0F06' }: { size?: number; arc?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id="rm" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFB429" />
          <Stop offset="1" stopColor="#FF5C6C" />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" rx="33" fill="url(#rm)" />
      <Path
        d="M 36 31 A 20 24 0 1 1 36 69"
        transform="rotate(-20 50 50)"
        fill="none"
        stroke={arc}
        strokeWidth={12}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Mark + wordmark lockup used on Splash, Welcome and headers. */
export function RallyLockup({ size = 44 }: { size?: number }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }} accessible accessibilityRole="header" accessibilityLabel="Rally">
      <RallyMark size={size} arc={isDark ? '#1A0F06' : '#FFFFFF'} />
      <Text style={{ color: colors.text, fontSize: size, lineHeight: Math.round(size * 1.1), fontWeight: '900', letterSpacing: -size * 0.03, includeFontPadding: false }}>
        rally
      </Text>
    </View>
  );
}
