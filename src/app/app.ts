import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CameraService } from './core/camera.service';
import { ToastService } from './core/toast.service';
import { CameraComponent } from './ui/camera/camera.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CameraComponent],
  template: `
    <router-outlet />
    @if (camera.request(); as request) {
      <app-camera [mode]="request.mode" />
    }
    <div class="toasts" aria-live="polite">
      @for (item of toast.toasts(); track item.id) {
        <button type="button" class="toast" [class.success]="item.kind === 'success'" [class.error]="item.kind === 'error'" (click)="toast.dismiss(item.id)">{{ item.text }}</button>
      }
    </div>
  `,
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly toast = inject(ToastService);
  protected readonly camera = inject(CameraService);
}
