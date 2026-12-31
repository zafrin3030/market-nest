import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import type { Business, Product } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { TiltCardDirective } from '../../directives/tilt-card.directive';
import { getCategoryVisual } from '../../utils/category-visuals';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [IconComponent, TiltCardDirective],
  template: `
    @let trProd = getLocalizedProduct();
    @let vis = getVisual();
    @let shopName = business?.name || businessName;
    @let cat = langSvc.t().catalog;

    @if (viewMode === 'list') {
      <article
        appTiltCard
        [tiltMax]="2.5"
        class="group rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] hover:border-burning-flame/70 p-3.5 flex flex-col sm:flex-row gap-5 overflow-hidden"
      >
        <div class="mn-tilt-shine" aria-hidden="true"></div>

        <button
          type="button"
          (click)="openDetail.emit(product)"
          class="relative w-full sm:w-44 h-40 sm:h-36 shrink-0 rounded-[14px] overflow-hidden flex items-center justify-center"
          [style.background]="vis.softWash"
          [attr.aria-label]="trProd.name"
        >
          <div
            class="w-24 h-24 rounded-full blur-[1px] transition-transform duration-500 group-hover:scale-110"
            [style.background]="vis.blobColor"
          ></div>
          <span
            class="absolute w-14 h-14 rounded-2xl border border-white/80 shadow-[0_8px_20px_-8px_rgba(27,38,50,0.18)] flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
            [style.background]="vis.iconBg"
            [style.color]="vis.iconColor"
          >
            <app-icon [name]="vis.icon" iconClass="w-7 h-7" [strokeWidth]="1.65" />
          </span>
        </button>

        <div class="flex-1 min-w-0 flex flex-col justify-between gap-3 py-1 pr-1">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              @if (shopName) {
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D9822B] truncate mb-1">
                  {{ shopName }}
                </p>
              }
              <button type="button" (click)="openDetail.emit(product)" class="text-left w-full">
                <h3 class="font-display font-bold text-lg text-abyssal leading-snug group-hover:text-truffle-trouble transition-colors line-clamp-1">
                  {{ trProd.name }}
                </h3>
              </button>
              @if (trProd.shortDesc) {
                <p class="mt-1 text-xs text-slate-muted line-clamp-2 leading-relaxed">
                  {{ trProd.shortDesc }}
                </p>
              }
            </div>

            <button
              type="button"
              (click)="onWishClick($event)"
              [attr.aria-label]="wished ? pc.removeWish + ': ' + trProd.name : pc.addWish + ': ' + trProd.name"
              [class]="'w-9 h-9 rounded-full border bg-white flex items-center justify-center shrink-0 transition-colors ' + (wished ? 'border-truffle-trouble/40 text-truffle-trouble' : 'border-[#E7DFD2] text-slate-muted hover:border-truffle-trouble hover:text-truffle-trouble')"
            >
              <app-icon name="heart" iconClass="w-4 h-4" [filled]="wished" />
            </button>
          </div>

          <div class="flex items-center justify-between gap-4 pt-2.5">
            <span class="text-sm font-medium text-slate-muted tabular-nums">
              {{ langSvc.t().states.priceUnavailable }}
            </span>
            <button
              type="button"
              (click)="quickAdd.emit(product)"
              class="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="shopping-bag" iconClass="w-3.5 h-3.5" [strokeWidth]="2" />
              <span>{{ cat.addToCart }}</span>
            </button>
          </div>
        </div>
      </article>
    } @else {
      <article
        appTiltCard
        [tiltMax]="4"
        class="group rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] hover:border-burning-flame/75 p-3 flex flex-col justify-between overflow-hidden"
      >
        <div class="mn-tilt-shine" aria-hidden="true"></div>

        <div>
          <!-- Image / Visual Showcase -->
          <div
            class="relative aspect-[4/3] rounded-[14px] overflow-hidden"
            [style.background]="vis.softWash"
          >
            <button
              type="button"
              (click)="openDetail.emit(product)"
              class="w-full h-full flex items-center justify-center"
              [attr.aria-label]="trProd.name"
            >
              <div
                class="w-28 h-28 rounded-full blur-[1px] transition-transform duration-500 group-hover:scale-110"
                [style.background]="vis.blobColor"
              ></div>
              <span
                class="absolute w-16 h-16 rounded-2xl border border-white/80 shadow-[0_10px_24px_-10px_rgba(27,38,50,0.2)] flex items-center justify-center transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-105"
                [style.background]="vis.iconBg"
                [style.color]="vis.iconColor"
              >
                <app-icon [name]="vis.icon" iconClass="w-8 h-8" [strokeWidth]="1.6" />
              </span>
            </button>

            <button
              type="button"
              (click)="onWishClick($event)"
              [attr.aria-label]="wished ? pc.removeWish + ': ' + trProd.name : pc.addWish + ': ' + trProd.name"
              [class]="'absolute top-2.5 right-2.5 z-10 w-8.5 h-8.5 rounded-full bg-white/95 hover:bg-white shadow-[0_4px_12px_-4px_rgba(27,38,50,0.18)] flex items-center justify-center transition-colors ' + (wished ? 'text-truffle-trouble' : 'text-slate-muted hover:text-truffle-trouble')"
            >
              <app-icon name="heart" iconClass="w-4 h-4" [filled]="wished" />
            </button>
          </div>

          <!-- Text Metadata (NO status/compliance labels shown to customers) -->
          <div class="px-1 pt-3.5 pb-2">
            @if (shopName) {
              <p class="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#D9822B] truncate mb-1">
                {{ shopName }}
              </p>
            }

            <button type="button" (click)="openDetail.emit(product)" class="text-left w-full">
              <h3 class="font-display font-bold text-[15px] text-abyssal leading-snug group-hover:text-truffle-trouble transition-colors line-clamp-2 min-h-[2.5em]">
                {{ trProd.name }}
              </h3>
            </button>

            @if (trProd.shortDesc) {
              <p class="mt-0.5 text-[11.5px] text-slate-muted line-clamp-1">
                {{ trProd.shortDesc }}
              </p>
            }

            <p class="mt-2.5 text-sm font-semibold text-abyssal/75 tabular-nums">
              {{ langSvc.t().states.priceUnavailable }}
            </p>
          </div>
        </div>

        <!-- Full-Width Add to Cart Pill Button -->
        <button
          type="button"
          (click)="quickAdd.emit(product)"
          class="mt-2 w-full h-10 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors duration-200 whitespace-nowrap"
        >
          <app-icon name="shopping-bag" iconClass="w-3.5 h-3.5" [strokeWidth]="2" />
          <span>{{ cat.addToCart }}</span>
        </button>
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
