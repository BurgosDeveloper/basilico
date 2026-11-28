/**
 * Detecta si la interfaz web se está ejecutando dentro del WebView nativo del APK Android (MainActivity.kt).
 * MainActivity expone `window.BasilicoNative` y concatena `BasilicoTablet/2.0 Kiosk` al User-Agent.
 */
export function isBasilicoApk(): boolean {
  if (typeof window === 'undefined') return false;
  const hasNativeBridge = Boolean((window as any).BasilicoNative);
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  return hasNativeBridge || /BasilicoTablet/i.test(ua);
}
