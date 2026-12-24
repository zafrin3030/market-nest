import { Component, computed, inject } from '@angular/core';
import type { Business, Product } from '../../core/models/domain';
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
    @let items = saved();

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 class="font-display font-bold text-3xl text-ink tracking-tight">
            {{ wl.title }}
          </h1>
          <p class="mt-1 text-sm text-ink-muted">
            {{ langSvc.fmtNum(items.length) }} {{ items.length === 1 ? wl.savedSingular : wl.savedPlural }}
          </p>
        </div>
        <button
          type="button"
          (click)="stateSvc.navigate('shop')"
          class="px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-forest-soft whitespace-nowrap"
        >
          {{ wl.browseCatalog }}
        </button>
      </div>

      @if (items.length === 0) {
        <div class="bg-surface border border-hairline rounded-2xl p-14 text-center">
          <app-icon name="heart" iconClass="w-9 h-9 text-ink-muted mx-auto mb-3 block" />
          <h2 class="font-display font-bold text-lg text-ink">{{ wl.emptyTitle }}</h2>
          <p class="mt-1 text-sm text-ink-muted">{{ wl.emptyDesc }}</p>
          <button
            type="button"
            (click)="stateSvc.navigate('shop')"
            class="mt-5 px-6 py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold"
          >
            {{ wl.startExploring }}
          </button>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (product of items; track product.id) {
            <app-product-card
              [product]="product"
              [business]="bizMap().get(product.businessId)"
              [wished]="true"
              (toggleWish)="stateSvc.toggleWish($event)"
              (openDetail)="stateSvc.detailProduct.set($event)"
              (quickAdd)="onQuickAdd($event)"
            />
          }
        </div>
      }
    </main>
  `,
})
export class WishlistComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly bizMap = computed(() => {
    const mapById = new Map<string, Business>();
    for (const b of this.stateSvc.state().businesses) {
      mapById.set(b.id, b);
    }
    return mapById;
  });

  readonly saved = computed(() => {
    const st = this.stateSvc.state();
    return st.products.filter((p) => st.wishlist.includes(p.id));
  });

  onQuickAdd(ev: { product: Product; variantId: string }): void {
    this.stateSvc.addToCart(ev.product, ev.variantId);
  }
}
