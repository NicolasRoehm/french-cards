import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { isMatrixFormat } from '../../core/card.model';
import { readableText } from '../color';

/**
 * Recto d'une carte de fidélité, au format carte bancaire : la même forme partout (grille, aperçu du formulaire).
 * `sm` : monogramme, type de code, nom et fin du numéro. `lg` : en-tête, puis le contenu projeté (code-barres).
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
    <div class="d-flex align-items-center gap-tight">
      <span class="app-card-face-monogram" aria-hidden="true">{{ initial() }}</span>
      @if (size() === 'lg') {
        <strong class="app-card-face-name flex-grow-1">{{ name() || 'Nom de l’enseigne' }}</strong>
      } @else {
        <span class="flex-grow-1"></span>
      }
      <i class="bi app-card-face-format" [class.bi-qr-code]="matrix()" [class.bi-upc]="!matrix()" aria-hidden="true"></i>
    </div>
    @if (size() === 'lg') {
      <div class="app-card-face-slot"><ng-content /></div>
    } @else {
      <div class="d-flex flex-column">
        <strong class="app-card-face-name">{{ name() }}</strong>
        @if (tail()) {
          <span class="app-card-face-number">•••• {{ tail() }}</span>
        }
      </div>
    }
  `,
  styleUrl: './card-face.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardFaceComponent {
  readonly name = input.required<string>();
  readonly color = input.required<string>();
  readonly value = input('');
  readonly format = input('CODE128');
  readonly size = input<'sm' | 'lg'>('sm');

  protected readonly ink = computed(() => readableText(this.color()));
  protected readonly initial = computed(() => (this.name().trim().charAt(0) || '?').toUpperCase());
  protected readonly matrix = computed(() => isMatrixFormat(this.format()));
  /** Fin du numéro, comme sur une carte bancaire (rien pour un QR code : son contenu n'est pas un numéro). */
  protected readonly tail = computed(() => (this.matrix() ? '' : this.value().replace(/\s/g, '').slice(-4)));
}
