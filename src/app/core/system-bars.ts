import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

/**
 * Icônes de la barre d'état et de navigation Android selon le fond affiché :
 * sombres sur le thème clair (défaut), claires sur la caméra ou une carte foncée.
 */
export function setSystemBars(background: 'light' | 'dark'): void {
  if (!Capacitor.isNativePlatform()) return;
  const style = background === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
  void SystemBars.setStyle({ style }).catch(() => undefined);
}
