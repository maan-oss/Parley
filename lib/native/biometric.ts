// Face ID, Touch ID or the fingerprint sensor, in the Capacitor apps (through @aparajita/capacitor-biometric-auth). The
// app lock's PIN stays the way in on every device; this is a quicker way to the same screen. In a browser, nothing here is
// available.
import { isNativeShell } from "./files";
import { askingDevice } from "../device-ask";

export async function biometricsAvailable(): Promise<boolean> {
  if (!(await isNativeShell())) return false;
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    return (await BiometricAuth.checkBiometry()).isAvailable;
  } catch {
    return false;
  }
}

// Asks for the face or fingerprint. True when it was confirmed; a cancel, a failure or no enrolled sensor is false.
export async function unlockWithBiometrics(reason: string): Promise<boolean> {
  return askingDevice(async () => {
    try {
      const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
      await BiometricAuth.authenticate({ reason, androidTitle: reason, allowDeviceCredential: false });
      return true;
    } catch {
      return false;
    }
  });
}
