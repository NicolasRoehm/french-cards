import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { findBrand } from '../../core/brands';
import { iconOf } from '../../core/card-icons';
import { BrandMarkComponent } from '../brand-mark/brand-mark.component';
import { readableText, satinShades } from '../color';

/**
 * Recto d'une carte de fidélité, au format carte bancaire : la même forme partout (grille, aperçu du formulaire).
 * Finition satin (lumière douce du haut, reflet sur l'arête), filigrane ton sur ton, le nom seul en bas. Filigrane : le logo
 * de l'enseigne si elle est connue (core/brands.ts), sinon ses initiales, sinon l'icône de commerce.
 * `lg` : le nom passe en en-tête et le contenu projeté (code-barres) occupe le bas.
 */
@Component({
  selector: 'app-card-face',
  imports: [BrandMarkComponent],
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
    @if (brand()?.logo; as logo) {
      <app-brand-mark class="app-card-face-ghost app-card-face-mark" [path]="logo" />
    } @else if (brand()?.initials; as initials) {
      <span class="app-card-face-ghost app-card-face-initials" aria-hidden="true">{{ initials }}</span>
    } @else {
      <i class="ph-fill app-card-face-ghost" [class]="'ph-' + glyph()" aria-hidden="true"></i>
    }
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
  /** Une icône choisie à la main l'emporte sur le logo de l'enseigne. */
  protected readonly brand = computed(() => (this.icon() ? undefined : findBrand(this.name())));
}
