/**
 * useBiometrics
 *
 * Optional local authentication with graceful degradation.
 * - No-ops on web
 * - No-ops when the package is missing
 * - Unlocks when hardware or enrollment is unavailable
 * - Prevents concurrent prompts
 * - Exposes capability info for UI decisions
 */
import { useCallback, useRef, useState } from 'react';
import { Platform } from 'react-native';

type AuthResult = {
  success: boolean;
  error?: string;
};

type BiometricCapability = {
  available: boolean;       // can actually prompt right now
  hasHardware: boolean;
  isEnrolled: boolean;
  types: number[];          // AuthenticationType values
};

const EMPTY_CAPABILITY: BiometricCapability = {
  available: false,
  hasHardware: false,
  isEnrolled: false,
  types: [],
};

export function useBiometrics() {
  const [unlocked, setUnlocked] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [capability, setCapability] = useState<BiometricCapability>(EMPTY_CAPABILITY);

  // Prevent concurrent authenticateAsync calls (common source of broken prompts)
  const inFlightRef = useRef(false);

  const getLocalAuth = useCallback(() => {
    try {
      // Dynamic require keeps the app running when the package is not installed
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      return require('expo-local-authentication') as typeof import('expo-local-authentication');
    } catch {
      return null;
    }
  }, []);

  /** Probe device capability (safe to call on every focus / mount) */
  const checkCapability = useCallback(async (): Promise<BiometricCapability> => {
    if (Platform.OS === 'web') {
      setCapability(EMPTY_CAPABILITY);
      return EMPTY_CAPABILITY;
    }

    const LocalAuth = getLocalAuth();
    if (!LocalAuth) {
      setCapability(EMPTY_CAPABILITY);
      return EMPTY_CAPABILITY;
    }

    try {
      const [hasHardware, isEnrolled, types] = await Promise.all([
        LocalAuth.hasHardwareAsync(),
        LocalAuth.isEnrolledAsync(),
        LocalAuth.supportedAuthenticationTypesAsync(),
      ]);

      const next: BiometricCapability = {
        hasHardware,
        isEnrolled,
        types: types ?? [],
        available: hasHardware && isEnrolled,
      };

      setCapability(next);
      return next;
    } catch {
      setCapability(EMPTY_CAPABILITY);
      return EMPTY_CAPABILITY;
    }
  }, [getLocalAuth]);

  const authenticate = useCallback(
    async (options?: {
      promptMessage?: string;
      fallbackLabel?: string;
      cancelLabel?: string;
      disableDeviceFallback?: boolean;
    }): Promise<AuthResult> => {
      // Web / already unlocked / concurrent call → treat as success
      if (Platform.OS === 'web' || inFlightRef.current) {
        setUnlocked(true);
        return { success: true };
      }

      inFlightRef.current = true;
      setIsAuthenticating(true);

      try {
        const LocalAuth = getLocalAuth();
        if (!LocalAuth) {
          setUnlocked(true);
          return { success: true };
        }

        const [hasHardware, isEnrolled] = await Promise.all([
          LocalAuth.hasHardwareAsync(),
          LocalAuth.isEnrolledAsync(),
        ]);

        // Fail open when biometrics cannot be used
        if (!hasHardware || !isEnrolled) {
          setUnlocked(true);
          return { success: true };
        }

        const result = await LocalAuth.authenticateAsync({
          promptMessage: options?.promptMessage ?? 'Unlock Rally',
          fallbackLabel: options?.fallbackLabel ?? 'Use passcode',
          cancelLabel: options?.cancelLabel ?? 'Cancel',
          disableDeviceFallback: options?.disableDeviceFallback ?? false,
        });

        if (result.success) {
          setUnlocked(true);
          return { success: true };
        }

        // User cancelled or system denied – keep locked
        setUnlocked(false);
        return {
          success: false,
          error: result.error ?? 'authentication_failed',
        };
      } catch {
        // Missing native module or unexpected crash → fail open
        setUnlocked(true);
        return { success: true };
      } finally {
        inFlightRef.current = false;
        setIsAuthenticating(false);
      }
    },
    [getLocalAuth],
  );

  const lock = useCallback(() => {
    setUnlocked(false);
  }, []);

  return {
    /** Whether the protected surface is currently unlocked */
    unlocked,
    /** True while a system biometric prompt is showing */
    isAuthenticating,
    /** Latest capability snapshot (call checkCapability to refresh) */
    capability,
    /** Trigger biometric prompt */
    authenticate,
    /** Manually lock the surface */
    lock,
    /** Force re-probe of hardware / enrollment */
    checkCapability,
    /** Escape hatch */
    setUnlocked,
  };
}