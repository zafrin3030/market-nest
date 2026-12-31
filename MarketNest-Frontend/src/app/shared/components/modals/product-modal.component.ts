import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { MarketStateService } from '../../../core/services/market-state.service';
import { LangService } from '../../../core/services/lang.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (stateSvc.detailProductNotFound()) {
      <div class="fixed inset-0 z-50 bg-abyssal/60 backdrop-blur-sm flex items-center justify-center p-4" (click)="close()">
        <div class="bg-white rounded-3xl max-w-md w-full p-8 text-center space-y-4 border border-hairline shadow-[0_24px_60px_rgba(0,0,0,0.28)]" (click)="$event.stopPropagation()" role="dialog" aria-modal="true">
          <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
            <app-icon name="alert-circle" iconClass="w-6 h-6" />
          </div>
          <h2 class="font-display font-bold text-lg text-ink">
            {{ langSvc.lang() === 'bn' ? 'পণ্যটি পাওয়া যায়নি' : 'Product not found' }}
          </h2>
          <p class="text-sm text-ink-muted">
            {{ langSvc.lang() === 'bn' ? 'এটি মুছে ফেলা হয়েছে অথবা এর দোকান আর সক্রিয় নেই।' : 'It may have been removed or its shop is no longer active.' }}
          </p>
          <button type="button" (click)="close()"
            class="px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-sm">
            {{ langSvc.lang() === 'bn' ? 'পণ্যে ফিরুন' : 'Back to products' }}
          </button>
        </div>
      </div>
    } @else if (stateSvc.detailProduct(); as product) {
      @let biz = stateSvc.detailBusiness();
      @let trProd = langSvc.locProduct(product);
      @let wished = stateSvc.state().wishlist.includes(product.slug);
      @let pm = langSvc.t().productModal;
      @let lang = langSvc.lang();

      <div
        class="fixed inset-0 z-50 bg-abyssal/60 backdrop-blur-sm flex items-center justify-center p-4"
        (click)="close()"
      >
        <div
          class="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-hairline shadow-[0_24px_60px_rgba(0,0,0,0.28)] grid grid-cols-1 md:grid-cols-2"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="trProd.name"
        >
          <!-- Left media placeholder (ProductDto has no imageUrl yet) -->
          <div class="bg-surface p-8 flex flex-col items-center justify-center relative min-h-[260px]">
            @if (product.status) {
              <span class="absolute top-5 left-5 text-xs font-medium text-ink-muted">
                {{ langSvc.locStatus(product.status) }}
              </span>
            }
            <button
              type="button"
              (click)="stateSvc.toggleWish(product.slug)"
              [attr.aria-label]="pm.toggleWish"
              class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white border border-hairline flex items-center justify-center text-ink-muted hover:text-tomato transition-colors"
            >
              <app-icon
                name="heart"
                [iconClass]="'w-4 h-4 ' + (wished ? 'text-tomato' : '')"
                [filled]="wished"
              />
            </button>

            <div class="w-40 h-40 rounded-2xl bg-white/70 border border-hairline/60 flex items-center justify-center text-ink-muted/45">
              <app-icon name="package" iconClass="w-16 h-16" />
            </div>
          </div>

          <!-- Right details module -->
          <div class="p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-xs text-forest font-semibold font-mono">
                    @if (biz) {
                      {{ langSvc.locBizName(biz.name) }} ·
                    }
                    {{ product.slug }}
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

              @if (trProd.shortDesc) {
                <p class="mt-3 text-sm text-ink-muted leading-relaxed">
                  {{ trProd.shortDesc }}
                </p>
              }

              <div class="mt-4 pt-3 border-t border-hairline space-y-1.5 text-xs text-ink-muted">
                @if (product.status) {
                  <div class="flex items-center justify-between">
                    <span>{{ lang === 'bn' ? 'অবস্থা' : 'Status' }}</span>
                    <span class="font-semibold text-ink">{{ langSvc.locStatus(product.status) }}</span>
                  </div>
                }
                @if (product.inventoryTrackingMode) {
                  <div class="flex items-center justify-between">
                    <span>{{ lang === 'bn' ? 'ইনভেন্টরি ট্র্যাকিং' : 'Inventory mode' }}</span>
                    <span class="font-mono text-ink">{{ product.inventoryTrackingMode }}</span>
                  </div>
                }
                @if (product.complianceStatus) {
                  <div class="flex items-center justify-between">
                    <span>{{ lang === 'bn' ? 'কমপ্লায়েন্স' : 'Compliance' }}</span>
                    <span class="font-medium text-ink">{{ langSvc.locStatus(product.complianceStatus) }}</span>
                  </div>
                }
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
                <span class="text-sm font-medium text-ink-muted">
                  {{ langSvc.t().states.priceUnavailable }}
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
                    (click)="incQty()"
                    class="w-10 h-10 flex items-center justify-center text-ink hover:text-forest"
                  >
                    <app-icon name="plus" iconClass="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  (click)="addToCart(product)"
                  class="flex-1 h-10 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep font-display font-bold text-sm transition-colors"
                >
                  {{ pm.addToCart }}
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

  readonly qty = signal<number>(1);

  constructor() {
    effect(() => {
      if (this.stateSvc.detailProduct()) {
        this.qty.set(1);
      }
    });
  }

  decQty(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  incQty(): void {
    this.qty.update((q) => q + 1);
  }

  addToCart(product: NonNullable<ReturnType<typeof this.stateSvc.detailProduct>>): void {
    this.stateSvc.addToCart(product, this.qty());
    this.close();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.stateSvc.detailProduct() || this.stateSvc.detailProductNotFound()) {
      this.close();
    }
  }

  close(): void {
    this.stateSvc.detailProduct.set(null);
    this.stateSvc.detailProductNotFound.set(false);
    this.stateSvc.detailProductError.set(null);
  }
}
