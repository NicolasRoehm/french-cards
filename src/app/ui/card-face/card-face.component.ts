import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { iconOf } from '../../core/card-icons';
import { readableText, satinShades } from '../color';

/**
 * Recto d'une carte de fidélité, au format carte bancaire : la même forme partout (grille, aperçu du formulaire).
 * Finition satin (lumière douce du haut, reflet sur l'arête), icône de commerce en filigrane ton sur ton, le nom seul en bas.
 * `lg` : le nom passe en en-tête et le contenu projeté (code-barres) occupe le bas.
 */
@Component({
  selector: 'app-card-face',
  host: {
    class: 'app-card-face',
    '[class.app-card-face-lg]': "size() === 'lg'",
    '[style.--card]': 'color()',
    '[style.--card-light]': 'shades().light',
    '[style.--card-tint]': 'shades().tint',
    '[style.--card-tint-top]': 'shades().tintTop',
    '[style.--card-shadow]': 'shades().shadow',
    '[style.color]': 'ink()',
  },
  template: `
    <i class="ph-fill app-card-face-ghost" [class]="'ph-' + glyph()" aria-hidden="true"></i>
    @if (size() === 'lg') {
      <strong class="app-card-face-name">{{ name() || 'Nom de l’enseigne' }}</strong>
      <div class="app-card-face-slot"><ng-content /></div>
    } @else {
      <strong class="app-card-face-name">{{ name() }}</strong>
    }
  `,
  styleUrl: './card-face.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardFaceComponent {
  readonly name = input.required<string>();
  readonly color = input.required<string>();
  /** Icône du catalogue (card-icons.ts) ; vide : devinée d'après le nom. */
  readonly icon = input<string | undefined>('');
  readonly size = input<'sm' | 'lg'>('sm');

  protected readonly ink = computed(() => readableText(this.color()));
  protected readonly shades = computed(() => satinShades(this.color()));
  protected readonly glyph = computed(() => iconOf({ name: this.name(), icon: this.icon() }));
}
