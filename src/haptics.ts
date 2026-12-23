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

export const gameHaptics = {
  light(): void {
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    } else {
      vibrateFallback(12);
    }
  },
  medium(): void {
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else {
      vibrateFallback(25);
    }
  },
  heavy(): void {
    if (isNativeCapacitor()) {
      void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
    } else {
      vibrateFallback([35, 25, 35]);
    }
  },
  success(): void {
    if (isNativeCapacitor()) {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } else {
      vibrateFallback([20, 30, 40]);
    }
  },
  warning(): void {
    if (isNativeCapacitor()) {
      void Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    } else {
      vibrateFallback([40, 30, 40]);
    }
  },
};
