import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import type { Business, Product } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <article class="group bg-white border border-hairline rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/30 hover:shadow-sm">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2 min-h-[20px]">
          <span class="text-[11px] font-medium text-ink-muted tracking-wide truncate">
            {{ trProd.badgeText || (product.status ? langSvc.locStatus(product.status) : '') }}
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
          [class]="'w-full flex items-center justify-center rounded-xl bg-surface overflow-hidden mb-3 ' + (compact ? 'h-32' : 'h-36 sm:h-40')"
        >
          <app-icon
            name="package"
            iconClass="w-12 h-12 text-ink-muted/45 transition-transform duration-200 group-hover:scale-105"
          />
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

        <div class="flex items-center justify-between gap-2 mt-1 text-xs text-ink-muted min-h-[18px]">
          @if (trProd.shortDesc) {
            <span class="truncate">{{ trProd.shortDesc }}</span>
          } @else if (business) {
            <span class="truncate">{{ langSvc.locBizName(business.name) }}</span>
          } @else {
            <span class="truncate font-mono text-[11px]">{{ product.slug }}</span>
          }
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-hairline/70">
        <div class="min-w-0">
          <span class="text-xs font-medium text-ink-muted">
            {{ langSvc.t().states.priceUnavailable }}
          </span>
        </div>

        <button
          type="button"
          (click)="quickAdd.emit(product)"
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold transition-colors whitespace-nowrap shrink-0"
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
  @Output() quickAdd = new EventEmitter<Product>();

  get pc() {
    return this.langSvc.t().productCard;
  }

  get trProd() {
    return this.langSvc.locProduct(this.product);
  }

  onWishClick(e: Event): void {
    e.stopPropagation();
    this.toggleWish.emit(this.product.slug);
  }
}
