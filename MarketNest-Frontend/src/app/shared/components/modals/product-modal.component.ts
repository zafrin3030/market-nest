import { Component, effect, inject, signal } from '@angular/core';
import { MarketStateService } from '../../../core/services/market-state.service';
import { LangService } from '../../../core/services/lang.service';
import { IconComponent } from '../icon/icon.component';
import { ProductArtworkComponent } from '../product-artwork/product-artwork.component';

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [IconComponent, ProductArtworkComponent],
  template: `
    @if (stateSvc.detailProduct(); as product) {
      @let biz = stateSvc.detailBusiness();
      @let trProd = langSvc.locProduct(product);
      @let activeBranches = getActiveBranches(biz);
      @let variant = getVariant(product);
      @let netMarketplace = variant.marketplacePricePaisa - variant.promoDiscountPaisa;
      @let available = getAvailable(variant);
      @let wished = stateSvc.state().wishlist.includes(product.id);
      @let pm = langSvc.t().productModal;

      <div
        class="fixed inset-0 z-50 bg-transparent flex items-center justify-center p-4"
        (click)="close()"
      >
        <div
          class="bg-white rounded-3xl max-w-3xl w-full overflow-hidden border border-hairline shadow-[0_24px_60px_rgba(0,0,0,0.18)] grid grid-cols-1 md:grid-cols-2"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="trProd.name"
        >
          <!-- Left media -->
          <div class="bg-surface p-8 flex flex-col items-center justify-center relative min-h-[260px]">
            <span class="absolute top-5 left-5 text-xs font-medium text-ink-muted">
              {{ trProd.badgeText || langSvc.locBadge(product.type) }}
            </span>
            <button
              type="button"
              (click)="stateSvc.toggleWish(product.id)"
              [attr.aria-label]="pm.toggleWish"
              class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white border border-hairline flex items-center justify-center text-ink-muted hover:text-tomato transition-colors"
            >
              <app-icon
                name="heart"
                [iconClass]="'w-4 h-4 ' + (wished ? 'text-tomato' : '')"
                [filled]="wished"
              />
            </button>

            @if (product.useGeneratedImage) {
              <img
                [src]="product.useGeneratedImage"
                [alt]="trProd.name"
                referrerpolicy="no-referrer"
                class="w-56 h-56 object-contain rounded-2xl mix-blend-multiply"
              />
            } @else {
              <app-product-artwork [artwork]="product.artwork" svgClass="w-48 h-48" />
            }
          </div>

          <!-- Right purchase module -->
          <div class="p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-xs text-forest font-semibold">
                    {{ biz ? langSvc.locBizName(biz.name) : pm.verifiedVendor }} · {{ langSvc.locCategory(product.category) }}
                  </p>
                  <h2 class="font-display font-bold text-2xl text-ink mt-1 leading-tight">
                    {{ trProd.name }}
                  </h2>
                </div>
                <button
                  type="button"
                  (click)="close()"
                  [attr.aria-label]="pm.close"
                  class="text-ink-muted hover:text-ink p-1 -mr-1"
                >
                  <app-icon name="x" iconClass="w-5 h-5" />
                </button>
              </div>

              <div class="flex items-center gap-2 mt-2 text-xs text-ink-muted tabular-nums">
                <span class="inline-flex items-center gap-1">
                  <app-icon name="star" iconClass="w-3.5 h-3.5 text-burning-flame" [filled]="true" />
                  <strong class="text-ink">{{ langSvc.fmtNum(product.rating.toFixed(1)) }}</strong>
                  ({{ langSvc.fmtNum(product.reviewCount) }} {{ pm.reviews }})
                </span>
                <span aria-hidden="true">·</span>
                <span>{{ pm.sku }} {{ variant.sku }}</span>
              </div>

              <p class="mt-3 text-sm text-ink-muted leading-relaxed">
                {{ trProd.shortDesc }}
              </p>

              <!-- Variant selector -->
              <div class="mt-4">
                <p class="text-xs font-semibold text-ink mb-2">{{ pm.chooseVariant }}</p>
                <div class="flex flex-wrap gap-2">
                  @for (v of product.variants; track v.id) {
                    <button
                      type="button"
                      (click)="selectVariant(v.id)"
                      [class]="'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ' + (v.id === variant.id ? 'bg-forest text-white border-forest' : 'bg-white text-ink border-hairline hover:border-forest')"
                    >
                      {{ langSvc.locVariant(v.label) }}
                    </button>
                  }
                </div>
              </div>

              <!-- Branch selector -->
              @if (activeBranches.length > 0) {
                <div class="mt-4">
                  <p class="text-xs font-semibold text-ink mb-2 flex items-center gap-1.5">
                    <app-icon name="map-pin" iconClass="w-3.5 h-3.5 text-forest" />
                    <span>{{ pm.selectBranch }}</span>
                  </p>
                  <div class="flex flex-wrap gap-2">
                    @for (loc of activeBranches; track loc.id) {
                      <button
                        type="button"
                        (click)="locationId.set(loc.id)"
                        [class]="'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ' + (loc.id === locationId() ? 'bg-forest text-white border-forest' : 'bg-white text-ink border-hairline hover:border-forest')"
                      >
                        {{ langSvc.locBranch(loc.name) }}
                      </button>
                    }
                  </div>
                </div>
              }

              <div class="mt-4 pt-3 border-t border-hairline space-y-1.5 text-xs text-ink-muted tabular-nums">
                <div class="flex items-center justify-between">
                  <span>{{ pm.availableStock }}</span>
                  <span [class]="available > 5 ? 'text-forest font-semibold' : 'text-truffle-trouble font-semibold'">
                    {{ product.type === 'DIGITAL' ? pm.instantDigital : langSvc.fmtNum(available) + ' ' + pm.units + ' (' + langSvc.fmtNum(variant.reservedQty) + ' ' + pm.reserved + ')' }}
                  </span>
                </div>
                @if (product.type === 'PHYSICAL') {
                  <div class="flex items-center justify-between">
                    <span>{{ pm.lotExpiry }}</span>
                    <span>{{ variant.lotCode }} · {{ langSvc.fmtNum(variant.expiryDate) }}</span>
                  </div>
                }
                <div class="flex items-center justify-between">
                  <span>{{ pm.posPrice }}</span>
                  <span>{{ langSvc.fmtPrice(variant.posPricePaisa) }} ({{ pm.zeroFee }})</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>{{ pm.returnWindow }}</span>
                  <span>{{ langSvc.fmtNum(product.returnWindowDays) }} {{ pm.daysFromDelivery }}</span>
                </div>
              </div>

              @if (trProd.complianceNote) {
                <div class="mt-3 p-3 rounded-xl bg-surface text-xs text-ink-muted flex items-start gap-2">
                  <app-icon name="shield-check" iconClass="w-4 h-4 text-forest shrink-0 mt-0.5" />
                  <span>{{ trProd.complianceNote }}</span>
                </div>
              }
            </div>

            <div class="pt-4 border-t border-hairline">
              <div class="flex items-baseline justify-between mb-3">
                <div class="flex items-baseline gap-2 tabular-nums">
                  <span class="font-display font-bold text-2xl text-ink">
                    {{ langSvc.fmtPrice(netMarketplace) }}
                  </span>
                  @if (variant.compareAtPaisa && variant.compareAtPaisa > netMarketplace) {
                    <span class="text-sm text-ink-muted line-through">
                      {{ langSvc.fmtPrice(variant.compareAtPaisa) }}
                    </span>
                  }
                </div>
                <span class="text-[11px] text-ink-muted">
                  {{ product.taxPct > 0 ? '+' + langSvc.fmtNum(product.taxPct) + '% ' + pm.vat : pm.zeroVat }}
                </span>
              </div>

              <div class="flex items-center gap-3">
                <div class="inline-flex items-center border border-hairline rounded-full">
                  <button
                    type="button"
                    [attr.aria-label]="pm.decQty"
                    (click)="decQty()"
                    class="w-10 h-10 flex items-center justify-center text-ink hover:text-forest"
                  >
                    <app-icon name="minus" iconClass="w-4 h-4" />
                  </button>
                  <span class="w-8 text-center text-sm font-semibold tabular-nums">{{ langSvc.fmtNum(qty()) }}</span>
                  <button
                    type="button"
                    [attr.aria-label]="pm.incQty"
                    (click)="incQty(available)"
                    class="w-10 h-10 flex items-center justify-center text-ink hover:text-forest"
                  >
                    <app-icon name="plus" iconClass="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  [disabled]="available === 0"
                  (click)="addToCart(product, variant.id)"
                  class="flex-1 h-10 rounded-full bg-lime-fresh hover:bg-lime-hover disabled:bg-surface disabled:text-ink-muted text-forest-deep font-display font-bold text-sm transition-colors"
                >
                  {{ available === 0 ? pm.outOfStock : pm.addToCart }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProductModalComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly variantId = signal<string>('');
  readonly locationId = signal<string>('');
  readonly qty = signal<number>(1);

  constructor() {
    effect(() => {
      const product = this.stateSvc.detailProduct();
      const biz = this.stateSvc.detailBusiness();
      const selectedAreaName = this.stateSvc.selectedArea()?.name;
      if (product) {
        this.variantId.set(product.variants[0].id);
        this.qty.set(1);
        const activeBranches = this.getActiveBranches(biz);
        const areaMatch = selectedAreaName
          ? activeBranches.find((b) => b.area.toLowerCase() === selectedAreaName.toLowerCase())
          : undefined;
        this.locationId.set(areaMatch?.id || activeBranches[0]?.id || '');
      }
    });
  }

  getActiveBranches(biz: ReturnType<typeof this.stateSvc.detailBusiness>) {
    return biz?.locations.filter((l) => l.active) || [];
  }

  getVariant(product: NonNullable<ReturnType<typeof this.stateSvc.detailProduct>>) {
    return product.variants.find((v) => v.id === this.variantId()) || product.variants[0];
  }

  getAvailable(variant: { stockQty: number; reservedQty: number }) {
    return Math.max(0, variant.stockQty - variant.reservedQty);
  }

  selectVariant(id: string): void {
    this.variantId.set(id);
    this.qty.set(1);
  }

  decQty(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  incQty(max: number): void {
    this.qty.update((q) => Math.min(Math.max(1, max), q + 1));
  }

  addToCart(product: NonNullable<ReturnType<typeof this.stateSvc.detailProduct>>, variantId: string): void {
    this.stateSvc.addToCart(product, variantId, this.qty(), this.locationId() || undefined);
    this.close();
  }

  close(): void {
    this.stateSvc.detailProduct.set(null);
  }
}
