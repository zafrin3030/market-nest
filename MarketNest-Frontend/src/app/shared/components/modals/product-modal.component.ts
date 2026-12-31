import { Component, ElementRef, HostListener, ViewChild, effect, inject, signal } from '@angular/core';
import { MarketStateService } from '../../../core/services/market-state.service';
import { LangService } from '../../../core/services/lang.service';
import { getCategoryVisual } from '../../utils/category-visuals';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (stateSvc.detailProductNotFound()) {
      <div class="fixed inset-0 z-50 bg-transparent pointer-events-none flex items-center justify-center p-4">
        <div
          #dialogCard
          class="pointer-events-auto bg-[#FCF9F4] rounded-3xl max-w-md w-full p-8 text-center space-y-4 border border-[#E7DFD2] shadow-[0_28px_72px_rgba(27,38,50,0.22)]"
          role="dialog"
          aria-modal="false"
        >
          <div class="w-12 h-12 mx-auto rounded-2xl bg-warm-surface text-truffle-trouble flex items-center justify-center">
            <app-icon name="alert-circle" iconClass="w-6 h-6" />
          </div>
          <h2 class="font-display font-bold text-lg text-abyssal">
            {{ langSvc.lang() === 'bn' ? 'পণ্যটি পাওয়া যায়নি' : 'Product not found' }}
          </h2>
          <p class="text-sm text-slate-muted">
            {{ langSvc.lang() === 'bn' ? 'এটি মুছে ফেলা হয়েছে অথবা এর দোকান আর সক্রিয় নেই।' : 'It may have been removed or its shop is no longer active.' }}
          </p>
          <button
            type="button"
            (click)="close()"
            class="px-6 py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal font-display font-bold text-sm transition-colors"
          >
            {{ langSvc.lang() === 'bn' ? 'পণ্যে ফিরুন' : 'Back to products' }}
          </button>
        </div>
      </div>
    } @else if (stateSvc.detailProduct(); as product) {
      @let biz = stateSvc.detailBusiness();
      @let trProd = langSvc.locProduct(product);
      @let catName = stateSvc.getCategoryName(product.subcategoryId || product.categoryId);
      @let vis = getVisual(catName || product.name, product.slug, product.categoryId);
      @let wished = stateSvc.state().wishlist.includes(product.slug);
      @let pm = langSvc.t().productModal;

      <!-- Transparent backdrop & pointer-events-none so the page behind stays completely visible and scrollable -->
      <div class="fixed inset-0 z-50 bg-transparent pointer-events-none flex items-center justify-center p-4">
        <div
          #dialogCard
          class="pointer-events-auto bg-[#FCF9F4] rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-y-auto border border-[#DFD6C7] shadow-[0_32px_80px_rgba(27,38,50,0.24)] grid grid-cols-1 md:grid-cols-2"
          role="dialog"
          aria-modal="false"
          [attr.aria-label]="trProd.name"
        >
          <!-- Left Visual Showcase -->
          <div
            class="relative p-8 flex flex-col items-center justify-center min-h-[250px]"
            [style.background]="vis.softWash"
          >
            <button
              type="button"
              (click)="stateSvc.toggleWish(product.slug)"
              [attr.aria-label]="pm.toggleWish"
              [class]="'absolute top-4 right-4 w-9 h-9 rounded-full bg-white border border-[#E7DFD2] shadow-sm flex items-center justify-center transition-colors ' + (wished ? 'text-truffle-trouble' : 'text-slate-muted hover:text-truffle-trouble')"
            >
              <app-icon name="heart" iconClass="w-4 h-4" [filled]="wished" />
            </button>

            <div
              class="w-36 h-36 rounded-full blur-[2px]"
              [style.background]="vis.blobColor"
            ></div>
            <div
              class="absolute w-24 h-24 rounded-3xl border border-white/80 shadow-[0_14px_32px_-12px_rgba(27,38,50,0.22)] flex items-center justify-center"
              [style.background]="vis.iconBg"
              [style.color]="vis.iconColor"
            >
              <app-icon [name]="vis.icon" iconClass="w-12 h-12" [strokeWidth]="1.5" />
            </div>
          </div>

          <!-- Right Details -->
          <div class="p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  @if (biz || catName) {
                    <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D9822B] truncate mb-1">
                      @if (biz) {
                        {{ biz.name }}
                      }
                      @if (biz && catName) {
                        <span aria-hidden="true" class="mx-1.5 text-oatmeal">·</span>
                      }
                      @if (catName) {
                        <span>{{ catName }}</span>
                      }
                    </p>
                  }
                  <h2 class="font-display font-bold text-2xl text-abyssal leading-tight">
                    {{ trProd.name }}
                  </h2>
                </div>
                <button
                  type="button"
                  (click)="close()"
                  [attr.aria-label]="pm.close"
                  class="w-8 h-8 rounded-full border border-[#DFD6C7] bg-white hover:border-abyssal text-slate-muted hover:text-abyssal flex items-center justify-center shrink-0 transition-colors"
                >
                  <app-icon name="x" iconClass="w-4 h-4" />
                </button>
              </div>

              @if (trProd.shortDesc) {
                <p class="mt-4 text-sm text-slate-muted leading-relaxed">
                  {{ trProd.shortDesc }}
                </p>
              }
            </div>

            <div class="pt-4 border-t border-[#E7DFD2]">
              <div class="flex items-baseline justify-between mb-4">
                <span class="text-base font-semibold text-abyssal/80 tabular-nums">
                  {{ langSvc.t().states.priceUnavailable }}
                </span>
              </div>

              <div class="flex items-center gap-3">
                <div class="inline-flex items-center bg-white border border-[#DFD6C7] rounded-full">
                  <button
                    type="button"
                    [attr.aria-label]="pm.decQty"
                    (click)="decQty()"
                    class="w-10 h-10 flex items-center justify-center text-abyssal hover:text-truffle-trouble transition-colors"
                  >
                    <app-icon name="minus" iconClass="w-4 h-4" />
                  </button>
                  <span class="w-8 text-center text-sm font-semibold tabular-nums">{{ langSvc.fmtNum(qty()) }}</span>
                  <button
                    type="button"
                    [attr.aria-label]="pm.incQty"
                    (click)="incQty()"
                    class="w-10 h-10 flex items-center justify-center text-abyssal hover:text-truffle-trouble transition-colors"
                  >
                    <app-icon name="plus" iconClass="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  (click)="addToCart(product)"
                  class="flex-1 h-10 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <app-icon name="shopping-bag" iconClass="w-4 h-4" />
                  <span>{{ pm.addToCart }}</span>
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

  @ViewChild('dialogCard') dialogCardRef?: ElementRef<HTMLElement>;

  readonly qty = signal<number>(1);
  private openedAt = 0;

  constructor() {
    effect(() => {
      if (this.stateSvc.detailProduct() || this.stateSvc.detailProductNotFound()) {
        this.qty.set(1);
        this.openedAt = Date.now();
      }
    });
  }

  getVisual(name: string, slug: string, seed: number) {
    return getCategoryVisual(name, slug, seed);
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

  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(event: MouseEvent): void {
    if (!this.stateSvc.detailProduct() && !this.stateSvc.detailProductNotFound()) return;
    if (Date.now() - this.openedAt < 120) return;
    const card = this.dialogCardRef?.nativeElement;
    if (card && !card.contains(event.target as Node)) {
      this.close();
    }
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
