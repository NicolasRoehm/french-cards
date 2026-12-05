import { Injectable, signal } from '@angular/core';

/** « code » : lire un code-barres (et deviner la couleur au passage). « color » : capturer la couleur d'une carte. */
export type CameraMode = 'code' | 'color';

export interface CameraResult {
  /** Absent en mode couleur. */
  code?: { value: string; format: string };
  /** Couleur de la carte, si elle a pu être déduite. */
  color?: string;
}

interface CameraRequest {
  mode: CameraMode;
  resolve: (result: CameraResult | null) => void;
}

/** Ouvre la caméra plein écran par-dessus la page courante (le formulaire garde sa saisie). */
@Injectable({ providedIn: 'root' })
export class CameraService {
  readonly request = signal<CameraRequest | null>(null);

  open(mode: CameraMode): Promise<CameraResult | null> {
    this.request()?.resolve(null);
    return new Promise((resolve) => this.request.set({ mode, resolve }));
  }

  close(result: CameraResult | null): void {
    const request = this.request();
    this.request.set(null);
    request?.resolve(result);
  }
}
