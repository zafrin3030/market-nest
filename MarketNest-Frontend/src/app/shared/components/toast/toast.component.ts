import { Component, inject } from '@angular/core';
import { MarketStateService } from '../../../core/services/market-state.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    @if (stateSvc.toast(); as message) {
      <div
        role="status"
        class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-forest-deep text-white text-xs font-semibold shadow-lg whitespace-nowrap"
      >
        {{ message }}
      </div>
    }
  `,
})
export class ToastComponent {
  readonly stateSvc = inject(MarketStateService);
}
