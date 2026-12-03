/** Tabs layout - Rally design
 * Home (Feed + Discover/Rankings/Rivalries/Giveaways/Giving/Live) · Moments · [+ Post or Moment] · Inbox · Me
 * Full-width 86 px bar, translucent ink, 1 px top border. Active gold, inactive mute.
 * Wallet stays routable (from Me) but is not a tab.
 */
import { useState } from 'react';
import { Redirect, Tabs, useRouter } from 'expo-router';
import { CreateSheet } from '@/components/CreateSheet';
import { Pressable, View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/components/ThemeProvider';
import { useSession } from '@/components/SessionProvider';
import { radii, sizes } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function TabIcon({
  name,
  color,
  focused,
}: {
  name: IconName;
  color: string;
  focused: boolean;
}) {
  const iconName = focused ? name : ((name + "-outline") as IconName);
  return <Ionicons name={iconName} size={24} color={color} />;
}

export default function TabsLayout() {
  const { session, loading } = useSession();
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  if (loading) return null;
  if (!session) return <Redirect href="/login" />;

  const translucent = isDark ? 'rgba(12,13,18,0.92)' : 'rgba(246,244,239,0.92)';

  return (
    <>
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.ink },
        headerTintColor: colors.text,
        headerTitleAlign: 'center',
        headerTitleStyle: { color: colors.text, fontWeight: '700', fontSize: 16 },
        headerShadowVisible: false,
        tabBarStyle: {
          height: Platform.OS === 'ios' ? sizes.tabBar : sizes.tabBarAndroid,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          backgroundColor: translucent,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          elevation: 0,
        },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.mute,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        sceneStyle: { backgroundColor: colors.ink },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Rally',
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => <TabIcon name="home" color={color} focused={focused} />,
        }}
      />

      <Tabs.Screen
        name="feed"
        options={{
          title: 'Moments',
          headerShown: false,
          tabBarLabel: 'Moments',
          tabBarIcon: ({ color, focused }) => <TabIcon name="play-circle" color={color} focused={focused} />,
        }}
      />

      {/* Centre create (+): gold square, label on gold is dark */}
      <Tabs.Screen
        name="create"
        options={{
          title: '',
          tabBarLabel: () => null,
          tabBarIcon: () => null,
          tabBarButton: () => (
            <Pressable
              onPress={() => setCreating(true)}
              accessibilityLabel="Create a Post or Moment"
              accessibilityRole="button"
              style={({ pressed }) => [styles.createWrap, pressed && { opacity: 0.88 }]}
            >
              <LinearGradient colors={[...colors.gradient] as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.createBtn}>
                <Ionicons name="add" size={26} color={colors.onPrimary} />
              </LinearGradient>
            </Pressable>
          ),
        }}
      />

      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarLabel: 'Inbox',
          tabBarIcon: ({ color, focused }) => <TabIcon name="chatbubble" color={color} focused={focused} />,
        }}
      />

      <Tabs.Screen
        name="you"
        options={{
          title: 'Me',
          tabBarLabel: 'Me',
          tabBarIcon: ({ color, focused }) => <TabIcon name="person" color={color} focused={focused} />,
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable onPress={() => router.push('/permissions')} hitSlop={12} accessibilityRole="button" accessibilityLabel="App permissions" style={styles.hit}>
                <Ionicons name="shield-checkmark-outline" size={22} color={colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />

      {/* Reachable from Me, not a tab */}
      <Tabs.Screen name="wallet" options={{ href: null, title: 'Wallet' }} />
    </Tabs>
    <CreateSheet visible={creating} onClose={() => setCreating(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center', paddingRight: 6 },
  hit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  createWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 2 },
  createBtn: { width: 48, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
