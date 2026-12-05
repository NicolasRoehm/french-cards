import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';

import { CameraMode, CameraService } from '../../core/camera.service';
import { DecodedCode, colorAt, decode, decoderName, dominantColor } from '../../core/vision';
import { readableText } from '../color';
import { setSystemBars } from '../../core/system-bars';

/** Le code doit être relu à l'identique sur autant d'images… */
const CONFIRMATIONS = 3;
/** …sur au moins cette durée (ms), pour laisser le temps de cadrer. */
const MIN_STEADY_MS = 450;
/** Rien n'est validé pendant ce délai après l'ouverture de la caméra. */
const WARMUP_MS = 700;
/** Côté max de l'image envoyée au décodeur. */
const DECODE_SIZE = 1280;
/** Zoom matériel visé : on tient le téléphone plus loin, là où l'objectif fait la mise au point. */
const TARGET_ZOOM = 2;

/** Réglages caméra hors des typings DOM (Chrome Android les expose). */
interface CameraCapabilities extends MediaTrackCapabilities {
  focusMode?: string[];
  zoom?: { min: number; max: number };
}

interface Candidate extends DecodedCode {
  hits: number;
  since: number;
}

/**
 * Viseur plein écran : cadre au format carte bancaire, seul son contenu est analysé.
 * Mode code : lecture confirmée sur plusieurs images, couleur de la carte devinée au passage.
 * Mode couleur : couleur dominante en direct, ou touche sur l'image pour viser un point précis.
 */
