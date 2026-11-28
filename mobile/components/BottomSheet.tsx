/** BottomSheet - radius 26 top, panel fill, 36 x 4 grab handle, 50% black scrim.
 * Drag down or tap the scrim to dismiss. Content scrolls if it is taller than 85% of the screen.
 */
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Modal, PanResponder, Pressable, StyleSheet, View, useWindowDimensions, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeProvider';
import { radii } from '@/constants/theme';

export function BottomSheet({ visible, onClose, children, maxWidth = 520 }: { visible: boolean; onClose: () => void; children: ReactNode; maxWidth?: number }) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(height)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(y, { toValue: 0, duration: 260, useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    } else {
      y.setValue(height);
      fade.setValue(0);
    }
  }, [visible]);

  const close = () =>
    Animated.parallel([
      Animated.timing(y, { toValue: height, duration: 200, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]).start(() => onClose());

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6,
      onPanResponderMove: (_, g) => g.dy > 0 && y.setValue(g.dy),
      onPanResponderRelease: (_, g) => (g.dy > 90 || g.vy > 0.9 ? close() : Animated.spring(y, { toValue: 0, useNativeDriver: true }).start()),
    })
  ).current;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)', opacity: fade }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close" accessibilityRole="button" />
      </Animated.View>
      <View style={styles.wrap} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: colors.panel, borderColor: colors.line, maxWidth, maxHeight: height * 0.85, paddingBottom: Math.max(insets.bottom, 12) + 8, transform: [{ translateY: y }] },
          ]}
        >
          <View {...pan.panHandlers} style={styles.handleHit}>
            <View style={[styles.handle, { backgroundColor: colors.line }]} />
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, borderWidth: 1, borderBottomWidth: 0, paddingHorizontal: 18 },
  handleHit: { alignItems: 'center', paddingTop: 10, paddingBottom: 12 },
  handle: { width: 36, height: 4, borderRadius: 2 },
});
