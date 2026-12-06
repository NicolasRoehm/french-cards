import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { ColorKind, harmonize } from '../../core/brand-colors';
import { CardStore } from '../../core/card-store';
import { ToastService } from '../../core/toast.service';
import { CardFaceComponent } from '../../ui/card-face/card-face.component';
import { TopBarComponent } from '../../ui/top-bar/top-bar.component';

const KIND_LABELS: Record<ColorKind, string> = {
  official: 'Officielle',
  shade: 'Nuance',
  secondary: 'Secondaire',
  'secondary-shade': 'Secondaire nuancée',
};

/**
 * « Harmoniser mes cartes » : recalcule la couleur des cartes d'enseignes connues (core/brand-colors.ts), montre le
 * résultat avant / après, et n'applique qu'à la demande. Les cartes d'enseignes inconnues gardent leur couleur.
 */
@Component({
  selector: 'app-harmonize-page',
  imports: [CardFaceComponent, TopBarComponent],
  templateUrl: './harmonize.page.html',
  styleUrl: './harmonize.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HarmonizePage {
  private readonly store = inject(CardStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly showBefore = signal(false);
  protected readonly saving = signal(false);

  /** Même ordre que l'accueil, pour comparer d'un coup d'œil. */
  protected readonly preview = computed(() => {
    const byId = new Map(harmonize(this.store.cards()).map((item) => [item.card.id, item]));
    return this.store.cards().map((card) => byId.get(card.id)!);
  });
  protected readonly changed = computed(() => this.preview().filter((item) => item.color.toLowerCase() !== item.card.color.toLowerCase()));
  protected readonly known = computed(() => this.preview().filter((item) => item.brand).length);

  protected label(kind: ColorKind | 'kept'): string {
    return kind === 'kept' ? '' : KIND_LABELS[kind];
  }

  protected async apply(): Promise<void> {
    this.saving.set(true);
    // Figé avant d'écrire : chaque mise à jour recalcule `changed()`, qui finit vide une fois tout appliqué.
    const changes = this.changed();
    for (const item of changes) {
      const { name, value, format, icon } = item.card;
      await this.store.update(item.card.id, { name, value, format, icon, color: item.color });
    }
    const plural = changes.length > 1 ? 's' : '';
    this.toast.show(`${changes.length} carte${plural} harmonisée${plural}`, 'success');
    await this.router.navigate(['/'], { replaceUrl: true });
  }
}
