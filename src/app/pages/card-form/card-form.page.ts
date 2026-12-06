import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';

import { balancedColor, officialColors } from '../../core/brand-colors';
import { findBrand } from '../../core/brands';
import { CardStore } from '../../core/card-store';
import { FORMAT_OPTIONS, PALETTE, isMatrixFormat, normalizeFormat } from '../../core/card.model';
import { CARD_ICONS, guessIcon } from '../../core/card-icons';
import { Scanner } from '../../core/scanner';
import { ToastService } from '../../core/toast.service';
import { BarcodeComponent } from '../../ui/barcode/barcode.component';
import { CardFaceComponent } from '../../ui/card-face/card-face.component';
import { ColorWheelComponent } from '../../ui/color-wheel/color-wheel.component';
import { TopBarComponent } from '../../ui/top-bar/top-bar.component';

/** Ajout (après un scan ou à la main) et modification d'une carte, avec aperçu en direct. */
@Component({
  selector: 'app-card-form-page',
  imports: [BarcodeComponent, CardFaceComponent, ColorWheelComponent, TopBarComponent],
  templateUrl: './card-form.page.html',
  styleUrl: './card-form.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardFormPage implements OnInit {
  /** Paramètres de route / query params (withComponentInputBinding). */
  readonly id = input<string>();
  readonly value = input<string>();
  readonly format = input<string>();
  /** Couleur devinée pendant le scan. */
  readonly color = input<string>();

  private readonly store = inject(CardStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly scanner = inject(Scanner);

  protected readonly palette = PALETTE;
  protected readonly formats = FORMAT_OPTIONS;
  protected readonly icons = CARD_ICONS;

  protected readonly name = signal('');
  protected readonly number = signal('');
  protected readonly codeFormat = signal('CODE128');
  protected readonly cardColor = signal(PALETTE[0]);
  protected readonly wheelOpen = signal(false);
  /** Icône choisie à la main ; vide = devinée d'après le nom (et suit le nom tant qu'on n'en choisit pas). */
  protected readonly pickedIcon = signal('');
  protected readonly iconsOpen = signal(false);
  protected readonly saving = signal(false);

  protected readonly editing = computed(() => !!this.id());
  protected readonly matrix = computed(() => isMatrixFormat(this.codeFormat()));
  protected readonly canSave = computed(() => !!this.name().trim() && !!this.number().trim() && !this.saving());
  protected readonly icon = computed(() => this.pickedIcon() || guessIcon(this.name()));
  protected readonly knownFormat = computed(() => this.formats.some((option) => option.value === this.codeFormat()));

  /** Enseigne reconnue d'après le nom (catalogue core/brands.ts). */
  protected readonly brand = computed(() => findBrand(this.name()));
  /** Couleur suggérée : l'officielle, ou la plus proche qui se distingue des autres cartes (core/brand-colors.ts). */
  protected readonly suggestion = computed(() => {
    const brand = this.brand();
    if (!brand) return undefined;
    const others = this.store.cards().filter((card) => card.id !== this.id());
    const secondary = others.filter((card) => {
      const known = findBrand(card.name);
      return !!known && known.primary !== card.color && officialColors(known).includes(card.color);
    }).length;
    return balancedColor(brand, others.map((card) => card.color), secondary / Math.max(1, others.length));
  });
  /** Pastilles de l'enseigne : la suggestion (si elle diffère), puis les couleurs officielles. */
  protected readonly brandSwatches = computed(() => {
    const brand = this.brand();
    if (!brand) return [];
    const official = officialColors(brand).map((color, index) => ({ color, label: index ? 'Secondaire officielle' : 'Officielle' }));
    const suggestion = this.suggestion();
    const suggested = suggestion && !official.some((swatch) => swatch.color === suggestion.color)
      ? [{ color: suggestion.color, label: 'Suggérée' }] : [];
    return [...suggested, ...official];
  });
  /** Nouvelle carte : tant que la couleur n'a pas été touchée, elle suit la suggestion de l'enseigne tapée. */
  private colorTouched = false;

  constructor() {
    effect(() => {
      const suggestion = this.suggestion();
      if (suggestion && !this.editing() && !untracked(() => this.colorTouched)) this.cardColor.set(suggestion.color);
    });
  }

  /** Choix de couleur fait par l'utilisateur : la suggestion de l'enseigne ne la remplace plus. */
  protected pickColor(color: string): void {
    this.colorTouched = true;
    this.cardColor.set(color);
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      const card = this.store.get(id);
      if (!card) {
        void this.router.navigate(['/']);
        return;
      }
      this.name.set(card.name);
      this.number.set(card.value);
      this.codeFormat.set(card.format);
      this.cardColor.set(card.color);
      this.pickedIcon.set(card.icon ?? '');
      return;
    }
    this.number.set(this.value() ?? '');
    this.codeFormat.set(normalizeFormat(this.format()));
    const scanned = /^#[\da-f]{6}$/i.test(this.color() ?? '') ? this.color() : undefined;
    // Couleur lue à la caméra : utile tant qu'aucune enseigne n'est reconnue, la suggestion la remplace ensuite.
    this.cardColor.set(scanned ?? PALETTE[this.store.cards().length % PALETTE.length]);
  }

  protected async rescan(): Promise<void> {
    try {
      const scanned = await this.scanner.scan();
      if (!scanned) return;
      this.number.set(scanned.code.value);
      this.codeFormat.set(normalizeFormat(scanned.code.format));
      // En modification, on garde la couleur choisie.
      if (scanned.color && !this.editing()) this.cardColor.set(scanned.color);
    } catch (error) {
      this.toast.error(error);
    }
  }

  protected async captureColor(): Promise<void> {
    try {
      const color = await this.scanner.pickColor();
      if (color) this.pickColor(color);
    } catch (error) {
      this.toast.error(error);
    }
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.canSave()) return;
    this.saving.set(true);
    const input = { name: this.name(), value: this.number().trim(), format: this.codeFormat(), color: this.cardColor(), icon: this.pickedIcon() || undefined };
    const id = this.id();
    if (id) {
      await this.store.update(id, input);
      this.toast.show('Carte modifiée', 'success');
      await this.router.navigate(['/card', id], { replaceUrl: true });
      return;
    }
    const card = await this.store.add(input);
    this.toast.show('Carte ajoutée', 'success');
    await this.router.navigate(['/card', card.id], { replaceUrl: true });
  }

  /** Couleur hors palette (roue, caméra) : affichée comme pastille personnalisée. */
  protected readonly customColor = computed(() => !this.palette.includes(this.cardColor()));

  /** Retoucher l'icône devinée la fige ; retoucher l'icône choisie revient à la deviner. */
  protected pickIcon(id: string): void {
    this.pickedIcon.set(id === this.pickedIcon() ? '' : id);
  }

  protected text(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
