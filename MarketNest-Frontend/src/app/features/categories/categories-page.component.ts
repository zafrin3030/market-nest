import { Component, computed, inject } from '@angular/core';
import type { ProductCategoryDto } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

interface CategoryGroup {
  root: ProductCategoryDto;
  children: ProductCategoryDto[];
}

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let t = langSvc.t();
    @let cp = t.categoriesPage;
    @let cats = stateSvc.categories();
    @let groups = groupedCategories();
    @let status = stateSvc.categoriesStatus();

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
        @if (status === 'loading' || status === 'idle') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (s of [0, 1, 2, 3, 4, 5, 6, 7]; track s) {
              <div class="rounded-2xl border border-oatmeal/70 bg-warm-surface aspect-[4/3] animate-pulse"></div>
            }
          </div>
        } @else if (status === 'error') {
          <div class="rounded-2xl border border-oatmeal bg-white p-10 text-center space-y-3">
            <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h2 class="font-display font-bold text-xl text-blue-fantastic">
              {{ t.states.errorCategoriesTitle }}
            </h2>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadCategories()"
              class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
            >
              <span>{{ t.states.retry }}</span>
            </button>
          </div>
        } @else if (cats.length === 0) {
          <div class="rounded-2xl border border-oatmeal bg-white p-10 text-center space-y-2">
            <h2 class="font-display font-bold text-xl text-blue-fantastic">
              {{ t.states.emptyCategoriesTitle }}
            </h2>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">
              {{ t.states.emptyCategoriesDesc }}
            </p>
          </div>
        } @else {
          <div class="space-y-10">
            @for (group of groups; track group.root.id) {
              <div class="rounded-2xl bg-white border border-oatmeal p-5 sm:p-6 space-y-5">
                <button
                  type="button"
                  (click)="openCategory(group.root)"
                  class="gg-card-elevate group relative w-full rounded-2xl overflow-hidden text-left bg-blue-fantastic border border-oatmeal/70 flex items-center justify-between gap-4 p-5 sm:p-6 min-h-[112px]"
                >
                  @if (group.root.imageUrl) {
                    <img
                      [src]="group.root.imageUrl"
                      [alt]="group.root.name"
                      referrerpolicy="no-referrer"
                      class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  }
                  <div
                    class="absolute inset-0"
                    style="background: linear-gradient(90deg, rgba(27,38,50,0.92) 0%, rgba(27,38,50,0.55) 100%)"
                  ></div>
                  <div class="relative z-10 min-w-0 text-palladian">
                    <h2 class="font-display font-bold text-2xl sm:text-3xl leading-tight truncate">
                      {{ group.root.name }}
                    </h2>
                  </div>
                  <app-icon
                    name="arrow-up-right"
                    iconClass="relative z-10 w-5 h-5 text-burning-flame shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>

                @if (group.children.length > 0) {
                  <div class="space-y-3">
                    <p class="text-xs font-semibold uppercase tracking-[0.16em] text-slate-muted">
                      {{ cp.subcategories }}
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      @for (child of group.children; track child.id) {
                        <button
                          type="button"
                          (click)="openCategory(child)"
                          class="gg-card-elevate group relative rounded-2xl overflow-hidden text-left bg-blue-fantastic border border-oatmeal/70 aspect-[4/3]"
                        >
                          @if (child.imageUrl) {
                            <img
                              [src]="child.imageUrl"
                              [alt]="child.name"
                              referrerpolicy="no-referrer"
                              class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          }
                          <div
                            class="absolute inset-0"
                            style="background: linear-gradient(180deg, rgba(27,38,50,0.08) 22%, rgba(27,38,50,0.88) 100%)"
                          ></div>
                          <div class="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2 text-palladian">
                            <h3 class="font-display font-bold text-base sm:text-lg leading-tight">
                              {{ child.name }}
                            </h3>
                            <app-icon
                              name="arrow-up-right"
                              iconClass="w-4 h-4 text-burning-flame shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </div>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }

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

  readonly groupedCategories = computed<CategoryGroup[]>(() => {
    const active = this.stateSvc.categories().filter((c) => c.active !== false);
    const byOrderThenName = (a: ProductCategoryDto, b: ProductCategoryDto): number => {
      const orderDiff =
        (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);
      if (orderDiff !== 0) return orderDiff;
      return a.name.localeCompare(b.name);
    };

    const activeIds = new Set(active.map((c) => c.id));
    const roots: ProductCategoryDto[] = [];
    const childrenByParent = new Map<number, ProductCategoryDto[]>();

    for (const cat of active) {
      if (cat.parentId == null || cat.parentId === cat.id || !activeIds.has(cat.parentId)) {
        roots.push(cat);
      } else {
        const list = childrenByParent.get(cat.parentId) ?? [];
        list.push(cat);
        childrenByParent.set(cat.parentId, list);
      }
    }

    roots.sort(byOrderThenName);

    return roots.map((root) => ({
      root,
      children: (childrenByParent.get(root.id) ?? []).sort(byOrderThenName),
    }));
  });

  openCategory(cat: ProductCategoryDto): void {
    this.stateSvc.selectCategoryAndOpenShop(cat.slug);
  }
}
