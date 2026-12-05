import { useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";

export type PlatformType = "android" | "ios" | "web";

export interface PlatformShellInfo {
  isNative: boolean;
  isAndroid: boolean;
  isIos: boolean;
  isWeb: boolean;
  platform: PlatformType;
}

export const isNativeCapacitor = (): boolean => {
  try {
    return typeof Capacitor?.isNativePlatform === "function"
      ? Capacitor.isNativePlatform()
      : false;
  } catch {
    return false;
  }
};

export const getPlatformName = (): PlatformType => {
  try {
    const raw =
      typeof Capacitor?.getPlatform === "function" ? Capacitor.getPlatform() : "web";
    if (raw === "android" || raw === "ios") return raw;
    return "web";
  } catch {
    return "web";
  }
};

export const getPlatformShellInfo = (): PlatformShellInfo => {
  const isNative = isNativeCapacitor();
  const platform = getPlatformName();
  return {
    isNative,
    isAndroid: platform === "android",
    isIos: platform === "ios",
    isWeb: platform === "web",
    platform,
  };
};

export const usePlatformShell = (): PlatformShellInfo => {
  return getPlatformShellInfo();
};

// LIFO stack of active dismiss callbacks so hardware back closes the topmost sheet first
type BackDismissEntry = { id: symbol; dismiss: () => void };
const backDismissStack: BackDismissEntry[] = [];
let globalBackListenerAttached = false;
let capacitorBackHandle: { remove?: () => void } | null = null;

const dispatchTopBackDismiss = (event?: Event) => {
  if (backDismissStack.length === 0) return false;
  if (event && typeof event.preventDefault === "function") {
    event.preventDefault();
  }
  const top = backDismissStack[backDismissStack.length - 1];
  top.dismiss();
  return true;
};

const ensureGlobalBackListeners = () => {
  if (globalBackListenerAttached || typeof window === "undefined") return;
  globalBackListenerAttached = true;

  // Optional native Capacitor App plugin listener (no direct @capacitor/app dependency required)
  try {
    const capPlugins =
      (Capacitor as any)?.Plugins || (window as any)?.Capacitor?.Plugins || null;
    const appPlugin = capPlugins?.App;
    if (appPlugin && typeof appPlugin.addListener === "function") {
      const maybePromise = appPlugin.addListener("backButton", () => {
        dispatchTopBackDismiss();
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise
          .then((handle: any) => {
            capacitorBackHandle = handle;
          })
          .catch(() => {});
      } else {
        capacitorBackHandle = maybePromise;
      }
    }
  } catch {
    // Native App plugin not present
  }

  // Fallback WebView / Cordova hardware backbutton event
  try {
    document.addEventListener("backbutton", dispatchTopBackDismiss as EventListener);
  } catch {
    // Ignore
  }
};

const cleanupGlobalBackListenersIfEmpty = () => {
  if (backDismissStack.length > 0 || !globalBackListenerAttached) return;
  globalBackListenerAttached = false;

  try {
    if (capacitorBackHandle && typeof capacitorBackHandle.remove === "function") {
      capacitorBackHandle.remove();
    }
    capacitorBackHandle = null;
  } catch {
    // Ignore
  }

  try {
    if (typeof document !== "undefined") {
      document.removeEventListener("backbutton", dispatchTopBackDismiss as EventListener);
    }
  } catch {
    // Ignore
  }
};

export const useBackDismiss = (isOpen: boolean, onDismiss: () => void): void => {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!isOpen) return;

    const entry: BackDismissEntry = {
      id: Symbol("back-dismiss"),
      dismiss: () => dismissRef.current(),
    };

    backDismissStack.push(entry);
    ensureGlobalBackListeners();

    return () => {
      const idx = backDismissStack.findIndex((item) => item.id === entry.id);
      if (idx !== -1) {
        backDismissStack.splice(idx, 1);
      }
      cleanupGlobalBackListenersIfEmpty();
    };
  }, [isOpen]);
};
