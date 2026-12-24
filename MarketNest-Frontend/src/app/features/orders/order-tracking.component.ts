import { Component, inject } from '@angular/core';
import type { CustomerOrder } from '../../core/models/domain';
import { getReturnWindowStatus } from '../../core/utils/finance';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

const ORDER_STEPS: CustomerOrder['status'][] = [
  'CONFIRMED',
  'ACCEPTED',
  'PICKING',
  'PACKED',
  'DISPATCHED',
  'DELIVERED',
];

@Component({
  selector: 'app-order-tracking',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let oText = langSvc.t().orders;
    @let orders = stateSvc.myOrders();

    <main class="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 class="font-display font-bold text-3xl text-ink tracking-tight">
            {{ oText.title }}
          </h1>
          <p class="mt-1 text-sm text-ink-muted">{{ oText.subtitle }}</p>
        </div>
        <button
          type="button"
          (click)="stateSvc.navigate('shop')"
          class="px-5 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-forest-soft transition-colors whitespace-nowrap"
        >
          {{ oText.continueShopping }}
        </button>
      </div>

      @if (orders.length === 0) {
        <div class="bg-surface border border-hairline rounded-2xl p-12 text-center">
          <app-icon name="package" iconClass="w-8 h-8 text-ink-muted mx-auto mb-3 block" />
          <h2 class="font-display font-bold text-lg text-ink">{{ oText.emptyTitle }}</h2>
          <p class="mt-1 text-sm text-ink-muted">{{ oText.emptyDesc }}</p>
        </div>
      } @else {
        <div class="space-y-5">
          @for (order of orders; track order.id) {
            @let currentIdx = stepIndex(order.status);
            @let retStatus = returnStatusFor(order);

            <article class="bg-white border border-hairline rounded-2xl p-6 space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
                <div>
                  <div class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span class="font-mono font-semibold text-ink">{{ langSvc.fmtNum(order.id) }}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {{ langSvc.locBizName(order.businessName) }}
                      @if (order.locationName) {
                        ({{ langSvc.locBranch(order.locationName) }})
                      }
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{{ langSvc.locStatus(order.channel) }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ langSvc.locStatus(order.paymentMethod) }}</span>
                  </div>
                  <p class="text-xs text-ink-muted mt-1">
                    {{ oText.placed }} {{ langSvc.locDate(order.placedAt) }}
                    @if (order.fulfilmentType === 'PICKUP') {
                      · {{ oText.pickupCode }}: {{ langSvc.fmtNum(order.pickupCode || '') }}
                    } @else {
                      · {{ langSvc.locArea(order.deliveryArea) }}
                    }
                  </p>
                </div>

                <div class="text-left sm:text-right tabular-nums">
                  <p class="font-display font-bold text-lg text-ink">
                    {{ langSvc.fmtPrice(order.totalPaisa, true) }}
                  </p>
                  <p class="text-xs font-medium text-forest">{{ langSvc.locStatus(order.status) }}</p>
                </div>
              </div>

              <!-- State machine progress -->
              <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
                @for (st of steps; track st; let idx = $index) {
                  @let done = idx <= currentIdx;
                  <div class="space-y-1.5">
                    <div [class]="'h-1.5 rounded-full ' + (done ? 'bg-forest' : 'bg-surface-alt')"></div>
                    <div class="flex items-center gap-1 text-[10px] font-medium text-ink-muted">
                      @if (done) {
                        <app-icon name="check" iconClass="w-3 h-3 text-forest shrink-0" />
                      }
                      <span [class]="done ? 'text-forest font-semibold' : ''">
                        {{ langSvc.locStatus(st) }}
                      </span>
                    </div>
                  </div>
                }
              </div>

              <!-- Line items -->
              <div class="overflow-x-auto">
                <table class="w-full text-xs">
                  <thead>
                    <tr class="text-left text-ink-muted border-b border-hairline">
                      <th class="py-2 font-medium">{{ oText.item }}</th>
                      <th class="py-2 font-medium">{{ oText.sku }}</th>
                      <th class="py-2 font-medium text-right">{{ oText.qty }}</th>
                      <th class="py-2 font-medium text-right">{{ oText.total }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-hairline/60 tabular-nums">
                    @for (line of order.lines; track line.sku) {
                      <tr>
                        <td class="py-2.5 text-ink font-medium">
                          {{ langSvc.locProductNameById(line.productId, line.productName) }}
                          <span class="text-ink-muted font-normal">({{ langSvc.locVariant(line.variantLabel) }})</span>
                        </td>
                        <td class="py-2.5 font-mono text-ink-muted">{{ line.sku }}</td>
                        <td class="py-2.5 text-right">{{ langSvc.fmtNum(line.quantity) }}</td>
                        <td class="py-2.5 text-right font-semibold">{{ langSvc.fmtPrice(line.lineTotalPaisa, true) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <!-- Footer summary & 7-day return window -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-hairline text-xs">
                <div class="text-ink-muted tabular-nums">
                  {{ oText.coupon }}:
                  {{ order.couponCode ? order.couponCode + ' (-' + langSvc.fmtPrice(order.couponDiscountPaisa) + ')' : oText.none }}
                  ·
                  {{ oText.commission }}:
                  {{
                    order.channel === 'MARKETPLACE'
                      ? langSvc.fmtPrice(order.commissionPaisa, true)
                      : langSvc.fmtPrice(0) + ' (' + oText.nonMarketplace + ')'
                  }}
                </div>

                @if (order.status === 'DELIVERED') {
                  <div class="flex items-center gap-3">
                    @if (order.returnRequested) {
                      <span class="font-semibold text-forest">
                        {{ oText.returnRequested }} ({{ langSvc.locStatus(order.returnStatus || 'Inspection Pending') }})
                      </span>
                    } @else if (retStatus.eligible) {
                      <button
                        type="button"
                        (click)="stateSvc.requestReturn(order.id)"
                        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-forest text-forest hover:bg-forest hover:text-white font-semibold transition-colors"
                      >
                        <app-icon name="rotate-ccw" iconClass="w-3.5 h-3.5" />
                        <span>{{ oText.requestReturn }} ({{ langSvc.fmtNum(retStatus.daysLeft) }}{{ oText.daysLeft }})</span>
                      </button>
                    } @else {
                      <span class="text-ink-muted">
                        {{ oText.returnClosed }} ({{ langSvc.fmtNum(retStatus.daysElapsed) }}{{ oText.sinceDelivery }})
                      </span>
                    }
                  </div>
                }
              </div>
            </article>
          }
        </div>
      }
    </main>
  `,
})
export class OrderTrackingComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);
  readonly steps = ORDER_STEPS;

  stepIndex(status: CustomerOrder['status']): number {
    return ORDER_STEPS.indexOf(status);
  }

  returnStatusFor(order: CustomerOrder) {
    return getReturnWindowStatus(
      order.deliveredAt,
      order.lines[0]?.returnWindowDays ?? 7
    );
  }
}