@Component({
  selector: 'app-camera',
  templateUrl: './camera.component.html',
  styleUrl: './camera.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CameraComponent implements AfterViewInit, OnDestroy {
  readonly mode = input.required<CameraMode>();

  private readonly camera = inject(CameraService);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');

  protected readonly ready = signal(false);
  protected readonly error = signal('');
  protected readonly progress = signal(0);
  protected readonly locked = signal(false);
  protected readonly color = signal<string | null>(null);
  /** Image figée après une touche (mode couleur). */
  protected readonly frozen = signal(false);
  protected readonly ink = computed(() => readableText(this.color() ?? '#000000'));
  /** Zoom matériel appliqué (1 si non pris en charge). */
  protected readonly zoom = signal(1);
  protected readonly maxZoom = signal(1);
  /** Ligne de diagnostic : résolution, mise au point, moteur, analyses. */
  protected readonly info = signal('');
  private scans = 0;
  private track?: MediaStreamTrack;
  private capabilities: CameraCapabilities = {};

  private stream?: MediaStream;
  private backHandle?: Promise<PluginListenerHandle>;
  private running = false;
  private startedAt = 0;
  private candidate?: Candidate;
  /** Dernière couleur franche vue dans le cadre (mode code). */
  private cardColor?: string;
  private readonly canvas = document.createElement('canvas');

  async ngAfterViewInit(): Promise<void> {
    setSystemBars('dark');
    this.backHandle = App.addListener('backButton', () => this.cancel()).catch(() => undefined as never);
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      this.track = this.stream.getVideoTracks()[0];
      this.capabilities = (this.track?.getCapabilities?.() ?? {}) as CameraCapabilities;
      if (this.capabilities.focusMode?.includes('continuous')) await this.constrain({ focusMode: 'continuous' });
      this.maxZoom.set(Math.min(this.capabilities.zoom?.max ?? 1, 4));
      if (this.maxZoom() > 1) await this.setZoom(Math.min(TARGET_ZOOM, this.maxZoom()));
      const video = this.video().nativeElement;
      video.srcObject = this.stream;
      await video.play();
      this.ready.set(true);
      this.startedAt = performance.now();
      this.running = true;
      void this.loop();
      void this.describe();
    } catch (error) {
      const name = (error as DOMException)?.name;
      this.error.set(
        name === 'NotAllowedError'
          ? 'Accès à la caméra refusé. Autorise-le dans les réglages Android de l’app.'
          : 'Caméra indisponible sur cet appareil.',
      );
    }
  }

  ngOnDestroy(): void {
    setSystemBars('light');
    this.running = false;
    this.stream?.getTracks().forEach((track) => track.stop());
    void this.backHandle?.then((handle) => handle?.remove());
  }

  protected cancel(): void {
    this.camera.close(null);
  }

  protected useColor(): void {
    const color = this.color();
    if (color) this.camera.close({ color });
  }

  /** Bascule ×1 / ×2 (ou max) : ×1 si la carte est loin ou très grande. */
  protected async toggleZoom(): Promise<void> {
    await this.setZoom(this.zoom() > 1 ? 1 : Math.min(TARGET_ZOOM, this.maxZoom()));
  }

  /** Touche sur l'image : relance la mise au point ; en mode couleur, prend aussi la couleur du point. */
  protected pick(event: PointerEvent): void {
    void this.refocus();
    if (this.mode() !== 'color' || !this.ready()) return;
    const video = this.video().nativeElement;
    const point = this.toVideo(event.clientX, event.clientY);
    const image = this.grab(point.x - 20, point.y - 20, 40, 40, 40);
    if (!image) return;
    if (!this.frozen()) video.pause();
    this.frozen.set(true);
    this.color.set(colorAt(image, 20, 20, 6));
  }

  protected resume(): void {
    this.frozen.set(false);
    void this.video().nativeElement.play();
  }

  private async setZoom(zoom: number): Promise<void> {
    if (await this.constrain({ zoom })) this.zoom.set(zoom);
  }

  private async refocus(): Promise<void> {
    const modes = this.capabilities.focusMode ?? [];
    if (modes.includes('single-shot')) await this.constrain({ focusMode: 'single-shot' });
    if (modes.includes('continuous')) setTimeout(() => void this.constrain({ focusMode: 'continuous' }), 1200);
  }

  private async constrain(constraint: Record<string, unknown>): Promise<boolean> {
    if (!this.track) return false;
    return this.track
      .applyConstraints({ advanced: [constraint as MediaTrackConstraintSet] })
      .then(() => true)
      .catch(() => false);
  }

  private async describe(): Promise<void> {
    const video = this.video().nativeElement;
    const engine = await decoderName();
    const focus = this.capabilities.focusMode?.join('/') || 'mise au point fixe';
    const update = () => this.info.set(`${video.videoWidth}×${video.videoHeight} · ${focus} · ${engine} · ${this.scans} analyses`);
    update();
    while (this.running) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      update();
    }
  }

  private async loop(): Promise<void> {
    while (this.running) {
      const started = performance.now();
      if (!this.frozen()) await this.tick().catch(() => undefined);
      // ~6 analyses par seconde max : assez réactif, sans chauffer le téléphone.
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, 160 - (performance.now() - started))));
    }
  }

  private async tick(): Promise<void> {
    const region = this.frameRegion();
    if (!region) return;

    const swatch = this.grab(region.x, region.y, region.width, region.height, 96);
    if (swatch) {
      if (this.mode() === 'color') {
        this.color.set(dominantColor(swatch));
        return;
      }
      this.cardColor = dominantColor(swatch, true) ?? this.cardColor;
    }

    // Un peu de marge autour du cadre : un code mal centré se lit quand même.
    const margin = region.width * 0.08;
    const image = this.grab(region.x - margin, region.y - margin, region.width + margin * 2, region.height + margin * 2, DECODE_SIZE);
    if (!image) return;
    const code = await decode(image);
    this.scans++;
    if (!this.running || !code) return;
    this.confirm(code);
  }

  /** Validation seulement si le même code revient sur plusieurs images, après le temps de cadrage. */
  private confirm(code: DecodedCode): void {
    const now = performance.now();
    const same = this.candidate?.value === code.value && this.candidate.format === code.format;
    this.candidate = same ? { ...this.candidate!, hits: this.candidate!.hits + 1 } : { ...code, hits: 1, since: now };
    const steady = now - this.candidate.since >= MIN_STEADY_MS && now - this.startedAt >= WARMUP_MS;
    this.progress.set(Math.min(this.candidate.hits / CONFIRMATIONS, steady ? 1 : 0.9));
    if (this.candidate.hits < CONFIRMATIONS || !steady) return;

    this.running = false;
    this.locked.set(true);
    navigator.vibrate?.(60);
    const result = { code: { value: code.value, format: code.format }, color: this.cardColor };
    setTimeout(() => this.camera.close(result), 350);
  }

  /** Zone du cadre, en pixels de la vidéo (la vidéo est affichée en object-fit: cover). */
  private frameRegion(): { x: number; y: number; width: number; height: number } | null {
    const rect = this.frame().nativeElement.getBoundingClientRect();
    const topLeft = this.toVideo(rect.left, rect.top);
    const bottomRight = this.toVideo(rect.right, rect.bottom);
    const width = bottomRight.x - topLeft.x;
    const height = bottomRight.y - topLeft.y;
    return width > 0 && height > 0 ? { x: topLeft.x, y: topLeft.y, width, height } : null;
  }

  private toVideo(clientX: number, clientY: number): { x: number; y: number } {
    const video = this.video().nativeElement;
    const box = video.getBoundingClientRect();
    const scale = Math.max(box.width / video.videoWidth, box.height / video.videoHeight);
    const offsetX = (box.width - video.videoWidth * scale) / 2;
    const offsetY = (box.height - video.videoHeight * scale) / 2;
    return { x: (clientX - box.left - offsetX) / scale, y: (clientY - box.top - offsetY) / scale };
  }

  /** Copie une zone de la vidéo (bornée à l'image), réduite pour que son plus grand côté fasse au plus `maxSize`. */
  private grab(x: number, y: number, width: number, height: number, maxSize: number): ImageData | null {
    const video = this.video().nativeElement;
    if (!video.videoWidth) return null;
    const sx = Math.max(0, x);
    const sy = Math.max(0, y);
    const sw = Math.min(video.videoWidth, x + width) - sx;
    const sh = Math.min(video.videoHeight, y + height) - sy;
    if (sw < 2 || sh < 2) return null;
    const ratio = Math.min(1, maxSize / Math.max(sw, sh));
    this.canvas.width = Math.round(sw * ratio);
    this.canvas.height = Math.round(sh * ratio);
    const context = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(video, sx, sy, sw, sh, 0, 0, this.canvas.width, this.canvas.height);
    return context.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }
}
