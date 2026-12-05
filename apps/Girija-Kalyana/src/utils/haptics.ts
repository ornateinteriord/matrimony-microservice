import { Capacitor } from "@capacitor/core";

export type HapticPattern = "light" | "success" | "pass";

const VIBRATE_PATTERNS: Record<HapticPattern, number | number[]> = {
  light: 12,
  success: [15, 35, 25],
  pass: 18,
};

export const triggerHaptic = (pattern: HapticPattern = "light"): void => {
  try {
    const isNative =
      typeof Capacitor?.isNativePlatform === "function" && Capacitor.isNativePlatform();

    if (isNative) {
      const capPlugins =
        (Capacitor as any)?.Plugins ||
        (typeof window !== "undefined" ? (window as any)?.Capacitor?.Plugins : null);
      const hapticsPlugin = capPlugins?.Haptics;

      if (hapticsPlugin) {
        if (pattern === "success" && typeof hapticsPlugin.notification === "function") {
          Promise.resolve(hapticsPlugin.notification({ type: "SUCCESS" })).catch(() => {});
          return;
        }
        if (typeof hapticsPlugin.impact === "function") {
          const style = pattern === "pass" ? "MEDIUM" : "LIGHT";
          Promise.resolve(hapticsPlugin.impact({ style })).catch(() => {});
          return;
        }
      }
    }

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(VIBRATE_PATTERNS[pattern] ?? 12);
    }
  } catch {
    // Ignore haptic unavailability on desktop/restricted environments
  }
};
