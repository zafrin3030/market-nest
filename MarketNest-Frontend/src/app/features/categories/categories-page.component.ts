import { Component, inject } from '@angular/core';
import type { CategoryId } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CATEGORY_CARDS } from '../storefront/storefront.component';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let t = langSvc.t();
    @let cp = t.categoriesPage;

    <main class="bg-palladian text-abyssal min-h-[70vh]">
      <!-- Page Hero Banner -->
      <section class="relative bg-abyssal text-palladian overflow-hidden">
        <div
          class="absolute -top-36 -right-32 w-[460px] h-[460px] rounded-full pointer-events-none opacity-25"
          style="background: radial-gradient(circle, rgba(255,177,98,0.42) 0%, rgba(27,38,50,0) 70%)"
        ></div>
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <button
            type="button"
            (click)="stateSvc.navigate('home')"
            class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-6"
          >
            <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
            <span>{{ cp.backToMarketplace }}</span>
          </button>

          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-3">
            {{ cp.kicker }}
          </p>
          <h1
            class="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] leading-[1.08] text-palladian max-w-3xl"
            style="text-wrap: balance"
          >
            {{ cp.title }}
          </h1>
          <p class="mt-4 text-sm sm:text-base text-palladian/80 leading-relaxed max-w-2xl">
            {{ cp.subtitle }}
          </p>
          <p class="mt-6 pt-5 border-t border-oatmeal/20 text-xs text-oatmeal">
            {{ cp.meta }}
          </p>
        </div>
      </section>

      <!-- Full Categories Grid -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (cat of categoryCards; track cat.id) {
            <button
              type="button"
              (click)="openCategory(cat.targetCategory)"
              class="gg-card-elevate group relative rounded-2xl overflow-hidden text-left bg-blue-fantastic border border-oatmeal/70 aspect-[4/3]"
            >
              <img
                [src]="cat.image"
                [alt]="t.catLabels[cat.id].label"
                referrerpolicy="no-referrer"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                class="absolute inset-0"
                style="background: linear-gradient(180deg, rgba(27,38,50,0.06) 22%, rgba(27,38,50,0.88) 100%)"
              ></div>
              <div class="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-2 text-palladian">
                <div>
                  <h2 class="font-display font-bold text-xl leading-tight">{{ t.catLabels[cat.id].label }}</h2>
                  <p class="text-xs text-palladian/80 mt-1 line-clamp-2">{{ t.catLabels[cat.id].subtitle }}</p>
                </div>
                <app-icon name="arrow-up-right" iconClass="w-4 h-4 text-burning-flame shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </button>
          }
        </div>

        <!-- Bottom Navigation Strip -->
        <div class="mt-14 pt-10 border-t border-oatmeal flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 class="font-display font-bold text-xl text-blue-fantastic">{{ cp.ctaTitle }}</h2>
            <p class="mt-1 text-sm text-slate-muted">{{ cp.ctaDesc }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              (click)="stateSvc.navigate('vendors')"
              class="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-sm transition-colors whitespace-nowrap"
            >
              <span>{{ cp.exploreShops }}</span>
              <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              (click)="stateSvc.navigate('shop')"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-oatmeal hover:border-blue-fantastic text-blue-fantastic font-semibold text-sm bg-white transition-colors whitespace-nowrap"
            >
              <span>{{ cp.viewAllProducts }}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class CategoriesPageComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  readonly categoryCards = CATEGORY_CARDS;

  openCategory(target: CategoryId): void {
    if (target === 'all') this.stateSvc.navigate('shop');
    else this.stateSvc.selectCategoryAndOpenShop(target);
  }
}
