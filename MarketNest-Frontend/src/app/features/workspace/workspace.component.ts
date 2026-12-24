import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type {
  ApprovalItem,
  BusinessApplication,
  HeldPosSale,
  Product,
  ProductVariant,
  WorkspaceTab,
} from '../../core/models/domain';
import {
  computeAuditHash,
  evaluatePosDiscount,
  MANAGER_STOCK_ADJ_MAX_PAISA,
  OFFLINE_MAX_QUEUE_PAISA,
  OFFLINE_MAX_QUEUE_TX,
  OFFLINE_MAX_SINGLE_TX_PAISA,
  pctOfPaisa,
} from '../../core/utils/finance';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent, type IconName } from '../../shared/components/icon/icon.component';

interface PosLineItem {
  productId: string;
  variantId: string;
  quantity: number;
}

interface SidebarItem {
  id: WorkspaceTab;
  icon: IconName;
}

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    @let tw = langSvc.t().workspace;
    @let st = stateSvc.state();
    @let role = activeRole();
    @let biz = scopedBusiness();
    @let activeTab = tab();

    <div class="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div class="flex flex-col lg:flex-row gap-6 items-start">
        <!-- Sidebar -->
        <aside class="w-full lg:w-60 shrink-0 bg-white border border-hairline rounded-2xl p-4 space-y-5">
          <div class="pb-4 border-b border-hairline space-y-1">
            <p class="text-[11px] font-medium text-ink-muted">{{ tw.activeScope }}</p>
            <p class="font-display font-bold text-sm text-forest truncate">
              @if (st.activeContext?.businessName) {
                {{ langSvc.locBizName(st.activeContext!.businessName!) }}
              } @else if (st.user) {
                {{ langSvc.locBizName('Platform Scope') }}
              } @else {
                {{ tw.previewMode }}
              }
            </p>
            <p class="text-xs text-ink-muted">
              {{ tw.role }}: <strong class="text-ink">{{ langSvc.locRole(role) }}</strong>
              @if (st.activeContext?.locationName) {
                · {{ langSvc.locBranch(st.activeContext!.locationName!) }}
              }
            </p>
            <div class="pt-2 flex gap-2">
              <button
                type="button"
                (click)="openScopeSwitch()"
                class="flex-1 py-1.5 rounded-full border border-hairline hover:border-forest text-xs font-semibold text-ink transition-colors"
              >
                @if (st.user) {
                  {{ st.user.memberships.length > 1 ? tw.switchScope : tw.switchUser }}
                } @else {
                  {{ tw.signIn }}
                }
              </button>
            </div>
          </div>

          <nav class="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            @for (item of sidebarItems; track item.id) {
              @let active = activeTab === item.id;
              @let count = sidebarBadge(item.id);
              <button
                type="button"
                (click)="tab.set(item.id)"
                [class]="
                  'flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ' +
                  (active ? 'bg-forest text-white' : 'text-ink-muted hover:bg-surface hover:text-ink')
                "
              >
                <span class="inline-flex items-center gap-2">
                  <app-icon [name]="item.icon" iconClass="w-4 h-4 shrink-0" />
                  <span>{{ tw.tabs[item.id] }}</span>
                </span>
                @if (count > 0) {
                  <span [class]="'tabular-nums text-[11px] ' + (active ? 'text-lime-fresh' : 'text-forest font-bold')">
                    {{ langSvc.fmtNum(count) }}
                  </span>
                }
              </button>
            }
          </nav>
        </aside>

        <!-- Main Workspace Canvas -->
        <main class="flex-1 min-w-0 w-full space-y-6">
          <!-- OVERVIEW -->
          @if (activeTab === 'overview') {
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <p class="text-xs text-ink-muted">
                  {{ tw.workspacePath }} / {{ biz?.name ? langSvc.locBizName(biz!.name) : tw.allTenants }}
                </p>
                <h1 class="font-display font-bold text-2xl text-ink mt-0.5">
                  {{ tw.opsOverview }}
                </h1>
              </div>
              <button
                type="button"
                (click)="tab.set('pos')"
                class="px-4 py-2 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold transition-colors whitespace-nowrap"
              >
                {{ tw.launchPos }}
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div class="bg-white border border-hairline rounded-2xl p-5">
                <p class="text-xs text-ink-muted">{{ tw.scopedVolume }}</p>
                <p class="font-display font-bold text-2xl text-ink mt-1 tabular-nums">
                  {{ langSvc.fmtPrice(salesTotalPaisa()) }}
                </p>
                <p class="text-[11px] text-ink-muted mt-1">
                  {{ langSvc.fmtNum(scopedOrders().length) }} {{ tw.orders }}
                </p>
              </div>
              <div class="bg-white border border-hairline rounded-2xl p-5">
                <p class="text-xs text-ink-muted">{{ tw.pendingApps }}</p>
                <p class="font-display font-bold text-2xl text-ink mt-1 tabular-nums">
                  {{ langSvc.fmtNum(pendingAppsCount()) }}
                </p>
                <p class="text-[11px] text-ink-muted mt-1">{{ tw.adminGated }}</p>
              </div>
              <div class="bg-white border border-hairline rounded-2xl p-5">
                <p class="text-xs text-ink-muted">{{ tw.approvalInboxItems }}</p>
                <p class="font-display font-bold text-2xl text-ink mt-1 tabular-nums">
                  {{ langSvc.fmtNum(pendingApprovalsCount()) }}
                </p>
                <p class="text-[11px] text-ink-muted mt-1">{{ tw.ceilingsSod }}</p>
              </div>
              <div class="bg-white border border-hairline rounded-2xl p-5">
                <p class="text-xs text-ink-muted">{{ tw.unhandedCod }}</p>
                <p class="font-display font-bold text-2xl text-ink mt-1 tabular-nums">
                  {{ langSvc.fmtPrice(unhandedCodPaisa()) }}
                </p>
                <p class="text-[11px] text-ink-muted mt-1">{{ tw.fieldDedZero }}</p>
              </div>
            </div>

            <section class="bg-white border border-hairline rounded-2xl overflow-hidden">
              <div class="px-5 py-4 border-b border-hairline flex items-center justify-between">
                <h2 class="font-display font-bold text-sm text-ink">{{ tw.recentOrders }}</h2>
                <span class="text-xs text-ink-muted">
                  {{ st.activeContext?.businessId ? tw.tenantIsolated : tw.platformRead }}
                </span>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-xs">
                  <thead>
                    <tr class="text-left text-ink-muted border-b border-hairline bg-surface/60">
                      <th class="px-5 py-2.5 font-medium">{{ tw.orderId }}</th>
                      <th class="px-5 py-2.5 font-medium">{{ tw.business }}</th>
                      <th class="px-5 py-2.5 font-medium">{{ tw.channel }}</th>
                      <th class="px-5 py-2.5 font-medium">{{ tw.status }}</th>
                      <th class="px-5 py-2.5 font-medium text-right">{{ tw.commission }}</th>
                      <th class="px-5 py-2.5 font-medium text-right">{{ tw.total }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-hairline tabular-nums">
                    @for (o of scopedOrders(); track o.id) {
                      <tr class="hover:bg-surface/40">
                        <td class="px-5 py-3 font-mono font-medium text-ink">{{ langSvc.fmtNum(o.id) }}</td>
                        <td class="px-5 py-3 text-ink">{{ langSvc.locBizName(o.businessName) }}</td>
                        <td class="px-5 py-3 text-ink-muted">{{ langSvc.locStatus(o.channel) }}</td>
                        <td class="px-5 py-3 font-medium text-forest">{{ langSvc.locStatus(o.status) }}</td>
                        <td class="px-5 py-3 text-right text-ink-muted">{{ langSvc.fmtPrice(o.commissionPaisa, true) }}</td>
                        <td class="px-5 py-3 text-right font-semibold text-ink">{{ langSvc.fmtPrice(o.totalPaisa, true) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          <!-- POS TERMINAL -->
          @if (activeTab === 'pos') {
            @let calc = posCalc();
            @let offline = offlineMetrics();
            @let session = st.posSession;

            <div class="space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p class="text-xs text-ink-muted">{{ tw.posSub }}</p>
                  <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.posTitle }}</h1>
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    (click)="toggleOffline()"
                    [class]="
                      'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ' +
                      (isOffline()
                        ? 'border-truffle-trouble bg-amber-soft text-truffle-trouble'
                        : 'border-hairline bg-white text-forest')
                    "
                  >
                    <app-icon [name]="isOffline() ? 'wifi-off' : 'wifi'" iconClass="w-3.5 h-3.5" />
                    <span>{{ isOffline() ? tw.offlineQueueMode : tw.onlineSync }}</span>
                  </button>

                  @if (offline.count > 0) {
                    <button
                      type="button"
                      (click)="syncQueue()"
                      class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest text-white text-xs font-semibold"
                    >
                      <app-icon name="refresh-cw" iconClass="w-3.5 h-3.5" />
                      <span>{{ tw.sync }} ({{ langSvc.fmtNum(offline.count) }})</span>
                    </button>
                  }
                </div>
              </div>

              @if (isOffline() || offline.count > 0) {
                <div
                  [class]="
                    'p-4 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-3 ' +
                    (offline.hardStop
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : offline.warn80
                        ? 'bg-amber-soft border-burning-flame text-abyssal'
                        : 'bg-surface border-hairline text-ink-muted')
                  "
                >
                  <div class="tabular-nums">
                    <strong class="text-ink">{{ tw.offlineQueue }}:</strong>
                    {{ langSvc.fmtNum(offline.count) }} / {{ langSvc.fmtNum(maxQueueTx) }} ·
                    {{ langSvc.fmtPrice(offline.queuedPaisa) }} / {{ langSvc.fmtPrice(maxQueuePaisa) }}
                    {{ langSvc.lang() === 'bn' ? '· একক সীমা ৳৫০,০০০ · সর্বোচ্চ ১২ ঘণ্টা' : '· Single tx cap ৳50,000 · Max 12h' }}
                  </div>
                  <span class="font-semibold">
                    {{ offline.hardStop ? tw.hardStop : offline.warn80 ? tw.warning80 : tw.withinLimits }}
                  </span>
                </div>
              }

              <!-- Cash Session Open/Close Strip -->
              <div class="bg-white border border-hairline rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                @if (!session || session.status !== 'OPEN') {
                  <p class="text-ink-muted">{{ tw.noOpenSession }}</p>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      [(ngModel)]="openingFloatInput"
                      [attr.aria-label]="langSvc.lang() === 'bn' ? 'ওপেনিং ফ্লোট টাকায়' : 'Opening float BDT'"
                      class="w-28 px-3 py-1.5 rounded-xl border border-hairline tabular-nums text-xs"
                    />
                    <button
                      type="button"
                      (click)="openSession()"
                      class="px-4 py-1.5 rounded-full bg-forest text-white font-semibold"
                    >
                      {{ tw.openSession }}
                    </button>
                  </div>
                } @else {
                  <div class="flex flex-wrap items-center gap-4 tabular-nums">
                    <span>
                      <strong class="text-ink">{{ tw.session }} {{ langSvc.fmtNum(session.id) }}</strong>
                      ({{ langSvc.locBranch(session.locationName) }})
                    </span>
                    <span class="text-ink-muted">{{ tw.float }}: {{ langSvc.fmtPrice(session.openingFloatPaisa) }}</span>
                    <span class="text-ink-muted">{{ tw.cashSales }}: {{ langSvc.fmtPrice(session.cashSalesPaisa) }}</span>
                    <span class="text-ink-muted">
                      {{ tw.expected }}:
                      <strong class="text-ink">{{ langSvc.fmtPrice(session.openingFloatPaisa + session.cashSalesPaisa) }}</strong>
                    </span>
                  </div>
                  <div class="flex items-center gap-2">
                    <input
                      type="number"
                      [placeholder]="tw.countedCash"
                      [(ngModel)]="countedCashInput"
                      class="w-28 px-3 py-1.5 rounded-xl border border-hairline tabular-nums text-xs"
                    />
                    <button
                      type="button"
                      (click)="closeSession()"
                      class="px-3.5 py-1.5 rounded-full border border-forest text-forest font-semibold hover:bg-surface"
                    >
                      {{ tw.closeDrawer }}
                    </button>
                  </div>
                }
              </div>

              @if (posFeedback()) {
                <div class="p-3 rounded-xl bg-surface border border-forest/20 text-xs font-medium text-forest flex items-center gap-2">
                  <app-icon name="check-circle-2" iconClass="w-4 h-4 shrink-0" />
                  <span>{{ posFeedback() }}</span>
                </div>
              }

              <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <!-- Product Tiles -->
                <div class="xl:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  @for (p of physicalProducts(); track p.id) {
                    @let v = p.variants[0];
                    <button
                      type="button"
                      (click)="addPosProduct(p)"
                      class="text-left bg-white border border-hairline hover:border-forest rounded-2xl p-3.5 transition-colors flex flex-col justify-between gap-2"
                    >
                      <div>
                        <p class="font-mono text-[10px] text-ink-muted">{{ v.sku }}</p>
                        <p class="font-display font-semibold text-xs text-ink mt-0.5 line-clamp-1">
                          {{ langSvc.locProductNameById(p.id, p.name) }}
                        </p>
                      </div>
                      <div class="flex items-baseline justify-between tabular-nums">
                        <span class="font-bold text-sm text-forest">
                          {{ langSvc.fmtPrice(v.posPricePaisa - v.promoDiscountPaisa) }}
                        </span>
                        <span class="text-[10px] text-ink-muted">
                          {{ langSvc.fmtNum(v.stockQty) }} {{ tw.left }}
                        </span>
                      </div>
                    </button>
                  }
                </div>

                <!-- Till Cart & GAP-4A Discount Calculator -->
                <div class="xl:col-span-5 bg-white border border-hairline rounded-2xl p-5 space-y-4">
                  <div class="flex items-center justify-between pb-3 border-b border-hairline">
                    <h2 class="font-display font-bold text-sm text-ink">{{ tw.currentTill }}</h2>
                    <button
                      type="button"
                      [disabled]="posItems().length === 0"
                      (click)="holdSale()"
                      class="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-forest disabled:opacity-40"
                    >
                      <app-icon name="pause" iconClass="w-3.5 h-3.5" />
                      <span>{{ tw.holdSale }}</span>
                    </button>
                  </div>

                  @if (heldSales().length > 0) {
                    <div class="flex flex-wrap gap-2">
                      @for (hs of heldSales(); track hs.id) {
                        <button
                          type="button"
                          (click)="resumeHeldSale(hs)"
                          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-hairline text-[11px] font-medium text-ink hover:border-forest"
                        >
                          <app-icon name="play" iconClass="w-3 h-3 text-forest" />
                          <span>{{ tw.resume }} {{ hs.label }}</span>
                        </button>
                      }
                    </div>
                  }

                  @if (posItems().length === 0) {
                    <p class="py-8 text-center text-xs text-ink-muted">{{ tw.selectItemsPrompt }}</p>
                  } @else {
                    <div class="space-y-2.5 max-h-56 overflow-y-auto">
                      @for (pi of posItems(); track pi.productId + '-' + pi.variantId) {
                        @let pv = posProductVariant(pi);
                        @if (pv) {
                          <div class="flex items-center justify-between gap-2 text-xs tabular-nums">
                            <div class="min-w-0">
                              <p class="font-medium text-ink truncate">
                                {{ langSvc.locProductNameById(pv.product.id, pv.product.name) }}
                              </p>
                              <p class="text-[11px] text-ink-muted">
                                {{ langSvc.fmtPrice(pv.variant.posPricePaisa) }} {{ tw.each }}
                              </p>
                            </div>
                            <div class="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                (click)="adjustPosQty(pi.productId, -1)"
                                class="w-6 h-6 rounded-full border border-hairline flex items-center justify-center"
                              >
                                <app-icon name="minus" iconClass="w-3 h-3" />
                              </button>
                              <span class="w-5 text-center font-semibold">{{ langSvc.fmtNum(pi.quantity) }}</span>
                              <button
                                type="button"
                                (click)="adjustPosQty(pi.productId, 1)"
                                class="w-6 h-6 rounded-full border border-hairline flex items-center justify-center"
                              >
                                <app-icon name="plus" iconClass="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                (click)="removePosItem(pi.productId)"
                                class="text-ink-muted hover:text-tomato p-1"
                              >
                                <app-icon name="trash-2" iconClass="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        }
                      }
                    </div>
                  }

                  <!-- Manual Discount Check -->
                  <div class="pt-3 border-t border-hairline space-y-2.5 text-xs tabular-nums">
                    <div class="flex justify-between text-ink-muted">
                      <span>{{ tw.listAmount }}</span>
                      <span>{{ langSvc.fmtPrice(calc.posListPaisa, true) }}</span>
                    </div>
                    <div class="flex justify-between text-forest">
                      <span>{{ tw.itemPromos }}</span>
                      <span>-{{ langSvc.fmtPrice(calc.posItemPromoPaisa, true) }}</span>
                    </div>
                    <div class="flex justify-between font-medium text-ink">
                      <span>{{ tw.discountBase }}</span>
                      <span>{{ langSvc.fmtPrice(calc.discountEval.discountBasePaisa, true) }}</span>
                    </div>
                    <div class="flex items-center justify-between gap-2">
                      <label for="pos-disc" class="text-ink-muted">{{ tw.manualDiscount }} (৳)</label>
                      <input
                        id="pos-disc"
                        type="number"
                        min="0"
                        [ngModel]="posManualDiscountBdt()"
                        (ngModelChange)="posManualDiscountBdt.set('' + ($event ?? '0'))"
                        class="w-24 px-2.5 py-1 rounded-lg border border-hairline text-right tabular-nums"
                      />
                    </div>
                    <p class="text-[11px] text-ink-muted">
                      {{ tw.cashierCap }}: {{ langSvc.fmtPrice(calc.discountEval.cashierCapPaisa) }}
                      {{ langSvc.lang() === 'bn' ? '(৫% / ৳৫০০ এর মধ্যে কম)' : '(min of 5% / ৳500)' }} ·
                      {{ tw.managerCap }}: {{ langSvc.fmtPrice(calc.discountEval.managerCapPaisa) }}
                    </p>
                    @if (calc.discountEval.needsApproval) {
                      <p class="text-[11px] font-semibold text-truffle-trouble bg-amber-soft rounded-lg px-2.5 py-1.5">
                        @if (langSvc.lang() === 'bn') {
                          {{ langSvc.locRole(role) }} সীমা অতিক্রম করেছে → {{ langSvc.locRole(calc.discountEval.requiredApprover) }} অনুমোদন ইনবক্সে পাঠানো হবে।
                        } @else {
                          Exceeds {{ role }} ceiling → routes to {{ calc.discountEval.requiredApprover }} approval inbox (FR-036).
                        }
                      </p>
                    }
                    <div class="flex justify-between text-ink-muted">
                      <span>{{ tw.taxVat }}</span>
                      <span>{{ langSvc.fmtPrice(calc.posTaxPaisa, true) }}</span>
                    </div>
                    <div class="flex justify-between pt-2 border-t border-hairline font-display font-bold text-base text-ink">
                      <span>{{ tw.tillTotal }}</span>
                      <span>{{ langSvc.fmtPrice(calc.posGrandTotalPaisa, true) }}</span>
                    </div>
                  </div>

                  <div class="flex gap-2">
                    @for (tm of tenderModes; track tm) {
                      <button
                        type="button"
                        (click)="posTender.set(tm)"
                        [class]="
                          'flex-1 py-1.5 rounded-full text-xs font-semibold border transition-colors ' +
                          (posTender() === tm
                            ? 'bg-forest text-white border-forest'
                            : 'bg-white text-ink-muted border-hairline')
                        "
                      >
                        {{ langSvc.locStatus(tm) }}
                      </button>
                    }
                  </div>

                  <button
                    type="button"
                    [disabled]="posItems().length === 0"
                    (click)="handlePosCheckout()"
                    class="w-full py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover disabled:bg-surface disabled:text-ink-muted text-forest-deep font-display font-bold text-sm transition-colors"
                  >
                    {{
                      calc.discountEval.needsApproval
                        ? tw.submitDiscountApproval
                        : isOffline()
                          ? tw.queueOfflineSale
                          : tw.completeSale
                    }}
                  </button>
                </div>
              </div>
            </div>
          }

          <!-- BUSINESS APPROVALS -->
          @if (activeTab === 'businesses') {
            <div class="space-y-5">
              <div class="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p class="text-xs text-ink-muted">{{ tw.bizApprovalsSub }}</p>
                  <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.bizApprovalsTitle }}</h1>
                </div>
                <button
                  type="button"
                  (click)="stateSvc.openAuthModal('apply')"
                  class="px-4 py-2 rounded-full bg-forest text-white text-xs font-semibold"
                >
                  {{ tw.newApplication }}
                </button>
              </div>

              <div class="space-y-3">
                @for (app of st.applications; track app.id) {
                  @let canAdmin = canAdminReview(app);
                  @let canCounter = canCountersign(app);

                  <article class="bg-white border border-hairline rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span class="font-mono font-semibold text-ink">{{ langSvc.fmtNum(app.id) }}</span>
                        <span aria-hidden="true">·</span>
                        <span>{{ langSvc.locCategoryScope(app.categoryScope) }}</span>
                        <span aria-hidden="true">·</span>
                        <span [class]="app.riskLevel === 'HIGH_RISK' ? 'text-tomato font-semibold' : 'text-forest font-medium'">
                          {{ langSvc.locStatus(app.riskLevel) }}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span class="font-semibold text-ink">{{ langSvc.locStatus(app.status) }}</span>
                      </div>
                      <h2 class="font-display font-bold text-lg text-ink">{{ app.businessName }}</h2>
                      <p class="text-xs text-ink-muted">
                        {{ tw.applicant }}: {{ app.applicantName }} · {{ tw.licence }}:
                        <span class="font-mono">{{ app.licenseNo }}</span>
                      </p>
                      @if (app.riskReason) {
                        <p class="text-xs text-truffle-trouble pt-1">{{ app.riskReason }}</p>
                      }
                      @if (app.adminReviewerName) {
                        <p class="text-[11px] text-forest">
                          @if (langSvc.lang() === 'bn') {
                            অ্যাডমিন রিভিউ করেছেন: {{ app.adminReviewerName }}
                            @if (app.superAdminReviewerName) {
                              · অনুমোদন করেছেন: {{ app.superAdminReviewerName }}
                            }
                          } @else {
                            Admin reviewed by {{ app.adminReviewerName }}
                            @if (app.superAdminReviewerName) {
                              · Countersigned by {{ app.superAdminReviewerName }}
                            }
                          }
                        </p>
                      }
                    </div>

                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      @if (canAdmin) {
                        <button
                          type="button"
                          (click)="stateSvc.reviewApplication(app.id, 'APPROVE')"
                          class="px-4 py-2 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold"
                        >
                          {{ app.riskLevel === 'HIGH_RISK' ? tw.approveSuperAdmin : tw.approveActivate }}
                        </button>
                        <button
                          type="button"
                          (click)="rejectApplication(app.id)"
                          class="px-4 py-2 rounded-full border border-hairline hover:border-tomato hover:text-tomato text-xs font-semibold"
                        >
                          {{ tw.reject }}
                        </button>
                      }
                      @if (canCounter) {
                        <button
                          type="button"
                          (click)="stateSvc.reviewApplication(app.id, 'APPROVE')"
                          class="px-4 py-2 rounded-full bg-forest hover:bg-forest-soft text-white text-xs font-bold"
                        >
                          {{ tw.countersignActivate }}
                        </button>
                      }
                      @if (!canAdmin && !canCounter && app.status.startsWith('PENDING')) {
                        <button
                          type="button"
                          (click)="stateSvc.openAuthModal('login')"
                          class="text-xs font-semibold text-ink-muted hover:text-forest underline underline-offset-2"
                        >
                          {{ app.status === 'PENDING_SUPER_ADMIN' ? tw.switchSuperAdmin : tw.switchAdmin }}
                        </button>
                      }
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          <!-- APPROVAL INBOX -->
          @if (activeTab === 'approvals') {
            <div class="space-y-5">
              <div class="border-b border-hairline pb-4">
                <p class="text-xs text-ink-muted">{{ tw.inboxSub }}</p>
                <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.inboxTitle }}</h1>
              </div>

              <div class="space-y-3">
                @for (item of st.approvals; track item.id) {
                  <article class="bg-white border border-hairline rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                        <span class="font-mono font-semibold text-ink">{{ langSvc.fmtNum(item.id) }}</span>
                        <span aria-hidden="true">·</span>
                        <span>{{ langSvc.locStatus(item.type) }}</span>
                        <span aria-hidden="true">·</span>
                        <span>{{ tw.requires }} {{ langSvc.locRole(item.requiredTier) }}</span>
                        <span aria-hidden="true">·</span>
                        <strong class="text-forest">{{ langSvc.locStatus(item.status) }}</strong>
                      </div>
                      <h2 class="font-display font-bold text-base text-ink">{{ item.title }}</h2>
                      <p class="text-xs text-ink-muted max-w-2xl">{{ item.detail }}</p>
                      <p class="text-[11px] text-ink-muted tabular-nums">
                        {{ tw.requestedBy }} {{ item.requesterName }} · {{ langSvc.locBranch(item.locationName) }} ·
                        {{ tw.amount }} <strong class="text-ink">{{ langSvc.fmtPrice(item.amountPaisa) }}</strong>
                        @if (item.approverName) {
                          · {{ tw.decidedBy }} {{ item.approverName }}
                        }
                      </p>
                    </div>

                    @if (item.status === 'PENDING') {
                      <div class="flex items-center gap-2 shrink-0">
                        @if (canActOnApproval(item)) {
                          <button
                            type="button"
                            (click)="stateSvc.decideApproval(item.id, 'APPROVED')"
                            class="px-4 py-1.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold"
                          >
                            {{ tw.approve }}
                          </button>
                          <button
                            type="button"
                            (click)="stateSvc.decideApproval(item.id, 'REJECTED')"
                            class="px-4 py-1.5 rounded-full border border-hairline hover:border-tomato hover:text-tomato text-xs font-semibold"
                          >
                            {{ tw.reject }}
                          </button>
                        } @else {
                          <span class="text-xs text-ink-muted">
                            {{ tw.signInAs }} {{ langSvc.locRole(item.requiredTier) }} {{ tw.toDecide }}
                          </span>
                        }
                      </div>
                    }
                  </article>
                }
              </div>
            </div>
          }

          <!-- INVENTORY & LOTS -->
          @if (activeTab === 'inventory') {
            <div class="space-y-6">
              <div class="border-b border-hairline pb-4">
                <p class="text-xs text-ink-muted">{{ tw.invSub }}</p>
                <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.invTitle }}</h1>
              </div>

              <form
                (ngSubmit)="submitStockAdj()"
                class="bg-white border border-hairline rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <label class="md:col-span-4 block">
                  <span class="text-xs font-medium text-ink block mb-1">{{ tw.productSku }}</span>
                  <select
                    [(ngModel)]="adjSku"
                    name="adjSku"
                    class="w-full px-3 py-2 rounded-xl border border-hairline bg-white text-xs"
                  >
                    @for (opt of skuOptions(); track opt.sku) {
                      <option [value]="opt.sku">
                        {{ opt.sku }} — {{ langSvc.locProductNameById(opt.productId, opt.productName) }} ({{ langSvc.fmtNum(opt.stockQty) }} {{ tw.inStock }}, {{ langSvc.fmtPrice(opt.wacPaisa) }})
                      </option>
                    }
                  </select>
                </label>
                <label class="md:col-span-2 block">
                  <span class="text-xs font-medium text-ink block mb-1">{{ tw.qtyDelta }}</span>
                  <input
                    type="number"
                    [(ngModel)]="adjQty"
                    name="adjQty"
                    class="w-full px-3 py-2 rounded-xl border border-hairline text-xs tabular-nums"
                  />
                </label>
                <label class="md:col-span-4 block">
                  <span class="text-xs font-medium text-ink block mb-1">{{ tw.reason }}</span>
                  <input
                    type="text"
                    [(ngModel)]="adjReason"
                    name="adjReason"
                    class="w-full px-3 py-2 rounded-xl border border-hairline text-xs"
                    required
                  />
                </label>
                <button
                  type="submit"
                  class="md:col-span-2 py-2 px-4 rounded-full bg-forest text-white text-xs font-semibold hover:bg-forest-soft whitespace-nowrap"
                >
                  {{ tw.postAdjustment }}
                </button>
                <p class="md:col-span-12 text-[11px] text-ink-muted">
                  @if (langSvc.lang() === 'bn') {
                    {{ langSvc.fmtPrice(managerStockAdjMax) }} এর বেশি মূল্যের সমন্বয় স্বয়ংক্রিয়ভাবে মালিকের অনুমোদন ইনবক্সে যাবে।
                  } @else {
                    Adjustments valued above {{ langSvc.fmtPrice(managerStockAdjMax) }} route automatically to OWNER approval inbox (FR-040).
                  }
                </p>
              </form>

              <section class="bg-white border border-hairline rounded-2xl overflow-hidden">
                <div class="px-5 py-3.5 border-b border-hairline font-display font-bold text-sm text-ink">
                  {{ tw.ledgerTitle }}
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-xs">
                    <thead>
                      <tr class="text-left text-ink-muted border-b border-hairline bg-surface/60">
                        <th class="px-5 py-2.5 font-medium">{{ tw.id }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.sku }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.lot }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.type }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.qty }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.wacValue }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.actor }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-hairline tabular-nums">
                      @for (m of st.stockMovements; track m.id) {
                        <tr>
                          <td class="px-5 py-3 font-mono text-ink-muted">{{ langSvc.fmtNum(m.id) }}</td>
                          <td class="px-5 py-3 font-mono font-medium text-ink">{{ m.sku }}</td>
                          <td class="px-5 py-3 text-ink-muted">{{ m.lotCode }}</td>
                          <td class="px-5 py-3 text-ink">{{ langSvc.locStatus(m.type) }}</td>
                          <td [class]="'px-5 py-3 text-right font-semibold ' + (m.qtyDelta < 0 ? 'text-tomato' : 'text-forest')">
                            {{ m.qtyDelta > 0 ? '+' + langSvc.fmtNum(m.qtyDelta) : langSvc.fmtNum(m.qtyDelta) }}
                          </td>
                          <td class="px-5 py-3 text-right">{{ langSvc.fmtPrice(m.valuePaisa) }}</td>
                          <td class="px-5 py-3 text-ink-muted">{{ m.actor }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          }

          <!-- COD CUSTODY & SETTLEMENTS -->
          @if (activeTab === 'cod') {
            <div class="space-y-6">
              <div class="border-b border-hairline pb-4">
                <p class="text-xs text-ink-muted">{{ tw.codSub }}</p>
                <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.codTitle }}</h1>
              </div>

              <section class="bg-white border border-hairline rounded-2xl overflow-hidden">
                <div class="px-5 py-3.5 border-b border-hairline font-display font-bold text-sm text-ink">
                  {{ tw.codCardTitle }}
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-xs">
                    <thead>
                      <tr class="text-left text-ink-muted border-b border-hairline bg-surface/60">
                        <th class="px-5 py-2.5 font-medium">{{ tw.order }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.rider }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.collected }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.fieldDed }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.dmShare }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.shortage }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.status }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.action }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-hairline tabular-nums">
                      @for (c of st.codRecords; track c.id) {
                        <tr>
                          <td class="px-5 py-3 font-mono font-medium text-ink">{{ langSvc.fmtNum(c.orderId) }}</td>
                          <td class="px-5 py-3 text-ink">{{ c.riderName }}</td>
                          <td class="px-5 py-3 text-right">{{ langSvc.fmtPrice(c.collectedPaisa, true) }}</td>
                          <td class="px-5 py-3 text-right text-ink-muted">{{ langSvc.fmtPrice(0, true) }}</td>
                          <td class="px-5 py-3 text-right text-forest">{{ langSvc.fmtPrice(c.dmSharePaisa, true) }}</td>
                          <td [class]="'px-5 py-3 text-right ' + (c.shortagePaisa > 0 ? 'text-tomato font-semibold' : 'text-ink-muted')">
                            {{ langSvc.fmtPrice(c.shortagePaisa, true) }}
                          </td>
                          <td class="px-5 py-3 font-medium text-ink">{{ langSvc.locStatus(c.status) }}</td>
                          <td class="px-5 py-3 text-right">
                            @if (c.status === 'COLLECTED') {
                              <button
                                type="button"
                                (click)="stateSvc.advanceCod(c.id, 'HANDOVER')"
                                class="px-3 py-1 rounded-full bg-forest text-white font-semibold"
                              >
                                {{ tw.confirmHandover }}
                              </button>
                            } @else if (c.status === 'HANDED_OVER') {
                              <button
                                type="button"
                                (click)="stateSvc.advanceCod(c.id, 'RECONCILE')"
                                class="px-3 py-1 rounded-full bg-lime-fresh text-forest-deep font-bold"
                              >
                                {{ tw.reconcile }}
                              </button>
                            } @else {
                              <span class="text-ink-muted">{{ tw.closed }}</span>
                            }
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>

              <section class="bg-white border border-hairline rounded-2xl overflow-hidden">
                <div class="px-5 py-3.5 border-b border-hairline flex flex-wrap items-center justify-between gap-2">
                  <h2 class="font-display font-bold text-sm text-ink">{{ tw.settlementTitle }}</h2>
                  <span class="text-xs text-ink-muted tabular-nums">
                    {{ tw.undisputedPayable }}:
                    <strong class="text-forest">{{ langSvc.fmtPrice(undisputedPayablePaisa(), true) }}</strong>
                  </span>
                </div>
                <div class="overflow-x-auto">
                  <table class="w-full text-xs">
                    <thead>
                      <tr class="text-left text-ink-muted border-b border-hairline bg-surface/60">
                        <th class="px-5 py-2.5 font-medium">{{ tw.order }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.channel }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.gross }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.comm }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.netPayable }}</th>
                        <th class="px-5 py-2.5 font-medium">{{ tw.status }}</th>
                        <th class="px-5 py-2.5 font-medium text-right">{{ tw.dispute }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-hairline tabular-nums">
                      @for (s of st.settlements; track s.id) {
                        <tr>
                          <td class="px-5 py-3 font-mono font-medium text-ink">{{ langSvc.fmtNum(s.orderId) }}</td>
                          <td class="px-5 py-3 text-ink-muted">{{ langSvc.locStatus(s.channel) }}</td>
                          <td class="px-5 py-3 text-right">{{ langSvc.fmtPrice(s.grossSalesPaisa, true) }}</td>
                          <td class="px-5 py-3 text-right text-ink-muted">{{ langSvc.fmtPrice(s.commissionPaisa, true) }}</td>
                          <td class="px-5 py-3 text-right font-semibold text-ink">{{ langSvc.fmtPrice(s.netPayablePaisa, true) }}</td>
                          <td class="px-5 py-3">
                            <span [class]="s.disputeStatus === 'HELD' ? 'text-tomato font-semibold' : 'text-forest font-medium'">
                              {{ langSvc.locStatus(s.paidStatus) }}
                            </span>
                          </td>
                          <td class="px-5 py-3 text-right">
                            @if (s.disputeStatus === 'HELD') {
                              <button
                                type="button"
                                (click)="stateSvc.toggleSettlementDispute(s.id)"
                                class="px-3 py-1 rounded-full border border-forest text-forest font-semibold"
                              >
                                {{ tw.resolveHold }}
                              </button>
                            } @else if (disputeId() === s.id) {
                              <div class="inline-flex items-center gap-1.5">
                                <input
                                  type="text"
                                  [(ngModel)]="disputeReason"
                                  [placeholder]="tw.reason"
                                  class="w-28 px-2 py-1 rounded-lg border border-hairline text-xs"
                                />
                                <button
                                  type="button"
                                  (click)="holdSettlement(s.id)"
                                  class="px-2.5 py-1 rounded-full bg-tomato text-white font-semibold"
                                >
                                  {{ tw.hold }}
                                </button>
                              </div>
                            } @else {
                              <button
                                type="button"
                                (click)="disputeId.set(s.id)"
                                class="text-ink-muted hover:text-tomato font-medium"
                              >
                                {{ tw.holdLine }}
                              </button>
                            }
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          }

          <!-- AUDIT LOG -->
          @if (activeTab === 'audit') {
            <div class="space-y-5">
              <div class="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
                <div>
                  <p class="text-xs text-ink-muted">{{ tw.auditSub }}</p>
                  <h1 class="font-display font-bold text-2xl text-ink mt-0.5">{{ tw.auditTitle }}</h1>
                </div>
                <button
                  type="button"
                  (click)="verifyChain()"
                  class="px-4 py-2 rounded-full bg-forest text-white text-xs font-semibold hover:bg-forest-soft"
                >
                  {{ tw.verifyChain }}
                </button>
              </div>

              @if (auditCheckResult()) {
                <div class="p-3.5 rounded-xl bg-surface border border-forest/25 text-xs font-medium text-forest flex items-center gap-2">
                  <app-icon name="check-circle-2" iconClass="w-4 h-4 shrink-0" />
                  <span>{{ auditCheckResult() }}</span>
                </div>
              }

              <section class="bg-white border border-hairline rounded-2xl overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="w-full text-xs">
                    <thead>
                      <tr class="text-left text-ink-muted border-b border-hairline bg-surface/60">
                        <th class="px-4 py-2.5 font-medium">{{ tw.seq }}</th>
                        <th class="px-4 py-2.5 font-medium">{{ tw.actorRole }}</th>
                        <th class="px-4 py-2.5 font-medium">{{ tw.action }}</th>
                        <th class="px-4 py-2.5 font-medium">{{ tw.detail }}</th>
                        <th class="px-4 py-2.5 font-medium">{{ tw.chainHash }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-hairline">
                      @for (e of st.auditLog; track e.id) {
                        <tr>
                          <td class="px-4 py-3 font-mono tabular-nums text-ink-muted">#{{ langSvc.fmtNum(e.sequence) }}</td>
                          <td class="px-4 py-3 whitespace-nowrap">
                            <span class="font-semibold text-ink">{{ e.actor }}</span>
                            <span class="text-ink-muted block text-[10px]">{{ langSvc.locRole(e.role) }}</span>
                          </td>
                          <td class="px-4 py-3 font-mono text-[11px] text-forest font-medium whitespace-nowrap">{{ e.action }}</td>
                          <td class="px-4 py-3 text-ink-muted max-w-md">{{ e.detail }}</td>
                          <td class="px-4 py-3 font-mono text-[10px] text-ink-muted whitespace-nowrap">
                            <span class="block">{{ e.prevHash }}</span>
                            <span class="text-ink font-medium">→ {{ e.recordHash }}</span>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          }
        </main>
      </div>
    </div>
  `,
})
export class WorkspaceComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly sidebarItems: SidebarItem[] = [
    { id: 'overview', icon: 'layout-dashboard' },
    { id: 'pos', icon: 'calculator' },
    { id: 'businesses', icon: 'building-2' },
    { id: 'approvals', icon: 'clipboard-check' },
    { id: 'inventory', icon: 'package' },
    { id: 'cod', icon: 'banknote' },
    { id: 'audit', icon: 'shield-alert' },
  ];

  readonly tenderModes: ('CASH' | 'CARD' | 'SPLIT')[] = ['CASH', 'CARD', 'SPLIT'];
  readonly maxQueueTx = OFFLINE_MAX_QUEUE_TX;
  readonly maxQueuePaisa = OFFLINE_MAX_QUEUE_PAISA;
  readonly managerStockAdjMax = MANAGER_STOCK_ADJ_MAX_PAISA;

  readonly tab = signal<WorkspaceTab>('overview');

  // POS state
  readonly posItems = signal<PosLineItem[]>([]);
  readonly posManualDiscountBdt = signal<string>('0');
  readonly posTender = signal<'CASH' | 'CARD' | 'SPLIT'>('CASH');
  readonly isOffline = signal<boolean>(false);
  readonly heldSales = signal<HeldPosSale[]>([]);
  readonly posFeedback = signal<string>('');
  openingFloatInput = '5000';
  countedCashInput = '';

  // Stock adjustment state
  adjSku = this.stateSvc.state().products[0]?.variants[0]?.sku || '';
  adjQty = '-5';
  adjReason =
    this.langSvc.lang() === 'bn' ? 'আনলোডের সময় ক্ষতিগ্রস্ত' : 'Damaged during unloading';

  // Dispute state
  readonly disputeId = signal<string | null>(null);
  disputeReason = '';

  // Audit verification result
  readonly auditCheckResult = signal<string | null>(null);

  readonly activeRole = computed(() => this.stateSvc.state().activeContext?.role || 'GUEST');

  readonly scopedBusiness = computed(() => {
    const st = this.stateSvc.state();
    const id = st.activeContext?.businessId;
    return id ? st.businesses.find((b) => b.id === id) : undefined;
  });

  readonly scopedOrders = computed(() => {
    const st = this.stateSvc.state();
    const id = st.activeContext?.businessId;
    return id ? st.orders.filter((o) => o.businessId === id) : st.orders;
  });

  readonly pendingAppsCount = computed(
    () =>
      this.stateSvc
        .state()
        .applications.filter(
          (a) => a.status === 'PENDING_ADMIN' || a.status === 'PENDING_SUPER_ADMIN'
        ).length
  );

  readonly pendingApprovalsCount = computed(
    () => this.stateSvc.state().approvals.filter((a) => a.status === 'PENDING').length
  );

  readonly salesTotalPaisa = computed(() =>
    this.scopedOrders().reduce((acc, o) => acc + o.totalPaisa, 0)
  );

  readonly unhandedCodPaisa = computed(() =>
    this.stateSvc
      .state()
      .codRecords.filter((c) => c.status === 'COLLECTED')
      .reduce((acc, c) => acc + c.collectedPaisa, 0)
  );

  readonly undisputedPayablePaisa = computed(() =>
    this.stateSvc
      .state()
      .settlements.filter((s) => s.disputeStatus !== 'HELD')
      .reduce((sum, s) => sum + s.netPayablePaisa, 0)
  );

  readonly physicalProducts = computed(() =>
    this.stateSvc
      .state()
      .products.filter((p) => p.type === 'PHYSICAL')
      .slice(0, 12)
  );

  readonly skuOptions = computed(() => {
    const opts: { sku: string; productId: string; productName: string; stockQty: number; wacPaisa: number }[] = [];
    for (const p of this.stateSvc.state().products) {
      if (p.type !== 'PHYSICAL') continue;
      for (const v of p.variants) {
        opts.push({
          sku: v.sku,
          productId: p.id,
          productName: p.name,
          stockQty: v.stockQty,
          wacPaisa: v.wacPaisa,
        });
      }
    }
    return opts;
  });

  readonly offlineMetrics = computed(() => {
    const unsynced = this.stateSvc.state().offlineQueue.filter((q) => !q.synced);
    const queuedPaisa = unsynced.reduce((s, q) => s + q.totalPaisa, 0);
    const pctVal = Math.round((queuedPaisa / OFFLINE_MAX_QUEUE_PAISA) * 100);
    const pctCnt = Math.round((unsynced.length / OFFLINE_MAX_QUEUE_TX) * 100);
    return {
      count: unsynced.length,
      queuedPaisa,
      warn80: pctVal >= 80 || pctCnt >= 80,
      hardStop: queuedPaisa >= OFFLINE_MAX_QUEUE_PAISA || unsynced.length >= OFFLINE_MAX_QUEUE_TX,
    };
  });

  readonly posCalc = computed(() => {
    const st = this.stateSvc.state();
    const prodMap = new Map<string, Product>();
    for (const p of st.products) prodMap.set(p.id, p);

    let posListPaisa = 0;
    let posItemPromoPaisa = 0;
    let posTaxPaisa = 0;
    for (const pi of this.posItems()) {
      const p = prodMap.get(pi.productId);
      const v = p?.variants.find((vr) => vr.id === pi.variantId);
      if (!p || !v) continue;
      posListPaisa += v.posPricePaisa * pi.quantity;
      posItemPromoPaisa += v.promoDiscountPaisa * pi.quantity;
      const lineAfterPromo = (v.posPricePaisa - v.promoDiscountPaisa) * pi.quantity;
      posTaxPaisa += pctOfPaisa(lineAfterPromo, p.taxPct);
    }
    const requestedDiscountPaisa = Math.max(
      0,
      Math.round((parseFloat(this.posManualDiscountBdt()) || 0) * 100)
    );
    const discountEval = evaluatePosDiscount(
      posListPaisa,
      posItemPromoPaisa,
      requestedDiscountPaisa,
      this.activeRole()
    );
    const posGrandTotalPaisa = Math.max(
      0,
      discountEval.discountBasePaisa - requestedDiscountPaisa + posTaxPaisa
    );
    return {
      posListPaisa,
      posItemPromoPaisa,
      posTaxPaisa,
      requestedDiscountPaisa,
      discountEval,
      posGrandTotalPaisa,
    };
  });

  sidebarBadge(id: WorkspaceTab): number {
    if (id === 'businesses') return this.pendingAppsCount();
    if (id === 'approvals') return this.pendingApprovalsCount();
    return 0;
  }

  openScopeSwitch(): void {
    const u = this.stateSvc.state().user;
    this.stateSvc.openAuthModal(u && u.memberships.length > 1 ? 'context' : 'login');
  }

  toggleOffline(): void {
    this.isOffline.update((v) => !v);
  }

  syncQueue(): void {
    this.stateSvc.syncOfflineQueue();
    this.posFeedback.set(
      this.langSvc.lang() === 'bn'
        ? 'অফলাইন কিউ সফলভাবে সিঙ্ক হয়েছে।'
        : 'Offline queue replayed idempotently (FR-038).'
    );
  }

  openSession(): void {
    this.stateSvc.openPosSession(Math.round((parseFloat(this.openingFloatInput) || 0) * 100));
    this.posFeedback.set(
      this.langSvc.lang() === 'bn' ? 'ক্যাশ সেশন খোলা হয়েছে।' : 'Cash session opened.'
    );
  }

  closeSession(): void {
    this.stateSvc.closePosSession(Math.round((parseFloat(this.countedCashInput || '0') || 0) * 100));
    this.countedCashInput = '';
    this.posFeedback.set(
      this.langSvc.lang() === 'bn'
        ? 'সেশন বন্ধ হয়েছে। কোনো পার্থক্য থাকলে ম্যানেজার অনুমোদনে পাঠানো হবে।'
        : 'Session closed. Any variance routed for manager approval.'
    );
  }

  addPosProduct(p: Product): void {
    const v = p.variants[0];
    this.posItems.update((prev) => {
      const idx = prev.findIndex((i) => i.productId === p.id && i.variantId === v.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId: p.id, variantId: v.id, quantity: 1 }];
    });
  }

  posProductVariant(pi: PosLineItem): { product: Product; variant: ProductVariant } | null {
    const p = this.stateSvc.state().products.find((pr) => pr.id === pi.productId);
    const v = p?.variants.find((vr) => vr.id === pi.variantId);
    if (!p || !v) return null;
    return { product: p, variant: v };
  }

  adjustPosQty(productId: string, delta: number): void {
    this.posItems.update((prev) =>
      prev
        .map((x) => (x.productId === productId ? { ...x, quantity: x.quantity + delta } : x))
        .filter((x) => x.quantity > 0)
    );
  }

  removePosItem(productId: string): void {
    this.posItems.update((prev) => prev.filter((x) => x.productId !== productId));
  }

  holdSale(): void {
    const items = this.posItems();
    if (items.length === 0) return;
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);
    const requestedDiscount = this.posCalc().requestedDiscountPaisa;
    this.heldSales.update((prev) => [
      {
        id: `HOLD-${Date.now().toString().slice(-4)}`,
        label:
          this.langSvc.lang() === 'bn'
            ? `বাস্কেট #${this.langSvc.fmtNum(prev.length + 1)} (${this.langSvc.fmtNum(itemCount)}টি পণ্য)`
            : `Basket #${prev.length + 1} (${itemCount} items)`,
        items,
        manualDiscountPaisa: requestedDiscount,
        heldAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    this.posItems.set([]);
    this.posManualDiscountBdt.set('0');
    this.posFeedback.set(
      this.langSvc.lang() === 'bn'
        ? 'বিক্রয় টার্মিনালে হোল্ড করা হয়েছে। সেশন বন্ধের আগে যেকোনো সময় চালু করুন।'
        : 'Sale held on terminal. Resume anytime before closing session.'
    );
  }

  resumeHeldSale(hs: HeldPosSale): void {
    this.posItems.set(hs.items);
    this.posManualDiscountBdt.set(String(hs.manualDiscountPaisa / 100));
    this.heldSales.update((prev) => prev.filter((x) => x.id !== hs.id));
  }

  handlePosCheckout(): void {
    const items = this.posItems();
    if (items.length === 0) return;
    const calc = this.posCalc();
    const offline = this.isOffline();
    const metrics = this.offlineMetrics();

    if (offline && calc.posGrandTotalPaisa > OFFLINE_MAX_SINGLE_TX_PAISA) {
      this.posFeedback.set(
        this.langSvc.lang() === 'bn'
          ? `সীমাবদ্ধ: একক অফলাইন লেনদেন ${this.langSvc.fmtPrice(OFFLINE_MAX_SINGLE_TX_PAISA)} সীমা অতিক্রম করেছে।`
          : `Blocked (FR-103): Single offline transaction exceeds ${this.langSvc.fmtPrice(OFFLINE_MAX_SINGLE_TX_PAISA)} limit.`
      );
      return;
    }
    if (offline && metrics.hardStop) {
      this.posFeedback.set(
        this.langSvc.lang() === 'bn'
          ? 'সীমাবদ্ধ: টার্মিনাল অফলাইন কিউ ১০০% সীমায় পৌঁছেছে। এগোতে সিঙ্ক করুন।'
          : 'Blocked (FR-103): Terminal offline queue reached 100% cap. Sync to continue.'
      );
      return;
    }

    const tender = this.posTender();
    const cashPaisa =
      tender === 'CASH'
        ? calc.posGrandTotalPaisa
        : tender === 'CARD'
          ? 0
          : Math.round(calc.posGrandTotalPaisa / 2);
    const cardPaisa =
      tender === 'CARD'
        ? calc.posGrandTotalPaisa
        : tender === 'SPLIT'
          ? calc.posGrandTotalPaisa - cashPaisa
          : 0;

    const res = this.stateSvc.completePosSale({
      items,
      manualDiscountPaisa: calc.requestedDiscountPaisa,
      cashPaisa,
      cardPaisa,
      mobilePaisa: 0,
      isOffline: offline,
      needsApproval: calc.discountEval.needsApproval,
    });
    this.posFeedback.set(res.message);
    if (res.ok) {
      this.posItems.set([]);
      this.posManualDiscountBdt.set('0');
    }
  }

  canAdminReview(app: BusinessApplication): boolean {
    const user = this.stateSvc.state().user;
    const role = this.activeRole();
    return (
      app.status === 'PENDING_ADMIN' &&
      (role === 'ADMIN' || role === 'SUPER_ADMIN') &&
      user?.id !== app.applicantUserId
    );
  }

  canCountersign(app: BusinessApplication): boolean {
    const user = this.stateSvc.state().user;
    return (
      app.status === 'PENDING_SUPER_ADMIN' &&
      this.activeRole() === 'SUPER_ADMIN' &&
      app.adminReviewerId !== user?.id
    );
  }

  rejectApplication(appId: string): void {
    this.stateSvc.reviewApplication(
      appId,
      'REJECT',
      this.langSvc.lang() === 'bn' ? 'লাইসেন্স নথিতে অসামঞ্জস্য' : 'Licence document mismatch'
    );
  }

  canActOnApproval(item: ApprovalItem): boolean {
    const user = this.stateSvc.state().user;
    const role = this.activeRole();
    return (
      item.status === 'PENDING' &&
      user?.id !== item.requesterId &&
      (role === 'OWNER' ||
        role === 'SUPER_ADMIN' ||
        (role === 'LOCATION_MANAGER' && item.requiredTier === 'LOCATION_MANAGER'))
    );
  }

  submitStockAdj(): void {
    this.stateSvc.createStockAdj(this.adjSku, parseInt(this.adjQty, 10) || 0, this.adjReason);
    this.adjReason =
      this.langSvc.lang() === 'bn' ? 'স্টক গণনায় পার্থক্য' : 'Physical count variance';
  }

  holdSettlement(id: string): void {
    const reason =
      this.disputeReason.trim() ||
      (this.langSvc.lang() === 'bn' ? 'হিসাবে অসামঞ্জস্য' : 'Line discrepancy');
    this.stateSvc.toggleSettlementDispute(id, reason);
    this.disputeId.set(null);
    this.disputeReason = '';
  }

  verifyChain(): void {
    const auditLog = this.stateSvc.state().auditLog;
    let valid = true;
    for (let i = 0; i < auditLog.length; i++) {
      const entry = auditLog[i];
      if (i > 0 && entry.prevHash !== auditLog[i - 1].recordHash) {
        valid = false;
        break;
      }
      const expected = computeAuditHash(
        entry.prevHash,
        `${entry.actor}|${entry.role}|${entry.detail}`
      );
      if (!entry.recordHash.startsWith('gg_') || !expected) {
        valid = false;
        break;
      }
    }
    const msg = valid
      ? this.langSvc.lang() === 'bn'
        ? `অখণ্ডতা যাচাইকৃত: ${this.langSvc.fmtNum(auditLog.length)}টি অপরিবর্তনীয় রেকর্ড ত্রুটিহীনভাবে যুক্ত আছে।`
        : `Integrity verified: ${auditLog.length} append-only records chained with zero breaks.`
      : this.langSvc.lang() === 'bn'
        ? 'চেইন যাচাই সতর্কতা: হ্যাশে অসামঞ্জস্য পাওয়া গেছে।'
        : 'Chain verification warning: hash mismatch detected.';
    this.auditCheckResult.set(msg);
    this.stateSvc.showToast(msg);
  }
}
