import { ChangeDetectionStrategy, Component, ElementRef, computed, input, linkedSignal, output, viewChild } from '@angular/core';

import { Hsv, hexToHsv, hsvToHex } from '../color';

/** Roue chromatique : angle = teinte, distance au centre = saturation, curseur dessous = luminosité. */
@Component({
  selector: 'app-color-wheel',
  template: `
    <div class="wheel" #wheel [style.--v]="hsv().v"
      (pointerdown)="start($event)" (pointermove)="move($event)">
      <span class="knob" [style.left.%]="knob().x" [style.top.%]="knob().y" [style.background]="color()"></span>
    </div>
    <label class="light">
      <span>Luminosité</span>
      <input type="range" min="0.15" max="1" step="0.01" [value]="hsv().v"
        [style.--hue]="hueColor()" (input)="setValue($event)" />
    </label>
  `,
  styleUrl: './color-wheel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorWheelComponent {
  readonly color = input.required<string>();
  readonly colorChange = output<string>();

  private readonly wheel = viewChild.required<ElementRef<HTMLElement>>('wheel');

  /** Garde la teinte exacte en mémoire : un gris ou une couleur sombre ne la contiennent plus en hexadécimal. */
  protected readonly hsv = linkedSignal<string, Hsv>({
    source: this.color,
    computation: (hex, previous) => (previous && hsvToHex(previous.value) === hex ? previous.value : hexToHsv(hex)),
  });
  protected readonly hueColor = computed(() => hsvToHex({ ...this.hsv(), v: 1 }));
  protected readonly knob = computed(() => {
    const { h, s } = this.hsv();
    const angle = ((h - 90) * Math.PI) / 180;
    return { x: 50 + Math.cos(angle) * s * 50, y: 50 + Math.sin(angle) * s * 50 };
  });

  protected start(event: PointerEvent): void {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.move(event);
  }

  protected move(event: PointerEvent): void {
    if (!event.buttons && event.type === 'pointermove') return;
    const rect = this.wheel().nativeElement.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const s = Math.min(1, Math.hypot(dx, dy) / (rect.width / 2));
    const h = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    this.emit({ h, s, v: this.hsv().v });
  }

  protected setValue(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    this.emit({ ...this.hsv(), v });
  }

  private emit(hsv: Hsv): void {
    this.hsv.set(hsv);
    this.colorChange.emit(hsvToHex(hsv));
  }
}
