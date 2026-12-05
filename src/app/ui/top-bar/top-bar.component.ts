import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';

import { LogoComponent } from '../logo/logo.component';

/** Barre du haut (layout) : logo sur l'accueil ou retour, titre, actions projetées à droite. */
@Component({
  selector: 'app-top-bar',
  imports: [LogoComponent],
  template: `
    <header class="app-top-bar d-flex align-items-center gap-tight px-related">
      @if (back()) {
        <button type="button" class="btn-text btn-icon theme-neutral app-top-bar-back" aria-label="Retour" (click)="location.back()">
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
        </button>
        <h1 class="app-top-bar-title flex-grow-1 text-truncate">{{ title() }}</h1>
      } @else {
        <app-logo [size]="30" />
        <h1 class="app-top-bar-title app-top-bar-brand flex-grow-1">French <span>Cards</span></h1>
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
