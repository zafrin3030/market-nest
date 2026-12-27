import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Product } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { MarketStateService } from '../../../core/services/market-state.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @if (stateSvc.cartOpen()) {
      @let ct = langSvc.t().cart;
      @let st = stateSvc.state();
      @let lang = langSvc.lang();
      @let currentUserId = st.user?.id || null;

      <div
        class="fixed inset-0 z-50 bg-transparent flex justify-end"
        (click)="stateSvc.cartOpen.set(false)"
      >
        <aside
          class="w-full max-w-lg bg-white h-full flex flex-col border-l border-hairline shadow-[0_0_50px_rgba(0,0,0,0.16)]"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="ct.dialogLabel"
        >
          <div class="px-6 py-4 border-b border-hairline flex items-center justify-between">
            <div>
              <h2 class="font-display font-bold text-lg text-ink">{{ ct.title }}</h2>
              <p class="text-xs text-ink-muted">{{ ct.subtitle }}</p>
            </div>
            <button
              type="button"
              (click)="stateSvc.cartOpen.set(false)"
              [attr.aria-label]="ct.closeAria"
              class="text-ink-muted hover:text-ink p-1.5"
            >
              <app-icon name="x" iconClass="w-5 h-5" />
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            @if (st.cart.length === 0) {
              <div class="py-16 text-center">
                <div class="w-14 h-14 mx-auto rounded-full bg-surface flex items-center justify-center text-ink-muted mb-3">
                  <app-icon name="shopping-bag" iconClass="w-6 h-6" />
                </div>
                <h3 class="font-display font-semibold text-ink">{{ ct.emptyTitle }}</h3>
                <p class="mt-1 text-sm text-ink-muted">{{ ct.emptyDesc }}</p>
              </div>
            } @else {
              @if (!currentUserId) {
                <div class="p-4 rounded-2xl bg-forest/5 border border-forest/20 space-y-2.5">
                  <div class="flex items-start gap-2.5">
                    <app-icon name="lock" iconClass="w-4 h-4 text-forest shrink-0 mt-0.5" />
                    <div class="text-xs leading-relaxed">
                      <p class="font-semibold text-ink">{{ ct.guestTitle }}</p>
                      <p class="text-ink-muted mt-0.5">{{ ct.guestDesc }}</p>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 pl-6">
                    <button
                      type="button"
                      (click)="stateSvc.requireAuthFromCart('login')"
                      class="px-4 py-1.5 rounded-full bg-forest text-white text-xs font-semibold hover:bg-forest-soft transition-colors"
                    >
                      {{ ct.signIn }}
                    </button>
                    <button
                      type="button"
                      (click)="stateSvc.requireAuthFromCart('register')"
                      class="px-4 py-1.5 rounded-full bg-lime-fresh text-forest-deep text-xs font-bold hover:bg-lime-hover transition-colors"
                    >
                      {{ ct.register }}
                    </button>
                  </div>
                </div>
              }

              <!-- Fulfilment & Coupon Options -->
              <div class="p-4 rounded-2xl bg-surface space-y-3">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="fulfilmentType.set('DELIVERY')"
                    [class]="'flex-1 py-2 rounded-full text-xs font-semibold transition-colors ' + (fulfilmentType() === 'DELIVERY' ? 'bg-forest text-white' : 'bg-white text-ink border border-hairline')"
                  >
                    {{ ct.homeDelivery }}
                  </button>
                  <button
                    type="button"
                    (click)="fulfilmentType.set('PICKUP')"
                    [class]="'flex-1 py-2 rounded-full text-xs font-semibold transition-colors ' + (fulfilmentType() === 'PICKUP' ? 'bg-forest text-white' : 'bg-white text-ink border border-hairline')"
                  >
                    {{ ct.branchPickup }}
                  </button>
                </div>

                @if (fulfilmentType() === 'DELIVERY') {
                  <label class="block">
                    <span class="text-[11px] font-medium text-ink-muted block mb-1">{{ ct.streetAddress }}</span>
                    <input
                      type="text"
                      [ngModel]="deliveryAddress()"
                      (ngModelChange)="deliveryAddress.set($event)"
                      [placeholder]="ct.streetPlaceholder"
                      class="w-full px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs text-ink focus:border-forest focus:outline-none"
                    />
                  </label>
                }

                <div class="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    (click)="paymentMethod.set('COD')"
                    [class]="'flex-1 py-1.5 rounded-full text-xs font-medium border transition-colors ' + (paymentMethod() === 'COD' ? 'border-forest text-forest bg-white font-semibold' : 'border-hairline text-ink-muted bg-transparent')"
                  >
                    {{ ct.cod }}
                  </button>
                  <button
                    type="button"
                    (click)="paymentMethod.set('ONLINE')"
                    [class]="'flex-1 py-1.5 rounded-full text-xs font-medium border transition-colors ' + (paymentMethod() === 'ONLINE' ? 'border-forest text-forest bg-white font-semibold' : 'border-hairline text-ink-muted bg-transparent')"
                  >
                    {{ ct.online }}
                  </button>
                </div>

                <!-- Coupon -->
                <div>
                  <div class="flex gap-2">
                    <input
                      type="text"
                      [ngModel]="couponInput()"
                      (ngModelChange)="couponInput.set($event)"
                      [placeholder]="ct.couponPlaceholder"
                      class="flex-1 px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs text-ink placeholder:text-ink-muted focus:border-forest focus:outline-none"
                    />
                    <button
                      type="button"
                      (click)="applyCoupon()"
                      class="px-4 py-1.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-soft transition-colors whitespace-nowrap"
                    >
                      {{ ct.apply }}
                    </button>
                  </div>
                  @if (couponMsg()) {
                    <p class="mt-1.5 text-[11px] text-truffle-trouble font-medium">{{ couponMsg() }}</p>
                  }
                </div>
              </div>

              <!-- Cart Items (keyed by productSlug) -->
              <section class="border border-hairline rounded-2xl p-4 space-y-3 bg-white">
                @for (ci of st.cart; track ci.productSlug) {
                  @let prod = findProduct(ci.productSlug);
                  @let displayName = prod ? langSvc.locProduct(prod).name : ci.productName;
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-xl bg-surface flex items-center justify-center shrink-0 text-ink-muted/50">
                      <app-icon name="package" iconClass="w-5 h-5" />
                    </div>

                    <div class="flex-1 min-w-0">
                      <p class="text-xs font-semibold text-ink truncate">{{ displayName }}</p>
                      <p class="text-[11px] text-ink-muted truncate font-mono">
                        {{ ci.productSlug }} · {{ langSvc.t().states.priceUnavailable }}
                      </p>
                    </div>

                    <div class="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        [attr.aria-label]="ct.decQty"
                        (click)="stateSvc.updateCartQty(ci.productSlug, -1)"
                        class="w-7 h-7 rounded-full border border-hairline flex items-center justify-center text-ink hover:border-forest"
                      >
                        <app-icon name="minus" iconClass="w-3 h-3" />
                      </button>
                      <span class="w-6 text-center text-xs font-semibold tabular-nums">
                        {{ langSvc.fmtNum(ci.quantity) }}
                      </span>
                      <button
                        type="button"
                        [attr.aria-label]="ct.incQty"
                        (click)="stateSvc.updateCartQty(ci.productSlug, 1)"
                        class="w-7 h-7 rounded-full border border-hairline flex items-center justify-center text-ink hover:border-forest"
                      >
                        <app-icon name="plus" iconClass="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        [attr.aria-label]="ct.removeItem"
                        (click)="stateSvc.removeCartItem(ci.productSlug)"
                        class="ml-1 text-ink-muted hover:text-tomato p-1"
                      >
                        <app-icon name="trash-2" iconClass="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                }

                <div class="pt-3 border-t border-hairline text-xs text-ink-muted leading-relaxed">
                  {{
                    lang === 'bn'
                      ? 'মূল্য ও ডেলিভারি তথ্য শীঘ্রই এখানে দেখা যাবে।'
                      : 'Pricing and delivery details will appear here soon.'
                  }}
                </div>
              </section>
            }
          </div>

          @if (st.cart.length > 0) {
            <div class="px-6 py-4 border-t border-hairline bg-white shrink-0">
              <button
                type="button"
                (click)="submitCheckout(currentUserId)"
                class="w-full py-3 rounded-full bg-forest hover:bg-forest-soft text-white font-display font-bold text-xs transition-colors"
              >
                @if (!currentUserId) {
                  {{ ct.signInToCheckout }}
                } @else {
                  {{ lang === 'bn' ? 'অর্ডার নিশ্চিত করুন' : 'Proceed to Checkout' }}
                }
              </button>
            </div>
          }
        </aside>
      </div>
    }
  `,
})
export class CartDrawerComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly fulfilmentType = signal<'DELIVERY' | 'PICKUP'>('DELIVERY');
  readonly paymentMethod = signal<'COD' | 'ONLINE'>('COD');
  readonly deliveryAddress = signal<string>('');
  readonly couponInput = signal<string>('');
  readonly couponMsg = signal<string>('');

  findProduct(slug: string): Product | undefined {
    return this.stateSvc.state().products.find((p) => p.slug === slug);
  }

  applyCoupon(): void {
    const code = this.couponInput().trim();
    if (!code) {
      this.couponMsg.set('');
      return;
    }
    const s = this.langSvc.t().states;
    this.couponMsg.set(`${s.comingSoonTitle} — ${s.comingSoonDesc}`);
  }

  submitCheckout(currentUserId: string | null): void {
    if (!currentUserId) {
      this.stateSvc.requireAuthFromCart('login');
      return;
    }
    this.stateSvc.placeMultipleOrders([{}], {
      address: this.deliveryAddress().trim(),
      fulfilmentType: this.fulfilmentType(),
      paymentMethod: this.paymentMethod(),
    });
  }
}
