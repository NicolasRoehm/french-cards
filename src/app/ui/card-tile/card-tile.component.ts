import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Card } from '../../core/card.model';
import { CardFaceComponent } from '../card-face/card-face.component';

/** Carte de la grille : un tap ouvre le code en plein écran. */
@Component({
  selector: 'app-card-tile',
  imports: [RouterLink, CardFaceComponent],
  template: `
    <a class="app-card-tile" [routerLink]="['/card', card().id]" [attr.aria-label]="card().name">
      <app-card-face [name]="card().name" [color]="card().color" [value]="card().value" [format]="card().format" />
    </a>
  `,
  styleUrl: './card-tile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardTileComponent {
  readonly card = input.required<Card>();
}
