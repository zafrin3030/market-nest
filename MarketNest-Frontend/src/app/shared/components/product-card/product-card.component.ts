import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import type { Business, Product } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { IconComponent } from '../icon/icon.component';
import { ProductArtworkComponent } from '../product-artwork/product-artwork.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [IconComponent, ProductArtworkComponent],
  template: `
    <article class="group bg-white border border-hairline rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/30 hover:shadow-sm">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2 min-h-[20px]">
          <span class="text-[11px] font-medium text-ink-muted tracking-wide truncate">
            {{ trProd.badgeText || (available > 0 ? pc.inStock : pc.outOfStock) }}
          </span>
          <button
            type="button"
            (click)="onWishClick($event)"
            [attr.aria-label]="wished ? pc.removeWish + ': ' + trProd.name : pc.addWish + ': ' + trProd.name"
            class="text-ink-muted hover:text-tomato transition-colors p-1 -mr-1 shrink-0"
          >
            <app-icon
              name="heart"
              [iconClass]="'w-4 h-4 ' + (wished ? 'text-tomato' : '')"
              [filled]="wished"
            />
          </button>
        </div>

        <button
          type="button"
          (click)="openDetail.emit(product)"
          [class]="'w-full flex items-center justify-center rounded-xl bg-white overflow-hidden mb-3 ' + (compact ? 'h-32' : 'h-36 sm:h-40')"
        >
          @if (product.useGeneratedImage) {
            <img
              [src]="product.useGeneratedImage"
              [alt]="trProd.name"
              referrerpolicy="no-referrer"
              class="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
          } @else {
            <app-product-artwork
              [artwork]="product.artwork"
              [svgClass]="(compact ? 'w-24 h-24' : 'w-28 h-28') + ' transition-transform duration-200 group-hover:scale-105'"
            />
          }
        </button>

        <button
          type="button"
          (click)="openDetail.emit(product)"
          class="text-left w-full"
        >
          <h3 class="font-display font-semibold text-sm text-ink leading-snug group-hover:text-forest transition-colors line-clamp-1">
            {{ trProd.name }}
          </h3>
        </button>

        <div class="flex items-center justify-between gap-2 mt-1 text-xs text-ink-muted">
          <span class="truncate">
            {{ langSvc.locVariant(defaultVariant.label) }}@if (business) { · {{ langSvc.locBizName(business.name).split(' ')[0] }}}
          </span>
          <span class="inline-flex items-center gap-1 shrink-0 tabular-nums">
            <app-icon name="star" iconClass="w-3 h-3 text-burning-flame" [filled]="true" />
            <span class="text-ink font-medium">{{ langSvc.fmtNum(product.rating.toFixed(1)) }}</span>
            <span class="hidden sm:inline">({{ langSvc.fmtNum(product.reviewCount) }})</span>
          </span>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-hairline/70">
        <div class="flex items-baseline gap-1.5 min-w-0">
          <span class="font-display font-bold text-base text-ink tabular-nums">
            {{ langSvc.fmtPrice(netPrice) }}
          </span>
          @if (defaultVariant.compareAtPaisa && defaultVariant.compareAtPaisa > netPrice) {
            <span class="text-xs text-ink-muted line-through tabular-nums truncate">
              {{ langSvc.fmtPrice(defaultVariant.compareAtPaisa) }}
            </span>
          }
        </div>

        <button
          type="button"
          [disabled]="available === 0"
          (click)="quickAdd.emit({ product, variantId: defaultVariant.id })"
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-lime-fresh hover:bg-lime-hover disabled:bg-surface disabled:text-ink-muted text-forest-deep text-xs font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <app-icon name="plus" iconClass="w-3.5 h-3.5" [strokeWidth]="2.5" />
          <span>{{ pc.cart }}</span>
        </button>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly langSvc = inject(LangService);

  @Input({ required: true }) product!: Product;
  @Input() business?: Business;
  @Input() wished = false;
  @Input() compact = false;

  @Output() toggleWish = new EventEmitter<string>();
  @Output() openDetail = new EventEmitter<Product>();
  @Output() quickAdd = new EventEmitter<{ product: Product; variantId: string }>();

  get pc() {
    return this.langSvc.t().productCard;
  }

  get trProd() {
    return this.langSvc.locProduct(this.product);
  }

  get defaultVariant() {
    return this.product.variants[0];
  }

  get netPrice() {
    return this.defaultVariant.marketplacePricePaisa - this.defaultVariant.promoDiscountPaisa;
  }

  get available() {
    return Math.max(0, this.defaultVariant.stockQty - this.defaultVariant.reservedQty);
  }

  onWishClick(e: Event): void {
    e.stopPropagation();
    this.toggleWish.emit(this.product.id);
  }
}
