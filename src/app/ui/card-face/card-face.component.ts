import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { isMatrixFormat } from '../../core/card.model';
import { iconOf } from '../../core/card-icons';
import { readableText } from '../color';

/**
 * Recto d'une carte de fidélité, au format carte bancaire : la même forme partout (grille, aperçu du formulaire).
 * Une icône de commerce en filigrane (Phosphor light), le type de code en haut à droite, le nom seul en bas.
 * `lg` : le nom passe en en-tête et le contenu projeté (code-barres) occupe le bas.
 */
@Component({
  selector: 'app-card-face',
  host: {
    class: 'app-card-face',
    '[class.app-card-face-lg]': "size() === 'lg'",
    '[style.--card]': 'color()',
    '[style.color]': 'ink()',
  },
  template: `
    <span class="app-card-face-shine" aria-hidden="true"></span>
    <i class="ph-fill app-card-face-ghost" [class]="'ph-' + glyph()" aria-hidden="true"></i>
    <div class="d-flex align-items-start gap-tight">
      @if (size() === 'lg') {
        <strong class="app-card-face-name flex-grow-1">{{ name() || 'Nom de l’enseigne' }}</strong>
      } @else {
        <span class="flex-grow-1"></span>
      }
      <i class="ph-fill app-card-face-format" [class.ph-qr-code]="matrix()" [class.ph-barcode]="!matrix()" aria-hidden="true"></i>
    </div>
    @if (size() === 'lg') {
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
  readonly format = input('CODE128');
  /** Icône du catalogue (card-icons.ts) ; vide : devinée d'après le nom. */
  readonly icon = input<string | undefined>('');
  readonly size = input<'sm' | 'lg'>('sm');

  protected readonly ink = computed(() => readableText(this.color()));
  protected readonly matrix = computed(() => isMatrixFormat(this.format()));
  protected readonly glyph = computed(() => iconOf({ name: this.name(), icon: this.icon() }));
}
