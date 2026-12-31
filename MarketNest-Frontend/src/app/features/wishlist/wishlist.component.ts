import { Component, computed, inject } from '@angular/core';
import type { Product } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [IconComponent, ProductCardComponent],
  template: `
    @let wl = langSvc.t().wishlist;
    @let user = stateSvc.state().user;
    @let items = saved();

    <main class="bg-palladian text-abyssal min-h-[70vh]">
      <section class="relative bg-abyssal text-palladian overflow-hidden">
        <div
          class="absolute -top-32 -right-28 w-[420px] h-[420px] rounded-full pointer-events-none opacity-20"
          style="background: radial-gradient(circle, rgba(255,177,98,0.45) 0%, rgba(27,38,50,0) 70%)"
        ></div>
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <button
              type="button"
              (click)="stateSvc.navigate('home')"
              class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-5"
            >
              <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
              <span>{{ langSvc.t().categoriesPage.backToMarketplace }}</span>
            </button>
            <h1 class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-palladian">
              {{ wl.title }}
            </h1>
            <p class="mt-2 text-sm text-palladian/78 tabular-nums">
              {{ langSvc.fmtNum(items.length) }} {{ items.length === 1 ? wl.savedSingular : wl.savedPlural }}
            </p>
          </div>
          <button
            type="button"
            (click)="stateSvc.navigate('shop')"
            class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{{ wl.browseCatalog }}</span>
            <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        @if (!user) {
          <div class="rounded-2xl bg-white border border-oatmeal/80 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div class="flex items-start gap-4">
              <span class="w-11 h-11 rounded-xl bg-warm-surface text-truffle-trouble flex items-center justify-center shrink-0">
                <app-icon name="heart" iconClass="w-5 h-5" />
              </span>
              <div>
                <h2 class="font-display font-bold text-base sm:text-lg text-abyssal">{{ wl.guestTitle }}</h2>
                <p class="mt-1 text-sm text-slate-muted max-w-xl">{{ wl.guestDesc }}</p>
              </div>
            </div>
            <button
              type="button"
              (click)="stateSvc.openAuthModal('login')"
              class="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {{ wl.guestSignIn }}
            </button>
          </div>
        }

        @if (items.length === 0) {
          <div class="bg-white border border-oatmeal/80 rounded-2xl p-12 sm:p-16 text-center space-y-3">
            <div class="w-14 h-14 mx-auto rounded-2xl bg-warm-surface text-truffle-trouble flex items-center justify-center mb-2">
              <app-icon name="heart" iconClass="w-6 h-6" />
            </div>
            <h2 class="font-display font-bold text-xl text-abyssal">{{ wl.emptyTitle }}</h2>
            <p class="text-sm text-slate-muted max-w-md mx-auto">{{ wl.emptyDesc }}</p>
            <div class="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                (click)="stateSvc.navigate('shop')"
                class="px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
              >
                {{ wl.startExploring }}
              </button>
              <button
                type="button"
                (click)="stateSvc.openAllCategories()"
                class="px-6 py-2.5 rounded-full border border-oatmeal hover:border-abyssal text-abyssal text-xs font-semibold transition-colors"
              >
                {{ langSvc.t().categoriesPage.allCategories }}
              </button>
            </div>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (product of items; track product.slug) {
              <app-product-card
                [product]="product"
                [businessName]="stateSvc.getBusinessName(product.businessId)"
                [categoryName]="stateSvc.getCategoryName(product.categoryId)"
                [wished]="true"
                (toggleWish)="stateSvc.toggleWish($event)"
                (openDetail)="stateSvc.detailProduct.set($event)"
                (quickAdd)="onQuickAdd($event)"
              />
            }
          </div>
        }
      </section>
    </main>
  `,
})
export class WishlistComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly saved = computed(() => {
    const st = this.stateSvc.state();
    return this.stateSvc.visibleProducts().filter((p) => st.wishlist.includes(p.slug));
  });

  onQuickAdd(product: Product): void {
    this.stateSvc.addToCart(product, 1);
  }
}
