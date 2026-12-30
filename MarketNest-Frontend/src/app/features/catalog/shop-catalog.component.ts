import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import type { BusinessDto, ProductDto } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-shop-catalog',
  standalone: true,
  imports: [IconComponent, ProductCardComponent],
  template: `
    @let t = langSvc.t();
    @let c = t.catalog;
    @let st = stateSvc.state();
    @let bizStatus = stateSvc.businessesStatus();
    @let prodStatus = stateSvc.productsStatus();
    @let categories = stateSvc.categories();
    @let visibleProducts = filtered();

    @if (mode() === 'vendors') {
      <main class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <h1 class="font-display font-bold text-3xl text-ink tracking-tight">
              {{ c.vendorsTitle }}
            </h1>
            <p class="mt-2 text-sm text-ink-muted max-w-xl">
              {{ c.vendorsSubAll }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            @if (st.user) {
              <button
                type="button"
                (click)="stateSvc.openAuthModal('apply')"
                class="px-5 py-2 rounded-full bg-forest hover:bg-forest-soft text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {{ c.applyBusiness }}
              </button>
            }
          </div>
        </div>

        @if (bizStatus === 'loading' || bizStatus === 'idle') {
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (s of [0, 1, 2]; track s) {
              <div class="bg-white border border-hairline rounded-2xl p-6 space-y-4 animate-pulse">
                <div class="w-11 h-11 rounded-xl bg-surface"></div>
                <div class="h-5 w-2/3 rounded bg-surface"></div>
                <div class="h-3 w-full rounded bg-surface"></div>
              </div>
            }
          </div>
        } @else if (bizStatus === 'error') {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center space-y-3">
            <div class="w-11 h-11 mx-auto rounded-full bg-white text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h2 class="font-display font-bold text-lg text-ink">
              {{ t.states.errorShopsTitle }}
            </h2>
            <p class="text-sm text-ink-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadBusinesses()"
              class="mt-2 px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
            >
              {{ t.states.retry }}
            </button>
          </div>
        } @else if (st.businesses.length === 0) {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center space-y-2">
            <h2 class="font-display font-bold text-lg text-ink">
              {{ t.states.emptyShopsTitle }}
            </h2>
            <p class="text-sm text-ink-muted max-w-lg mx-auto">
              {{ t.states.emptyShopsDesc }}
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (biz of st.businesses; track biz.name) {
              <article class="bg-white border border-hairline rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div class="flex items-start justify-between gap-3">
                    <div class="w-11 h-11 rounded-xl bg-surface flex items-center justify-center text-forest shrink-0 overflow-hidden">
                      @if (biz.logoUrl) {
                        <img
                          [src]="biz.logoUrl"
                          [alt]="biz.name"
                          referrerpolicy="no-referrer"
                          class="w-full h-full object-cover"
                        />
                      } @else {
                        <span class="font-display font-bold text-base">
                          {{ biz.name ? biz.name.charAt(0).toUpperCase() : '' }}
                        </span>
                      }
                    </div>
                    @if (biz.businessStatus || biz.approvalStatus) {
                      @if (biz.businessStatus === 'INACTIVE') {
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-soft text-truffle-trouble text-[10px] font-bold">
                          {{ c.pendingApproval }}
                        </span>
                      } @else {
                        <span class="text-xs font-medium text-forest">
                          {{ langSvc.locStatus(biz.businessStatus || biz.approvalStatus || '') }}
                        </span>
                      }
                    }
                  </div>
                  <h2 class="mt-4 font-display font-bold text-xl text-ink">
                    {{ biz.name }}
                  </h2>
                  @if (biz.description) {
                    <p class="mt-1.5 text-sm text-ink-muted leading-relaxed">
                      {{ biz.description }}
                    </p>
                  }
                  @if (biz.currencyCode) {
                    <div class="mt-4 pt-4 border-t border-hairline text-xs text-ink-muted">
                      <span>{{ biz.currencyCode }}</span>
                    </div>
                  }
                </div>

                <button
                  type="button"
                  (click)="browseBusiness(biz)"
                  class="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold transition-colors"
                >
                  <span>{{ c.browseStorefront }}</span>
                  <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
                </button>
              </article>
            }
          </div>
        }
      </main>
    } @else {
      <main class="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <h1 class="font-display font-bold text-3xl text-ink tracking-tight">
              {{ c.catalogTitle }}
            </h1>
            <p class="mt-1 text-sm text-ink-muted">
              {{ langSvc.fmtNum(visibleProducts.length) }} {{ c.listings }} · {{ c.acrossAllZones }}.
            </p>
          </div>
        </div>

        <!-- Category Filter Strip -->
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            (click)="onCategoryChange('all')"
            [class]="
              'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' +
              (stateSvc.selectedCategory() === 'all'
                ? 'bg-forest text-white'
                : 'bg-surface text-ink-muted hover:bg-surface-alt hover:text-ink')
            "
          >
            {{ langSvc.locCategory('all') }}
          </button>
          @for (cat of categories; track cat.id) {
            @if (cat.active !== false) {
              <button
                type="button"
                (click)="onCategoryChange(cat.slug)"
                [class]="
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' +
                  (stateSvc.selectedCategory() === cat.slug
                    ? 'bg-forest text-white'
                    : 'bg-surface text-ink-muted hover:bg-surface-alt hover:text-ink')
                "
              >
                {{ cat.name }}
              </button>
            }
          }
        </div>

        @if (prodStatus === 'loading' || prodStatus === 'idle') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (s of [0, 1, 2, 3]; track s) {
              <div class="bg-white border border-hairline rounded-2xl overflow-hidden animate-pulse">
                <div class="aspect-square bg-surface"></div>
                <div class="p-4 space-y-2">
                  <div class="h-3 w-1/2 rounded bg-surface"></div>
                  <div class="h-4 w-3/4 rounded bg-surface"></div>
                </div>
              </div>
            }
          </div>
        } @else if (prodStatus === 'error') {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center space-y-3">
            <div class="w-11 h-11 mx-auto rounded-full bg-white text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h2 class="font-display font-bold text-lg text-ink">
              {{ t.states.errorProductsTitle }}
            </h2>
            <p class="text-sm text-ink-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadProducts()"
              class="mt-2 px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
            >
              {{ t.states.retry }}
            </button>
          </div>
        } @else if (stateSvc.visibleProducts().length === 0) {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center space-y-2">
            <h2 class="font-display font-bold text-lg text-ink">
              {{ t.states.emptyProductsTitle }}
            </h2>
            <p class="text-sm text-ink-muted max-w-lg mx-auto">
              {{ t.states.emptyProductsDesc }}
            </p>
          </div>
        } @else if (visibleProducts.length === 0) {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center">
            <h2 class="font-display font-bold text-lg text-ink">{{ c.noMatchTitle }}</h2>
            <p class="mt-1.5 text-sm text-ink-muted">{{ c.noMatchDesc }}</p>
            <button
              type="button"
              (click)="resetFilters()"
              class="mt-5 px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
            >
              {{ c.resetFilters }}
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (product of visibleProducts; track product.slug) {
              <app-product-card
                [product]="product"
                [wished]="st.wishlist.includes(product.slug)"
                (toggleWish)="stateSvc.toggleWish($event)"
                (openDetail)="stateSvc.detailProduct.set($event)"
                (quickAdd)="onQuickAdd($event)"
              />
            }
          </div>
        }
      </main>
    }
  `,
})
export class ShopCatalogComponent {
  private readonly route = inject(ActivatedRoute);
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly mode = toSignal(
    this.route.data.pipe(map((d): 'shop' | 'vendors' => (d['mode'] === 'vendors' ? 'vendors' : 'shop'))),
    { initialValue: (this.route.snapshot.data['mode'] === 'vendors' ? 'vendors' : 'shop') as 'shop' | 'vendors' }
  );

