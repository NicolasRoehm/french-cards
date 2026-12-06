import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import Menu from 'bootstrap/js/dist/menu.js';

import { AddCardFlow } from '../../core/add-card.flow';

/**
 * Menu « … » de la barre du haut : toutes les actions de l'accueil (scanner, saisir, harmoniser, transférer), rangées
 * pour que l'écran reste aux cartes. Menu officiel Bootstrap 6 (JS `menu`), ancré à droite sous le bouton.
 */
@Component({
  selector: 'app-actions-menu',
  imports: [RouterLink],
  template: `
    <button type="button" class="btn-glass btn-icon theme-neutral" data-bs-toggle="menu" data-bs-placement="bottom-end"
      data-bs-offset="0,8" aria-expanded="false" aria-label="Actions" data-js="actions-toggle">
      <i class="ph-fill ph-dots-three-outline-vertical" aria-hidden="true"></i>
    </button>
    <div class="menu" role="menu">
      <button type="button" class="menu-item" role="menuitem" (click)="flow.scan()">
        <i class="ph-fill ph-scan menu-item-icon" aria-hidden="true"></i>
        Scanner une carte
      </button>
      <a class="menu-item" role="menuitem" routerLink="/card/new">
        <i class="ph-fill ph-plus-circle menu-item-icon" aria-hidden="true"></i>
        Ajouter à la main
      </a>
      <hr class="menu-divider" />
      <a class="menu-item" role="menuitem" routerLink="/harmonize">
        <i class="ph-fill ph-palette menu-item-icon" aria-hidden="true"></i>
        Harmoniser mes cartes
      </a>
      <a class="menu-item" role="menuitem" routerLink="/transfer">
        <i class="ph-fill ph-arrows-left-right menu-item-icon" aria-hidden="true"></i>
        Transférer mes cartes
      </a>
    </div>
  `,
  styleUrl: './actions-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionsMenuComponent implements OnDestroy {
  protected readonly flow = inject(AddCardFlow);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private menu?: Menu;

  constructor() {
    afterNextRender(() => {
      this.menu = Menu.getOrCreateInstance(this.host.nativeElement.querySelector('[data-js="actions-toggle"]')!);
    });
  }

  ngOnDestroy(): void {
    this.menu?.dispose();
  }
}
