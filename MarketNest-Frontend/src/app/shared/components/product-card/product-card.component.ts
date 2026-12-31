import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import type { Business, Product } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { getCategoryVisual } from '../../utils/category-visuals';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let trProd = getLocalizedProduct();
    @let vis = getVisual();
    @let shopName = business?.name || businessName;
    @let cat = langSvc.t().catalog;

    @if (viewMode === 'list') {
      <article class="group bg-white border border-oatmeal/80 hover:border-blue-fantastic/40 rounded-2xl p-4 flex flex-col sm:flex-row gap-5 transition-all duration-200 hover:shadow-[0_14px_30px_-16px_rgba(27,38,50,0.22)]">
        <button
          type="button"
          (click)="openDetail.emit(product)"
          class="relative w-full sm:w-48 h-44 sm:h-36 shrink-0 rounded-xl overflow-hidden flex items-center justify-center text-left"
          [style.background]="vis.softSurface"
          [attr.aria-label]="trProd.name"
        >
          <div
            class="absolute inset-0 opacity-60"
            style="background: radial-gradient(circle at 80% 20%, rgba(255,177,98,0.22) 0%, rgba(255,177,98,0) 65%)"
          ></div>
          <div class="relative z-10 w-16 h-16 rounded-2xl bg-white/70 border border-oatmeal/60 flex items-center justify-center text-blue-fantastic transition-transform duration-300 group-hover:scale-105">
            <app-icon [name]="vis.icon" iconClass="w-8 h-8" [strokeWidth]="1.7" />
          </div>
          @if (product.status) {
            <span class="absolute top-2.5 left-2.5 text-[10px] font-semibold tracking-wide text-abyssal/75">
              {{ langSvc.locStatus(product.status) }}
            </span>
          }
        </button>

        <div class="flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                @if (shopName || categoryName) {
                  <p class="text-[12px] text-slate-muted truncate mb-1">
                    @if (shopName) {
                      <span class="font-medium text-blue-fantastic">{{ shopName }}</span>
                    }
                    @if (shopName && categoryName) {
                      <span aria-hidden="true" class="mx-1.5 text-oatmeal">·</span>
                    }
                    @if (categoryName) {
                      <span>{{ categoryName }}</span>
                    }
                  </p>
                }
                <button
                  type="button"
                  (click)="openDetail.emit(product)"
                  class="text-left w-full"
                >
                  <h3 class="font-display font-semibold text-lg text-abyssal leading-snug group-hover:text-truffle-trouble transition-colors line-clamp-1">
                    {{ trProd.name }}
                  </h3>
                </button>
              </div>
              <button
                type="button"
                (click)="onWishClick($event)"
                [attr.aria-label]="wished ? pc.removeWish + ': ' + trProd.name : pc.addWish + ': ' + trProd.name"
                [class]="'w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ' + (wished ? 'border-truffle-trouble/40 bg-amber-soft text-truffle-trouble' : 'border-oatmeal/70 text-slate-muted hover:border-truffle-trouble hover:text-truffle-trouble')"
              >
                <app-icon name="heart" iconClass="w-4 h-4" [filled]="wished" />
              </button>
            </div>
            @if (trProd.shortDesc) {
              <p class="mt-1.5 text-sm text-slate-muted line-clamp-2 leading-relaxed">
                {{ trProd.shortDesc }}
              </p>
            }
          </div>

          <div class="flex items-center justify-between gap-4 pt-3 border-t border-oatmeal/60">
            <span class="text-sm font-medium text-slate-muted tabular-nums">
              {{ langSvc.t().states.priceUnavailable }}
            </span>
            <button
              type="button"
              (click)="quickAdd.emit(product)"
              class="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="plus" iconClass="w-3.5 h-3.5" [strokeWidth]="2.4" />
              <span>{{ cat.addToCart }}</span>
            </button>
          </div>
        </div>
      </article>
    } @else {
      <article class="group bg-white border border-oatmeal/80 hover:border-blue-fantastic/45 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(27,38,50,0.24)]">
        <!-- Media Showcase -->
        <div
          class="relative aspect-[4/3] overflow-hidden"
          [style.background]="vis.softSurface"
        >
          <div
            class="absolute inset-0 opacity-70 pointer-events-none"
            style="background: radial-gradient(circle at 82% 18%, rgba(255,177,98,0.26) 0%, rgba(255,177,98,0) 64%)"
          ></div>

          <button
            type="button"
            (click)="openDetail.emit(product)"
            class="relative z-10 w-full h-full flex items-center justify-center"
            [attr.aria-label]="trProd.name"
          >
            <div class="w-18 h-18 rounded-2xl bg-white/75 border border-oatmeal/60 flex items-center justify-center text-blue-fantastic transition-transform duration-300 group-hover:scale-105 shadow-[0_8px_24px_-12px_rgba(27,38,50,0.18)]">
              <app-icon [name]="vis.icon" iconClass="w-9 h-9" [strokeWidth]="1.6" />
            </div>
          </button>

          @if (product.status) {
            <span class="absolute top-3 left-3.5 z-20 text-[11px] font-medium text-abyssal/70 tracking-wide pointer-events-none">
              {{ langSvc.locStatus(product.status) }}
            </span>
          }

          <button
            type="button"
            (click)="onWishClick($event)"
            [attr.aria-label]="wished ? pc.removeWish + ': ' + trProd.name : pc.addWish + ': ' + trProd.name"
            [class]="'absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center transition-colors ' + (wished ? 'text-truffle-trouble' : 'text-slate-muted hover:text-truffle-trouble')"
          >
            <app-icon name="heart" iconClass="w-4 h-4" [filled]="wished" />
          </button>
        </div>

        <!-- Card Body -->
        <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            @if (shopName || categoryName) {
              <p class="text-[11.5px] text-slate-muted truncate mb-1">
                @if (shopName) {
                  <span class="font-medium text-blue-fantastic">{{ shopName }}</span>
                }
                @if (shopName && categoryName) {
                  <span aria-hidden="true" class="mx-1.5 text-oatmeal">·</span>
                }
                @if (categoryName) {
                  <span>{{ categoryName }}</span>
                }
              </p>
            }

            <button
              type="button"
              (click)="openDetail.emit(product)"
              class="text-left w-full"
            >
              <h3 class="font-display font-semibold text-[15px] sm:text-base text-abyssal leading-snug group-hover:text-truffle-trouble transition-colors line-clamp-2 min-h-[2.6em]">
                {{ trProd.name }}
              </h3>
            </button>

            @if (trProd.shortDesc) {
              <p class="mt-1 text-xs text-slate-muted line-clamp-1">
                {{ trProd.shortDesc }}
              </p>
            }
          </div>

          <div class="flex items-center justify-between gap-2 pt-3 border-t border-oatmeal/60">
            <span class="text-xs font-medium text-slate-muted tabular-nums truncate">
              {{ langSvc.t().states.priceUnavailable }}
            </span>

            <button
              type="button"
              (click)="quickAdd.emit(product)"
              class="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="plus" iconClass="w-3.5 h-3.5" [strokeWidth]="2.4" />
              <span>{{ pc.cart }}</span>
            </button>
          </div>
        </div>
      </article>
    }
  `,
})
export class ProductCardComponent {
  readonly langSvc = inject(LangService);

  @Input({ required: true }) product!: Product;
  @Input() business?: Business;
  @Input() businessName?: string;
  @Input() categoryName?: string;
  @Input() wished = false;
  @Input() compact = false;
  @Input() viewMode: 'grid' | 'list' = 'grid';

  @Output() toggleWish = new EventEmitter<string>();
  @Output() openDetail = new EventEmitter<Product>();
  @Output() quickAdd = new EventEmitter<Product>();

  get pc() {
    return this.langSvc.t().productCard;
  }

  getLocalizedProduct() {
    return this.langSvc.locProduct(this.product);
  }

  getVisual() {
    return getCategoryVisual(
      this.categoryName || this.product.name,
      this.product.slug,
      this.product.categoryId
    );
  }

  onWishClick(e: Event): void {
    e.stopPropagation();
    this.toggleWish.emit(this.product.slug);
  }
}
