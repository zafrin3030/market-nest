import { Component, inject } from '@angular/core';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    @let ft = langSvc.t().footer;
    @let st = stateSvc.state();

    <footer class="bg-abyssal text-palladian border-t border-oatmeal/15">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-oatmeal/15">
          <!-- Brand -->
          <div class="sm:col-span-2 lg:col-span-5 space-y-4">
            <button
              type="button"
              (click)="stateSvc.navigate('home')"
              class="flex items-center gap-2.5 group"
            >
              <span class="w-8 h-8 rounded-lg bg-blue-fantastic border border-oatmeal/20 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  class="w-4.5 h-4.5 text-burning-flame"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.1"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <path d="M14 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0" />
                </svg>
              </span>
              <span class="font-display font-bold text-xl tracking-tight text-palladian">
                Market<span class="text-burning-flame">Nest</span>
              </span>
            </button>
            <p class="text-sm text-oatmeal leading-relaxed max-w-sm">
              {{ ft.tagline }}
            </p>
          </div>

          <!-- Marketplace -->
          <div class="lg:col-span-2 space-y-3">
            <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-oatmeal">
              {{ ft.marketplace }}
            </h3>
            <ul class="space-y-2.5 text-sm text-palladian/80">
              <li>
                <button type="button" (click)="stateSvc.navigate('shop')" class="hover:text-burning-flame transition-colors">
                  {{ ft.explore }}
                </button>
              </li>
              <li>
                <button type="button" (click)="stateSvc.navigate('categories')" class="hover:text-burning-flame transition-colors">
                  {{ ft.categories }}
                </button>
              </li>
              <li>
                <button type="button" (click)="stateSvc.navigate('vendors')" class="hover:text-burning-flame transition-colors">
                  {{ ft.shops }}
                </button>
              </li>
              @if (st.user) {
                <li>
                  <button type="button" (click)="stateSvc.navigate('wishlist')" class="hover:text-burning-flame transition-colors">
                    {{ ft.wishlist }}
                  </button>
                </li>
              }
            </ul>
          </div>

          <!-- Company -->
          <div class="lg:col-span-2 space-y-3">
            <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-oatmeal">
              {{ ft.company }}
            </h3>
            <ul class="space-y-2.5 text-sm text-palladian/80">
              <li>
                <button type="button" (click)="stateSvc.navigate('about')" class="hover:text-burning-flame transition-colors">
                  {{ ft.about }}
                </button>
              </li>
              <li>
                <button type="button" (click)="stateSvc.navigate('about')" class="hover:text-burning-flame transition-colors">
                  {{ ft.howItWorks }}
                </button>
              </li>
              <li>
                <button type="button" (click)="stateSvc.navigate('vendors')" class="hover:text-burning-flame transition-colors">
                  {{ ft.verifiedShops }}
                </button>
              </li>
            </ul>
          </div>

          <!-- Support -->
          <div class="lg:col-span-3 space-y-3">
            <h3 class="text-xs font-semibold uppercase tracking-[0.16em] text-oatmeal">
              {{ ft.support }}
            </h3>
            <ul class="space-y-2.5 text-sm text-palladian/80">
              @if (st.user) {
                <li>
                  <button type="button" (click)="stateSvc.profileModalOpen.set(true)" class="hover:text-burning-flame transition-colors">
                    {{ ft.myAccount }}
                  </button>
                </li>
                <li>
                  <button type="button" (click)="stateSvc.navigate('orders')" class="hover:text-burning-flame transition-colors">
                    {{ ft.orderTracking }}
                  </button>
                </li>
              } @else {
                <li>
                  <button type="button" (click)="stateSvc.openAuthModal('login')" class="hover:text-burning-flame transition-colors">
                    {{ ft.login }}
                  </button>
                </li>
                <li>
                  <button type="button" (click)="stateSvc.openAuthModal('register')" class="hover:text-burning-flame transition-colors">
                    {{ ft.register }}
                  </button>
                </li>
              }
              @if (stateSvc.hasStaffRole()) {
                <li>
                  <button type="button" (click)="stateSvc.navigate('workspace')" class="hover:text-burning-flame transition-colors">
                    {{ ft.workspace }}
                  </button>
                </li>
              }
            </ul>
          </div>
        </div>

        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-oatmeal">
          <p>&copy; {{ currentYear }} MarketNest. {{ ft.rights }}</p>
          <p>{{ ft.sub }}</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  readonly currentYear = new Date().getFullYear();
}