  readonly filtered = computed<ProductDto[]>(() => {
    const query = this.stateSvc.searchQuery().trim().toLowerCase();
    const selectedSlug = this.stateSvc.selectedCategory();
    const selectedCatId =
      selectedSlug && selectedSlug !== 'all'
        ? this.stateSvc.categories().find((c) => c.slug === selectedSlug)?.id
        : undefined;

    return this.stateSvc
      .visibleProducts()
      .filter((p) => {
        if (selectedSlug && selectedSlug !== 'all') {
          if (selectedCatId === undefined) return false;
          if (p.categoryId !== selectedCatId && p.subcategoryId !== selectedCatId) {
            return false;
          }
        }
        if (!query) return true;
        return (
          p.name.toLowerCase().includes(query) ||
          p.slug.toLowerCase().includes(query) ||
          (p.description?.toLowerCase().includes(query) ?? false) ||
          (p.status?.toLowerCase().includes(query) ?? false)
        );
      });
  });

  onCategoryChange(catSlug: string): void {
    this.stateSvc.selectedCategory.set(catSlug);
  }

  browseBusiness(biz: BusinessDto): void {
    this.stateSvc.selectedBusinessId.set(biz.name);
    this.stateSvc.navigate('shop');
  }

  resetFilters(): void {
    this.stateSvc.selectedCategory.set('all');
    this.stateSvc.selectedBusinessId.set('all');
    this.stateSvc.setArea('all');
    this.stateSvc.searchQuery.set('');
  }

  onQuickAdd(product: ProductDto): void {
    this.stateSvc.addToCart(product, 1);
  }
}
