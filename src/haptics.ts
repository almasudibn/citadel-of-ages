import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

function isNativeCapacitor(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

function vibrateFallback(ms: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore vibration permission errors on web
  }
}

const HAPTICS_KEY = 'citadel_of_ages_haptics_v1';
let hapticsEnabledState = (() => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const v = window.localStorage.getItem(HAPTICS_KEY);
      if (v === '0' || v === 'false') return false;
    }
  } catch {
    // Ignore
  }
  return true;
})();

export const gameHaptics = {
  isEnabled(): boolean {
    return hapticsEnabledState;
  },
  setEnabled(val: boolean): void {
    hapticsEnabledState = val;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(HAPTICS_KEY, val ? '1' : '0');
      }
    } catch {
      // Ignore
    }
  },
  light(): void {
    if (!hapticsEnabledState) return;
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    } else {
      vibrateFallback(12);
    }
  },
  medium(): void {
    if (!hapticsEnabledState) return;
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else {
      vibrateFallback(25);
    }
  },
  heavy(): void {
    if (!hapticsEnabledState) return;
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
    } else {
      vibrateFallback([35, 25, 35]);
    }
  },
  success(): void {
    if (!hapticsEnabledState) return;
    if (isNativeCapacitor()) {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } else {
      vibrateFallback([20, 30, 40]);
    }
  },
  warning(): void {
    if (!hapticsEnabledState) return;
    if (isNativeCapacitor()) {
      void Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    } else {
      vibrateFallback([40, 30, 40]);
    }
  },
};
