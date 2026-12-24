import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CATEGORIES } from '../../core/data/seed';
import type { Business, CategoryId, Product } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-shop-catalog',
  standalone: true,
  imports: [FormsModule, IconComponent, ProductCardComponent],
  template: `
    @let c = langSvc.t().catalog;
    @let st = stateSvc.state();
    @let selArea = selectedArea();

    @if (mode() === 'vendors') {
      <main class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <h1 class="font-display font-bold text-3xl text-ink tracking-tight">
              {{ c.vendorsTitle }}
            </h1>
            <p class="mt-2 text-sm text-ink-muted max-w-xl">
              @if (selArea) {
                {{ c.vendorsSubArea }} {{ langSvc.locArea(selArea.name) }}, {{ langSvc.locDistrict(selArea.district) }}.
              } @else {
                {{ c.vendorsSubAll }}
              }
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              [ngModel]="st.selectedAreaId"
              (ngModelChange)="onAreaChange($event)"
              [attr.aria-label]="c.filterAreaAria"
              class="px-3.5 py-2 rounded-full border border-hairline bg-white text-xs font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="all">{{ c.allAreas }}</option>
              @for (a of stateSvc.areas; track a.id) {
                <option [value]="a.id">
                  {{ langSvc.locArea(a.name) }}, {{ langSvc.locDistrict(a.district) }}
                </option>
              }
            </select>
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

        @if (eligibleBusinesses().length === 0) {
          <div class="bg-surface border border-hairline rounded-2xl p-12 text-center">
            <h2 class="font-display font-bold text-lg text-ink">{{ c.noVendorsTitle }}</h2>
            <p class="mt-1 text-sm text-ink-muted">{{ c.noVendorsDesc }}</p>
            <button
              type="button"
              (click)="onAreaChange('all')"
              class="mt-4 px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
            >
              {{ c.showAllAreas }}
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            @for (biz of eligibleBusinesses(); track biz.id) {
              @let trBiz = langSvc.locBiz(biz.id, biz);
              <article class="bg-white border border-hairline rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div class="flex items-start justify-between gap-3">
                    <div class="w-11 h-11 rounded-xl bg-surface flex items-center justify-center text-forest shrink-0">
                      <app-icon name="store" iconClass="w-5 h-5" />
                    </div>
                    <span class="text-xs font-medium text-forest">
                      {{ trBiz.district }}
                    </span>
                  </div>
                  <h2 class="mt-4 font-display font-bold text-xl text-ink">
                    {{ trBiz.name }}
                  </h2>
                  <p class="mt-1.5 text-sm text-ink-muted leading-relaxed">
                    {{ trBiz.tagline }}
                  </p>
                  <div class="mt-4 pt-4 border-t border-hairline space-y-2 text-xs text-ink-muted">
                    <p>
                      <span class="text-ink font-medium">{{ c.category }}:</span> {{ trBiz.categoryScope }}
                    </p>
                    <p>
                      <span class="text-ink font-medium">{{ c.minOrder }}:</span>
                      <span class="tabular-nums"> {{ langSvc.fmtPrice(biz.minOrderBdt * 100) }}</span> ·
                      {{ langSvc.fmtNum(productCountFor(biz.id)) }} {{ c.listings }}
                    </p>
                    <p class="flex items-start gap-1.5">
                      <app-icon name="map-pin" iconClass="w-3.5 h-3.5 shrink-0 mt-0.5 text-forest" />
                      <span>{{ formatLocations(biz) }}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="browseBusiness(biz.id)"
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
              {{ langSvc.fmtNum(filtered().length) }} {{ c.listings }}
              @if (selArea) {
                · {{ c.deliveringTo }} {{ langSvc.locArea(selArea.name) }}, {{ langSvc.locDistrict(selArea.district) }}
              } @else {
                · {{ c.acrossAllZones }}
              }
              .
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <select
              [ngModel]="st.selectedAreaId"
              (ngModelChange)="onAreaChange($event)"
              [attr.aria-label]="c.filterAreaAria"
              class="px-3.5 py-2 rounded-full border border-hairline bg-white text-xs font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="all">{{ c.allAreas }}</option>
              @for (a of stateSvc.areas; track a.id) {
                <option [value]="a.id">
                  {{ langSvc.locArea(a.name) }}, {{ langSvc.locDistrict(a.district) }}
                </option>
              }
            </select>

            <select
              [ngModel]="stateSvc.selectedBusinessId()"
              (ngModelChange)="onBusinessChange($event)"
              [attr.aria-label]="c.filterVendorAria"
              class="px-3.5 py-2 rounded-full border border-hairline bg-white text-xs font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="all">{{ c.allVendors }}</option>
              @for (b of eligibleBusinesses(); track b.id) {
                @let trBiz = langSvc.locBiz(b.id, b);
                <option [value]="b.id">{{ trBiz.name }} ({{ trBiz.district }})</option>
              }
            </select>

            <select
              [ngModel]="sortBy()"
              (ngModelChange)="sortBy.set($event)"
              [attr.aria-label]="c.sortAria"
              class="px-3.5 py-2 rounded-full border border-hairline bg-white text-xs font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="popular">{{ c.sortPopular }}</option>
              <option value="price-asc">{{ c.sortLowHigh }}</option>
              <option value="price-desc">{{ c.sortHighLow }}</option>
            </select>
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
            <button
              type="button"
              (click)="onCategoryChange(cat.id)"
              [class]="
                'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' +
                (stateSvc.selectedCategory() === cat.id
                  ? 'bg-forest text-white'
                  : 'bg-surface text-ink-muted hover:bg-surface-alt hover:text-ink')
              "
            >
              {{ langSvc.locCategory(cat.id) }}
            </button>
          }
        </div>

        @if (filtered().length === 0) {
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
            @for (product of filtered(); track product.id) {
              <app-product-card
                [product]="product"
                [business]="bizMap().get(product.businessId)"
                [wished]="st.wishlist.includes(product.id)"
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

  readonly categories = CATEGORIES;
  readonly sortBy = signal<'popular' | 'price-asc' | 'price-desc'>('popular');

  readonly mode = toSignal(
    this.route.data.pipe(map((d): 'shop' | 'vendors' => (d['mode'] === 'vendors' ? 'vendors' : 'shop'))),
    { initialValue: (this.route.snapshot.data['mode'] === 'vendors' ? 'vendors' : 'shop') as 'shop' | 'vendors' }
  );

  readonly selectedArea = computed(() => {
    const id = this.stateSvc.state().selectedAreaId;
    return this.stateSvc.areas.find((a) => a.id === id);
  });

  readonly eligibleBusinesses = computed(() => {
    const st = this.stateSvc.state();
    return st.selectedAreaId === 'all'
      ? st.businesses
      : st.businesses.filter((b) => b.serviceAreaIds.includes(st.selectedAreaId));
  });

  readonly bizMap = computed(() => {
    const mapById = new Map<string, Business>();
    for (const b of this.stateSvc.state().businesses) {
      mapById.set(b.id, b);
    }
    return mapById;
  });

  readonly filtered = computed(() => {
    const st = this.stateSvc.state();
    const eligibleIds = new Set(this.eligibleBusinesses().map((b) => b.id));
    const selCat = this.stateSvc.selectedCategory();
    const selBiz = this.stateSvc.selectedBusinessId();
    const query = this.stateSvc.searchQuery().trim().toLowerCase();
    const sort = this.sortBy();
    const mapById = this.bizMap();

    return st.products
      .filter((p) => eligibleIds.has(p.businessId))
      .filter((p) => (selCat === 'all' ? true : p.category === selCat))
      .filter((p) => (selBiz === 'all' ? true : p.businessId === selBiz))
      .filter((p) => {
        if (!query) return true;
        const trProd = this.langSvc.locProduct(p);
        return (
          p.name.toLowerCase().includes(query) ||
          trProd.name.toLowerCase().includes(query) ||
          p.shortDesc.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (mapById.get(p.businessId)?.name.toLowerCase().includes(query) ?? false)
        );
      })
      .sort((a, b) => {
        const priceA = a.variants[0].marketplacePricePaisa - a.variants[0].promoDiscountPaisa;
        const priceB = b.variants[0].marketplacePricePaisa - b.variants[0].promoDiscountPaisa;
        if (sort === 'price-asc') return priceA - priceB;
        if (sort === 'price-desc') return priceB - priceA;
        return b.reviewCount - a.reviewCount;
      });
  });

  productCountFor(bizId: string): number {
    return this.stateSvc.state().products.filter((p) => p.businessId === bizId).length;
  }

  formatLocations(biz: Business): string {
    return biz.locations
      .map((l) => `${this.langSvc.locBranch(l.name)} (${this.langSvc.locArea(l.area)})`)
      .join(' · ');
  }

  onAreaChange(areaId: string): void {
    this.stateSvc.setArea(areaId);
    this.stateSvc.selectedBusinessId.set('all');
  }

  onCategoryChange(cat: CategoryId): void {
    this.stateSvc.selectedCategory.set(cat);
  }

  onBusinessChange(id: string | 'all'): void {
    this.stateSvc.selectedBusinessId.set(id);
  }

  browseBusiness(bizId: string): void {
    this.stateSvc.selectedBusinessId.set(bizId);
    this.stateSvc.navigate('shop');
  }

  resetFilters(): void {
    this.stateSvc.selectedCategory.set('all');
    this.stateSvc.selectedBusinessId.set('all');
    this.stateSvc.setArea('all');
    this.stateSvc.searchQuery.set('');
  }

  onQuickAdd(ev: { product: Product; variantId: string }): void {
    this.stateSvc.addToCart(ev.product, ev.variantId);
  }
}
