import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Drapeau hexagonal French Stack, dans le bleu de la marque. */
@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 239.1 239.1" [attr.width]="size()" [attr.height]="size()" aria-hidden="true">
      <polygon class="bg" points="17.69,60.74 17.69,178.35 119.55,237.16 221.4,178.35 221.4,60.74 119.55,1.94" />
      <polygon class="right" points="119.55,119.55 119.55,1.94 221.4,60.74 221.4,178.35" />
      <polygon class="middle" points="68.62,148.95 68.62,31.34 170.47,90.15 170.47,207.76" />
      <polygon class="left" points="119.55,119.55 119.55,237.16 17.69,178.35 17.69,60.74" />
    </svg>
  `,
  styleUrl: './logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoComponent {
  readonly size = input(28);
}
