import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CameraService } from './core/camera.service';
import { ToastKind, ToastService } from './core/toast.service';
import { CameraComponent } from './ui/camera/camera.component';

const TOAST_ICONS: Record<ToastKind, string> = {
  info: 'ph-info fg-primary',
  success: 'ph-check-circle fg-success',
  error: 'ph-warning-circle fg-danger',
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CameraComponent],
  template: `
    <router-outlet />
    @if (camera.request(); as request) {
      <app-camera [mode]="request.mode" />
    }
    <div class="app-toasts d-flex flex-column gap-tight px-related" aria-live="polite">
      @for (item of toast.toasts(); track item.id) {
        <button type="button" class="toast show text-start" (click)="toast.dismiss(item.id)">
          <span class="toast-body d-flex align-items-center gap-tight fw-medium">
            <i class="ph-fill" [class]="icons[item.kind]" aria-hidden="true"></i>
            {{ item.text }}
          </span>
        </button>
      }
    </div>
  `,
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly toast = inject(ToastService);
  protected readonly camera = inject(CameraService);
  protected readonly icons = TOAST_ICONS;
}
