/**
 * BiometricGate
 * App lock with Face ID / fingerprint and automatic device-passcode fallback.
 * Only active when the user has a session.
 */
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  AppState,
  AppStateStatus,
  Pressable,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTheme } from '@/components/ThemeProvider';
import { storage } from '@/lib/storage';
import { getToken, onSessionChange } from '@/lib/session'; // adjust path if needed

const KEY = 'rally_biometric_lock';

export async function isBiometricLockEnabled(): Promise<boolean> {
  return (await storage.getString(KEY)) === '1';
}

export async function setBiometricLockEnabled(on: boolean): Promise<void> {
  if (on) {
    await storage.setString(KEY, '1');
  } else {
    await storage.remove(KEY);
  }
}

export async function biometricAvailable(): Promise<{
  available: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
}> {
  try {
    const [hasHardware, isEnrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return {
      available: hasHardware && isEnrolled,
      hasHardware,
      isEnrolled,
    };
  } catch {
    return { available: false, hasHardware: false, isEnrolled: false };
  }
}

export function BiometricGate({ children }: { children: ReactNode }) {
  const { colors } = useTheme();

  const [locked, setLocked] = useState(false); // start unlocked until we know
  const [checking, setChecking] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [hasSession, setHasSession] = useState(!!getToken());

  const mounted = useRef(true);
  const inFlight = useRef(false);
  const appState = useRef(AppState.currentState);

  const authenticate = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;

    try {
      // No session → never lock
      if (!getToken()) {
        if (mounted.current) {
          setLocked(false);
          setChecking(false);
          setAuthenticating(false);
        }
        return;
      }

      const enabled = await isBiometricLockEnabled();
      if (!enabled) {
        if (mounted.current) {
          setLocked(false);
          setChecking(false);
          setAuthenticating(false);
        }
        return;
      }

      if (mounted.current) {
        setLocked(true);
        setChecking(false);
        setAuthenticating(true);
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Rally',
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      if (mounted.current) {
        setLocked(!result.success);
        setAuthenticating(false);
      }
    } catch {
      if (mounted.current) {
        setLocked(true);
        setAuthenticating(false);
        setChecking(false);
      }
    } finally {
      inFlight.current = false;
    }
  }, []);

  // Keep hasSession in sync
  useEffect(() => {
    setHasSession(!!getToken());
    return onSessionChange((has) => {
      setHasSession(has);
      if (!has) {
        // Logged out → force unlock
        setLocked(false);
        setChecking(false);
        setAuthenticating(false);
      }
    });
  }, []);

  // Initial + AppState handling
  useEffect(() => {
    mounted.current = true;

    if (hasSession) {
      authenticate();
    } else {
      setLocked(false);
      setChecking(false);
    }

    const onChange = (nextState: AppStateStatus) => {
      const prev = appState.current;
      appState.current = nextState;

      // Only re-lock on real background → active (ignores pickers, biometric sheet, etc.)
      if (prev === 'background' && nextState === 'active' && getToken()) {
        authenticate();
      }
    };

    const sub = AppState.addEventListener('change', onChange);

    return () => {
      mounted.current = false;
      sub.remove();
    };
  }, [authenticate, hasSession]);

  return (
    <View style={styles.root}>
      {children}

      {locked && (
        <View style={[styles.overlay, { backgroundColor: colors.bg }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            Rally is locked
          </Text>
          <Text style={[styles.body, { color: colors.muted }]}>
            Confirm with Face ID, fingerprint, or your device passcode.
          </Text>

          {checking || authenticating ? (
            <ActivityIndicator color={colors.primary} style={styles.spinner} />
          ) : (
            <Pressable onPress={authenticate} hitSlop={12}>
              <Text style={[styles.retry, { color: colors.primary }]}>
                Try again
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFill, // fixed
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    zIndex: 999,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  spinner: {
    marginTop: 28,
  },
  retry: {
    marginTop: 28,
    fontWeight: '800',
    fontSize: 16,
  },
});