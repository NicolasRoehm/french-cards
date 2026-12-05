import { Injectable, inject } from '@angular/core';

import { CameraResult, CameraService } from './camera.service';

/** Ouvre le viseur en mode code. Renvoie null si l'utilisateur annule. */
@Injectable({ providedIn: 'root' })
export class Scanner {
  private readonly camera = inject(CameraService);

  async scan(): Promise<(CameraResult & { code: NonNullable<CameraResult['code']> }) | null> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Aucune caméra accessible sur cet appareil.');
    const result = await this.camera.open('code');
    return result?.code ? { ...result, code: result.code } : null;
  }

  /** Couleur dominante de la carte filmée, ou celle d'une zone touchée. */
  async pickColor(): Promise<string | null> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Aucune caméra accessible sur cet appareil.');
    return (await this.camera.open('color'))?.color ?? null;
  }
}
