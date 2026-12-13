export const DEFAULT_MPIN = "123456";

const logoutListeners = new Set();

export function requestLogout() {
  logoutListeners.forEach((listener) => listener());
}

export function subscribeLogout(listener) {
  logoutListeners.add(listener);
  return () => logoutListeners.delete(listener);
}

/** System fingerprint prompt. Returns false when it is cancelled or unavailable. */
export async function promptFingerprint() {
  try {
    const LocalAuthentication = await import("expo-local-authentication");
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hasHardware || !enrolled) return false;

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Login with fingerprint",
      cancelLabel: "Use mPIN",
      disableDeviceFallback: true,
    });
    return result.success === true;
  } catch {
    return false;
  }
}
