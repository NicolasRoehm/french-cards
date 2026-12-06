import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { CardStore } from './card-store';
import { TRANSFER_PREFIX, parseCards } from './card-codec';
import { Scanner } from './scanner';
import { ToastService } from './toast.service';

/** Un seul point d'entrée pour « scanner » : carte de fidélité ou QR de transfert. */
@Injectable({ providedIn: 'root' })
export class AddCardFlow {
  private readonly router = inject(Router);
  private readonly store = inject(CardStore);
  private readonly toast = inject(ToastService);
  private readonly scanner = inject(Scanner);

  async scan(): Promise<void> {
    try {
      const scanned = await this.scanner.scan();
      if (!scanned) return;
      const { code, color } = scanned;
      if (code.value.startsWith(TRANSFER_PREFIX)) {
        await this.importText(code.value);
        return;
      }
      await this.router.navigate(['/card/new'], { queryParams: { value: code.value, format: code.format, color } });
    } catch (error) {
      this.toast.error(error);
    }
  }

  async importText(text: string): Promise<void> {
    const { added, updated, skipped } = await this.store.importMany(await parseCards(text));
    const parts = [plural(added, 'importée'), ...(updated ? [plural(updated, 'mise', 'mises') + ' à jour'] : [])];
    const ignored = skipped ? ` (${skipped} déjà à jour)` : '';
    this.toast.show(`${parts.join(', ')}${ignored}`, 'success');
    await this.router.navigate(['/']);
  }
}

/** « 1 carte importée », « 3 cartes importées » ; le participe est accordé par `pluralForm`. */
function plural(count: number, participle: string, pluralForm = `${participle}s`): string {
  return `${count} carte${count > 1 ? 's' : ''} ${count > 1 ? pluralForm : participle}`;
}
