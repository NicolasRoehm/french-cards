import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Logo d'une enseigne (tracé Simple Icons, viewBox 24×24) dans la couleur du texte courant : le filigrane d'une carte
 * d'enseigne connue (core/brands.ts). Le seul SVG de marque tierce de l'app.
 */
@Component({
  selector: 'app-brand-mark',
  host: { class: 'app-brand-mark' },
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path [attr.d]="path()" /></svg>
  `,
  styleUrl: './brand-mark.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandMarkComponent {
  readonly path = input.required<string>();
}
