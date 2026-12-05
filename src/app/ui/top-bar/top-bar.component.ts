import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';

import { LogoComponent } from '../logo/logo.component';

/** Barre du haut : logo (accueil) ou retour, titre, actions projetées à droite. */
@Component({
  selector: 'app-top-bar',
  imports: [LogoComponent],
  template: `
    <header class="bar">
      @if (back()) {
        <button type="button" class="icon" aria-label="Retour" (click)="location.back()">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      } @else {
        <app-logo [size]="30" />
      }
      <h1 [class.brand]="!back()">
        @if (back()) {
          {{ title() }}
        } @else {
          French <span>Cards</span>
        }
      </h1>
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
