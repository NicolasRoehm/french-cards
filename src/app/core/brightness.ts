import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { ScreenBrightness } from '@capacitor-community/screen-brightness';

/**
 * Luminosité au maximum tant que l'app est à l'écran, dès l'accueil : la carte se présente en caisse sans attendre.
 * Réglage propre à la fenêtre de l'app : Android rend la luminosité habituelle dès qu'on la quitte.
 */
export function keepScreenBright(): void {
  if (!Capacitor.isNativePlatform()) return;
  const apply = () => void ScreenBrightness.setBrightness({ brightness: 1 }).catch(() => undefined);
  apply();
  void App.addListener('resume', apply).catch(() => undefined);
}
