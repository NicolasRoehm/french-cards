import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';

import { LogoComponent } from '../logo/logo.component';
import { WordmarkComponent } from '../wordmark/wordmark.component';

/** Barre du haut (layout) : logo et logo texte sur l'accueil, ou retour et titre ; actions projetées à droite. */
@Component({
  selector: 'app-top-bar',
  imports: [LogoComponent, WordmarkComponent],
  template: `
    <header class="app-top-bar d-flex align-items-center gap-tight px-related">
      @if (back()) {
        <button type="button" class="btn-glass btn-icon theme-neutral" aria-label="Retour" (click)="location.back()">
          <i class="ph-fill ph-caret-left" aria-hidden="true"></i>
        </button>
        <h1 class="app-top-bar-title flex-grow-1 text-truncate">{{ title() }}</h1>
      } @else {
        <h1 class="app-top-bar-brand d-flex align-items-center flex-grow-1">
          <app-logo [size]="32" />
          <app-wordmark />
        </h1>
      }
      <ng-content />
    </header>
  `,
  styleUrl: './top-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  readonly title = input('French Cards');
  readonly back = input(false);
  protected readonly location = inject(Location);
}
