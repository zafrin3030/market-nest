import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type {
  Business,
  CartItem,
  Coupon,
  CustomerOrder,
  DeliveryArea,
  Product,
  SavedAddress,
} from '../../../core/models/domain';
import { COUPONS, DELIVERY_AREAS } from '../../../core/data/seed';
import { pctOfPaisa } from '../../../core/utils/finance';
import { LangService } from '../../../core/services/lang.service';
import { MarketStateService } from '../../../core/services/market-state.service';
import { IconComponent } from '../icon/icon.component';
import { ProductArtworkComponent } from '../product-artwork/product-artwork.component';

interface GroupSummary {
  groupKey: string;
  bizId: string;
  locId: string;
  shopItems: CartItem[];
  biz?: Business;
  activeBranches: Business['locations'];
  branch?: Business['locations'][number];
  branchLabel: string;
  deliversHere: boolean;
  listSub: number;
  itemPromo: number;
  taxPaisa: number;
  afterPromo: number;
  couponEligible: boolean;
  couponDiscount: number;
  couponPlatform: number;
  couponBiz: number;
  deliveryFee: number;
  totalPaisa: number;
  minOrderPaisa: number;
  meetsMin: boolean;
  canCheckout: boolean;
}

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [FormsModule, IconComponent, ProductArtworkComponent],
  template: `
    @if (stateSvc.cartOpen()) {
      @let ct = langSvc.t().cart;
      @let st = stateSvc.state();
      @let currentUserId = st.user?.id || null;
      @let userAddresses = getUserAddresses();
      @let filteredSavedAddresses = getFilteredSavedAddresses(userAddresses);
      @let area = getEffectiveArea(userAddresses);
      @let groupSummaries = getGroupSummaries(area);
      @let readyGroupKeys = getReadyGroupKeys(groupSummaries);
      @let selectedReadyGroups = getSelectedReadyGroups(groupSummaries);
      @let selectedGrandTotal = getSelectedGrandTotal(selectedReadyGroups);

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
            @if (lastOrders().length > 0) {
              <div class="p-4 rounded-2xl bg-surface border border-forest/25 text-xs space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 text-forest font-semibold text-sm">
                    <app-icon name="check-circle-2" iconClass="w-4 h-4 shrink-0" />
                    <span>
                      @if (lastOrders().length === 1) {
                        {{ ct.orderLabel }} {{ langSvc.fmtNum(lastOrders()[0].id) }} {{ ct.orderConfirmed }}
                      } @else {
                        {{ langSvc.fmtNum(lastOrders().length) }} {{ ct.ordersConfirmed }}
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    (click)="lastOrders.set([])"
                    class="text-[11px] text-ink-muted hover:text-ink"
                  >
                    {{ ct.dismiss }}
                  </button>
                </div>
                <div class="space-y-1">
                  @for (ord of lastOrders(); track ord.id) {
                    <p class="text-ink-muted">
                      <span class="font-mono font-semibold text-ink">{{ langSvc.fmtNum(ord.id) }}</span> ·
                      {{ langSvc.locBizName(ord.businessName) }}@if (ord.locationName) { ({{ langSvc.locBranch(ord.locationName) }})} ·
                      <strong class="text-ink tabular-nums">{{ langSvc.fmtPrice(ord.totalPaisa, true) }}</strong>
                      @if (ord.pickupCode) {
                        · {{ ct.pickupCode }}: {{ langSvc.fmtNum(ord.pickupCode) }}
                      } @else {
                        · {{ langSvc.locArea(ord.deliveryArea) }}
                      }
                    </p>
                  }
                </div>
              </div>
            }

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

              <!-- Shared Delivery / Pickup & Saved Address Selection -->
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
                    {{ ct.branchPickup }} ({{ langSvc.fmtPrice(0) }})
                  </button>
                </div>

                @if (fulfilmentType() === 'DELIVERY') {
                  <div class="space-y-3 pt-1">
                    @if (userAddresses.length > 0) {
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex gap-1.5">
                          <button
                            type="button"
                            (click)="addressMode.set('saved')"
                            [class]="'px-3 py-1 rounded-full text-[11px] font-semibold ' + (addressMode() === 'saved' ? 'bg-forest text-white' : 'bg-white text-ink-muted border border-hairline')"
                          >
                            {{ ct.saved }} ({{ langSvc.fmtNum(userAddresses.length) }})
                          </button>
                          <button
                            type="button"
                            (click)="addressMode.set('new')"
                            [class]="'px-3 py-1 rounded-full text-[11px] font-semibold ' + (addressMode() === 'new' ? 'bg-forest text-white' : 'bg-white text-ink-muted border border-hairline')"
                          >
                            {{ ct.newAddress }}
                          </button>
                        </div>

                        @if (addressMode() === 'saved' && st.selectedAreaId !== 'all') {
                          <button
                            type="button"
                            (click)="toggleSavedAreaFilter()"
                            class="text-[11px] font-medium text-forest hover:underline"
                          >
                            {{ savedAreaFilter() === 'all' ? ct.filterByArea : ct.showAllSaved }}
                          </button>
                        }
                      </div>
                    }

                    @if (addressMode() === 'saved' && userAddresses.length > 0) {
                      <div class="space-y-2">
                        @if (filteredSavedAddresses.length === 0) {
                          <p class="text-[11px] text-ink-muted py-1">{{ ct.noSavedInArea }}</p>
                        } @else {
                          @for (addr of filteredSavedAddresses; track addr.id) {
                            @let selected = addr.id === selectedSavedId();
                            <button
                              type="button"
                              (click)="selectSavedAddr(addr)"
                              [class]="'w-full text-left p-2.5 rounded-xl border text-xs transition-colors flex items-start gap-2 ' + (selected ? 'bg-white border-forest' : 'bg-white/60 border-hairline hover:border-forest/50')"
                            >
                              <app-icon
                                name="map-pin"
                                [iconClass]="'w-3.5 h-3.5 mt-0.5 shrink-0 ' + (selected ? 'text-forest' : 'text-ink-muted')"
                              />
                              <div class="min-w-0">
                                <p class="font-semibold text-ink">
                                  {{ langSvc.locAddressLabel(addr.label) }}
                                  <span class="text-ink-muted font-normal">
                                    · {{ langSvc.locArea(addr.areaName) }}, {{ langSvc.locDistrict(addr.district) }}
                                  </span>
                                </p>
                                <p class="text-[11px] text-ink-muted truncate">{{ addr.streetAddress }}</p>
                              </div>
                            </button>
                          }
                        }
                      </div>
                    } @else {
                      <div class="space-y-2.5">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <label class="block">
                            <span class="text-[11px] font-medium text-ink-muted block mb-1">{{ ct.label }}</span>
                            <input
                              type="text"
                              [ngModel]="newLabel()"
                              (ngModelChange)="newLabel.set($event)"
                              [placeholder]="ct.labelPlaceholder"
                              class="w-full px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs text-ink focus:border-forest focus:outline-none"
                            />
                          </label>
                          <label class="block">
                            <span class="text-[11px] font-medium text-ink-muted block mb-1">{{ ct.deliveryArea }}</span>
                            <select
                              [ngModel]="newAreaId()"
                              (ngModelChange)="onNewAreaChange($event)"
                              class="w-full px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs text-ink focus:border-forest focus:outline-none"
                            >
                              @for (a of deliveryAreas; track a.id) {
                                <option [value]="a.id">
                                  {{ langSvc.locArea(a.name) }}, {{ langSvc.locDistrict(a.district) }} — {{ langSvc.fmtPrice(a.feePaisa) }}
                                </option>
                              }
                            </select>
                          </label>
                        </div>

                        <label class="block">
                          <span class="text-[11px] font-medium text-ink-muted block mb-1">{{ ct.streetAddress }}</span>
                          <input
                            type="text"
                            [ngModel]="newStreet()"
                            (ngModelChange)="newStreet.set($event)"
                            [placeholder]="ct.streetPlaceholder"
                            class="w-full px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs text-ink focus:border-forest focus:outline-none"
                          />
                        </label>

                        @if (currentUserId) {
                          <div class="flex items-center justify-between gap-2">
                            <label class="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                              <input
                                type="checkbox"
                                [ngModel]="saveToProfile()"
                                (ngModelChange)="saveToProfile.set($event)"
                                class="accent-forest"
                              />
                              <span>{{ ct.saveToProfile }}</span>
                            </label>
                            <button
                              type="button"
                              [disabled]="!newStreet().trim()"
                              (click)="saveInlineAddress(area, userAddresses.length)"
                              class="text-[11px] font-semibold text-forest hover:underline disabled:opacity-40"
                            >
                              {{ ct.saveNow }}
                            </button>
                          </div>
                        }
                      </div>
                    }
                  </div>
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
                    <p class="mt-1.5 text-[11px] text-forest font-medium">{{ couponMsg() }}</p>
                  }
                </div>
              </div>

              <!-- Multi-select control header -->
              @if (groupSummaries.length > 1) {
                <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-surface border border-hairline text-xs">
                  <span class="font-medium text-ink">
                    <strong class="text-forest tabular-nums">{{ langSvc.fmtNum(selectedReadyGroups.length) }}</strong>
                    {{ ct.of }}
                    <span class="tabular-nums">{{ langSvc.fmtNum(groupSummaries.length) }}</span>
                    {{ ct.shopsSelected }}
                  </span>
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      (click)="selectedKeys.set(readyGroupKeys)"
                      class="text-forest font-semibold hover:underline"
                    >
                      {{ ct.selectAllReady }}
                    </button>
                    <button
                      type="button"
                      (click)="selectedKeys.set([])"
                      class="text-ink-muted font-medium hover:text-ink"
                    >
                      {{ ct.clear }}
                    </button>
                  </div>
                </div>
              }

              <!-- Per-Shop & Branch Groups -->
              @for (g of groupSummaries; track g.groupKey) {
                @let isSelected = g.canCheckout && selectedKeys().includes(g.groupKey);
                @let bizName = g.biz ? langSvc.locBizName(g.biz.name) : ct.vendorFallback;

                <section
                  [class]="'border rounded-2xl p-4 space-y-3 transition-colors ' + (isSelected ? 'border-forest/50 bg-white' : 'border-hairline bg-white')"
                >
                  <div class="flex items-start justify-between gap-2 pb-2 border-b border-hairline">
                    <div class="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        [checked]="isSelected"
                        [disabled]="!g.canCheckout"
                        (change)="toggleGroupSelection(g.groupKey, g.canCheckout)"
                        [attr.aria-label]="bizName + ' (' + g.branchLabel + ')'"
                        class="mt-1 w-4 h-4 accent-forest shrink-0 cursor-pointer disabled:opacity-40"
                      />
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <h3 class="font-display font-bold text-sm text-ink">{{ bizName }}</h3>
                          <span class="px-2 py-0.5 rounded-full bg-surface text-forest text-[10px] font-bold">
                            {{ g.branchLabel }}
                          </span>
                        </div>
                        <p class="text-[11px] text-ink-muted tabular-nums mt-0.5">
                          {{ g.branch ? langSvc.locArea(g.branch.area) + ', ' + langSvc.locDistrict(g.branch.district) : langSvc.locDistrict(g.biz?.district) }}
                          · {{ ct.minOrder }} {{ langSvc.fmtPrice(g.minOrderPaisa) }}
                        </p>
                      </div>
                    </div>
                    <span
                      [class]="'text-[11px] font-semibold shrink-0 ' + (!g.deliversHere ? 'text-tomato' : g.meetsMin ? 'text-forest' : 'text-truffle-trouble')"
                    >
                      {{ !g.deliversHere ? ct.areaUnavailable : g.meetsMin ? ct.ready : ct.addMore + ' ' + langSvc.fmtPrice(g.minOrderPaisa - g.afterPromo) }}
                    </span>
                  </div>

                  @if (!g.deliversHere) {
                    <div class="flex items-start gap-1.5 text-[11px] text-red-800 bg-red-50 rounded-lg px-2.5 py-2">
                      <app-icon name="alert-circle" iconClass="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        {{ bizName }} ({{ g.branchLabel }}) {{ ct.onlyServes }}
                        <strong>{{ langSvc.locDistrict(g.biz?.district) }}</strong>
                        {{ ct.zonesCannotDeliver }}
                        <strong>{{ langSvc.locArea(area.name) }}, {{ langSvc.locDistrict(area.district) }}</strong>.
                        {{ ct.choosePickupOrChange }}
                      </span>
                    </div>
                  }

                  <div class="space-y-3">
                    @for (ci of g.shopItems; track ci.productId + '-' + ci.variantId + '-' + (ci.locationId || $index)) {
                      @let p = getProduct(ci.productId);
                      @let v = getVariant(p, ci.variantId);
                      @if (p && v) {
                        @let trProd = langSvc.locProduct(p);
                        @let unitNet = v.marketplacePricePaisa - v.promoDiscountPaisa;
                        @let itemLocId = ci.locationId || g.locId;
                        <div class="space-y-1.5">
                          <div class="flex items-center gap-3">
                            <div class="w-12 h-12 rounded-xl bg-surface flex items-center justify-center shrink-0 overflow-hidden">
                              @if (p.useGeneratedImage) {
                                <img [src]="p.useGeneratedImage" [alt]="trProd.name" class="w-11 h-11 object-contain" />
                              } @else {
                                <app-product-artwork [artwork]="p.artwork" svgClass="w-10 h-10" />
                              }
                            </div>

                            <div class="flex-1 min-w-0">
                              <p class="text-xs font-semibold text-ink truncate">{{ trProd.name }}</p>
                              <p class="text-[11px] text-ink-muted tabular-nums">
                                {{ langSvc.locVariant(v.label) }} · {{ langSvc.fmtPrice(unitNet) }}
                              </p>
                            </div>

                            <div class="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                [attr.aria-label]="ct.decQty"
                                (click)="stateSvc.updateCartQty(ci.productId, ci.variantId, itemLocId, -1)"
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
                                (click)="stateSvc.updateCartQty(ci.productId, ci.variantId, itemLocId, 1)"
                                class="w-7 h-7 rounded-full border border-hairline flex items-center justify-center text-ink hover:border-forest"
                              >
                                <app-icon name="plus" iconClass="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                [attr.aria-label]="ct.removeItem"
                                (click)="stateSvc.removeCartItem(ci.productId, ci.variantId, itemLocId)"
                                class="ml-1 text-ink-muted hover:text-tomato p-1"
                              >
                                <app-icon name="trash-2" iconClass="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          @if (g.activeBranches.length > 1) {
                            <div class="pl-[60px] flex items-center gap-2 text-[11px]">
                              <span class="text-ink-muted shrink-0">{{ ct.branch }}:</span>
                              <select
                                [ngModel]="itemLocId"
                                (ngModelChange)="stateSvc.changeItemBranch(ci.productId, ci.variantId, itemLocId, $event)"
                                [attr.aria-label]="ct.branch + ': ' + trProd.name"
                                class="px-2 py-0.5 rounded-lg border border-hairline bg-surface text-[11px] font-medium text-ink focus:border-forest focus:outline-none"
                              >
                                @for (bLoc of g.activeBranches; track bLoc.id) {
                                  <option [value]="bLoc.id">
                                    {{ langSvc.locBranch(bLoc.name) }} ({{ langSvc.locArea(bLoc.area) }})
                                  </option>
                                }
                              </select>
                            </div>
                          }
                        </div>
                      }
                    }
                  </div>

                  <div class="pt-3 border-t border-hairline space-y-1 text-xs tabular-nums text-ink-muted">
                    <div class="flex justify-between">
                      <span>{{ ct.listSubtotal }}</span>
                      <span>{{ langSvc.fmtPrice(g.listSub, true) }}</span>
                    </div>
                    @if (g.itemPromo > 0) {
                      <div class="flex justify-between text-forest">
                        <span>{{ ct.itemPromos }}</span>
                        <span>-{{ langSvc.fmtPrice(g.itemPromo, true) }}</span>
                      </div>
                    }
                    @if (g.couponDiscount > 0) {
                      <div class="flex justify-between text-forest">
                        <span>
                          {{ ct.couponLabel }} {{ appliedCoupon()?.code }} ({{ ct.platShort }} {{ langSvc.fmtPrice(g.couponPlatform) }} / {{ ct.bizShort }} {{ langSvc.fmtPrice(g.couponBiz) }})
                        </span>
                        <span>-{{ langSvc.fmtPrice(g.couponDiscount, true) }}</span>
                      </div>
                    }
                    <div class="flex justify-between">
                      <span>{{ ct.taxVat }}</span>
                      <span>{{ langSvc.fmtPrice(g.taxPaisa, true) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span>{{ ct.delivery }} ({{ langSvc.locArea(area.name) }})</span>
                      <span>{{ langSvc.fmtPrice(g.deliveryFee, true) }}</span>
                    </div>
                    <div class="flex justify-between pt-1.5 border-t border-hairline font-display font-bold text-sm text-ink">
                      <span>{{ ct.branchTotal }}</span>
                      <span>{{ langSvc.fmtPrice(g.totalPaisa, true) }}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    [disabled]="!g.canCheckout"
                    (click)="checkoutSingleGroup(g, area, userAddresses)"
                    class="w-full py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover disabled:bg-surface disabled:text-ink-muted text-forest-deep font-display font-bold text-xs transition-colors"
                  >
                    {{ getSingleBtnLabel(g, area, currentUserId) }}
                  </button>
                </section>
              }
            }
          </div>

          <!-- Batch Checkout Sticky Bar -->
          @if (st.cart.length > 0 && groupSummaries.length > 1) {
            <div class="px-6 py-4 border-t border-hairline bg-white space-y-2 shrink-0">
              <div class="flex items-center justify-between text-xs">
                <span class="text-ink-muted">
                  {{ ct.selected }}:
                  <strong class="text-ink tabular-nums">
                    {{ langSvc.fmtNum(selectedReadyGroups.length) }} {{ ct.of }} {{ langSvc.fmtNum(groupSummaries.length) }}
                  </strong>
                  {{ ct.shopsBranches }}
                </span>
                <span class="font-display font-bold text-sm text-ink tabular-nums">
                  {{ langSvc.fmtPrice(selectedGrandTotal, true) }}
                </span>
              </div>
              <button
                type="button"
                [disabled]="selectedReadyGroups.length === 0"
                (click)="checkoutSelected(selectedReadyGroups, area, userAddresses)"
                class="w-full py-3 rounded-full bg-forest hover:bg-forest-soft disabled:bg-surface disabled:text-ink-muted text-white font-display font-bold text-xs transition-colors"
              >
                {{ getBatchBtnLabel(selectedReadyGroups.length, readyGroupKeys.length, selectedGrandTotal, currentUserId) }}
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
  readonly deliveryAreas = DELIVERY_AREAS;

  readonly addressMode = signal<'saved' | 'new'>('new');
  readonly selectedSavedId = signal<string>('');
  readonly newLabel = signal<string>('Home');
  readonly newStreet = signal<string>('');
  readonly newAreaId = signal<string>(DELIVERY_AREAS[0].id);
  readonly saveToProfile = signal<boolean>(true);
  readonly savedAreaFilter = signal<'all' | 'matching'>('all');

  readonly fulfilmentType = signal<'DELIVERY' | 'PICKUP'>('DELIVERY');
  readonly paymentMethod = signal<'COD' | 'ONLINE'>('COD');
  readonly couponInput = signal<string>('');
  readonly appliedCoupon = signal<Coupon | undefined>(undefined);
  readonly couponMsg = signal<string>('');
  readonly lastOrders = signal<CustomerOrder[]>([]);
  readonly selectedKeys = signal<string[]>([]);
  private seenKeys = new Set<string>();

  constructor() {
    effect(() => {
      const selAreaId = this.stateSvc.state().selectedAreaId;
      if (selAreaId !== 'all') {
        this.newAreaId.set(selAreaId);
      }
    });

    effect(() => {
      const userAddresses = this.getUserAddresses();
      if (userAddresses.length > 0) {
        const cur = this.selectedSavedId();
        if (!cur || !userAddresses.some((a) => a.id === cur)) {
          const def = userAddresses.find((a) => a.isDefault) || userAddresses[0];
          this.selectedSavedId.set(def.id);
          this.addressMode.set('saved');
        }
      } else {
        this.addressMode.set('new');
      }
    });

    effect(() => {
      const area = this.getEffectiveArea(this.getUserAddresses());
      const groups = this.getGroupSummaries(area);
      const readyKeys = this.getReadyGroupKeys(groups);
      const validSet = new Set(readyKeys);
      const prev = this.selectedKeys();
      const kept = prev.filter((k) => validSet.has(k));
      const newlyReady = readyKeys.filter((k) => !this.seenKeys.has(k));
      const next = Array.from(new Set([...kept, ...newlyReady]));
      if (next.join('|') !== prev.join('|')) {
        this.selectedKeys.set(next);
      }
      this.seenKeys = validSet;
    });
  }

  getUserAddresses(): SavedAddress[] {
    const st = this.stateSvc.state();
    return st.user ? st.savedAddresses.filter((a) => a.userId === st.user?.id) : [];
  }

  getFilteredSavedAddresses(userAddresses: SavedAddress[]): SavedAddress[] {
    const selAreaId = this.stateSvc.state().selectedAreaId;
    if (this.savedAreaFilter() === 'matching' && selAreaId !== 'all') {
      return userAddresses.filter((a) => a.areaId === selAreaId);
    }
    return userAddresses;
  }

  getEffectiveArea(userAddresses: SavedAddress[]): DeliveryArea {
    const activeSaved =
      this.addressMode() === 'saved'
        ? userAddresses.find((a) => a.id === this.selectedSavedId())
        : undefined;
    const areaId = activeSaved ? activeSaved.areaId : this.newAreaId();
    return DELIVERY_AREAS.find((a) => a.id === areaId) || DELIVERY_AREAS[0];
  }

  getEffectiveStreet(area: DeliveryArea, userAddresses: SavedAddress[]): string {
    const activeSaved =
      this.addressMode() === 'saved'
        ? userAddresses.find((a) => a.id === this.selectedSavedId())
        : undefined;
    return activeSaved ? activeSaved.streetAddress : this.newStreet().trim() || `${area.name}, ${area.district}`;
  }

  getProduct(id: string): Product | undefined {
    return this.stateSvc.state().products.find((p) => p.id === id);
  }

  getVariant(p: Product | undefined, variantId: string) {
    return p?.variants.find((vr) => vr.id === variantId);
  }

  getGroupSummaries(area: DeliveryArea): GroupSummary[] {
    const st = this.stateSvc.state();
    const prodMap = new Map(st.products.map((p) => [p.id, p]));
    const bizMap = new Map(st.businesses.map((b) => [b.id, b]));
    const grouped = new Map<string, { businessId: string; locationId: string; items: CartItem[] }>();

    for (const item of st.cart) {
      const biz = bizMap.get(item.businessId);
      const resolvedLocId = item.locationId || biz?.locations[0]?.id || 'default';
      const key = `${item.businessId}::${resolvedLocId}`;
      const existing = grouped.get(key);
      if (existing) existing.items.push(item);
      else grouped.set(key, { businessId: item.businessId, locationId: resolvedLocId, items: [item] });
    }

    const coupon = this.appliedCoupon();
    const fulfil = this.fulfilmentType();

    return Array.from(grouped.entries()).map(([groupKey, group]) => {
      const biz = bizMap.get(group.businessId);
      const activeBranches = biz?.locations.filter((l) => l.active) || [];
      const branch = activeBranches.find((l) => l.id === group.locationId) || activeBranches[0];
      const branchLabel = this.langSvc.locBranch(branch?.name || 'Main Branch');
      const deliversHere = fulfil === 'PICKUP' || !biz || biz.serviceAreaIds.includes(area.id);

      let listSub = 0;
      let itemPromo = 0;
      let taxPaisa = 0;

      for (const ci of group.items) {
        const p = prodMap.get(ci.productId);
        const v = p?.variants.find((vr) => vr.id === ci.variantId);
        if (!p || !v) continue;
        const netUnit = v.marketplacePricePaisa - v.promoDiscountPaisa;
        listSub += v.marketplacePricePaisa * ci.quantity;
        itemPromo += v.promoDiscountPaisa * ci.quantity;
        taxPaisa += pctOfPaisa(netUnit * ci.quantity, p.taxPct);
      }

      const afterPromo = Math.max(0, listSub - itemPromo);
      const couponEligible = Boolean(coupon && afterPromo >= coupon.minSpendPaisa);
      const couponDiscount = couponEligible && coupon ? coupon.discountPaisa : 0;
      const couponPlatform =
        couponEligible && coupon ? pctOfPaisa(couponDiscount, coupon.platformSharePct) : 0;
      const couponBiz = couponDiscount - couponPlatform;
      const isFreeDelivery = fulfil === 'PICKUP' || afterPromo >= area.freeOverPaisa;
      const deliveryFee = isFreeDelivery ? 0 : area.feePaisa;
      const totalPaisa = Math.max(0, afterPromo - couponDiscount + taxPaisa + deliveryFee);
      const minOrderPaisa = (biz?.minOrderBdt || 0) * 100;
      const meetsMin = afterPromo >= minOrderPaisa;

      return {
        groupKey,
        bizId: group.businessId,
        locId: group.locationId,
        shopItems: group.items,
        biz,
        activeBranches,
        branch,
        branchLabel,
        deliversHere,
        listSub,
        itemPromo,
        taxPaisa,
        afterPromo,
        couponEligible,
        couponDiscount,
        couponPlatform,
        couponBiz,
        deliveryFee,
        totalPaisa,
        minOrderPaisa,
        meetsMin,
        canCheckout: meetsMin && deliversHere,
      };
    });
  }

  getReadyGroupKeys(groups: GroupSummary[]): string[] {
    return groups.filter((g) => g.canCheckout).map((g) => g.groupKey);
  }

  getSelectedReadyGroups(groups: GroupSummary[]): GroupSummary[] {
    const sel = this.selectedKeys();
    return groups.filter((g) => g.canCheckout && sel.includes(g.groupKey));
  }

  getSelectedGrandTotal(groups: GroupSummary[]): number {
    return groups.reduce((s, g) => s + g.totalPaisa, 0);
  }

  toggleSavedAreaFilter(): void {
    this.savedAreaFilter.update((f) => (f === 'all' ? 'matching' : 'all'));
  }

  selectSavedAddr(addr: SavedAddress): void {
    this.selectedSavedId.set(addr.id);
    this.stateSvc.setArea(addr.areaId);
  }

  onNewAreaChange(areaId: string): void {
    this.newAreaId.set(areaId);
    this.stateSvc.setArea(areaId);
  }

  toggleGroupSelection(key: string, canCheckout: boolean): void {
    if (!canCheckout) return;
    this.selectedKeys.update((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  applyCoupon(): void {
    const ct = this.langSvc.t().cart;
    const code = this.couponInput().trim().toUpperCase();
    if (!code) {
      this.appliedCoupon.set(undefined);
      this.couponMsg.set('');
      return;
    }
    const found = COUPONS.find((c) => c.code === code && c.active);
    if (!found) {
      this.appliedCoupon.set(undefined);
      this.couponMsg.set(ct.couponInvalid);
      return;
    }
    this.appliedCoupon.set(found);
    this.couponMsg.set(
      `${ct.couponApplied} ${found.code} (${this.langSvc.fmtNum(found.platformSharePct)}% ${ct.platform} / ${this.langSvc.fmtNum(found.businessSharePct)}% ${ct.business})`
    );
  }

  saveInlineAddress(area: DeliveryArea, existingCount: number): void {
    if (!this.newStreet().trim()) return;
    const saved = this.stateSvc.saveAddress({
      label: this.newLabel().trim() || 'Home',
      areaId: area.id,
      areaName: area.name,
      district: area.district,
      streetAddress: this.newStreet().trim(),
      isDefault: existingCount === 0,
    });
    if (saved) {
      this.selectedSavedId.set(saved.id);
      this.addressMode.set('saved');
      this.stateSvc.setArea(saved.areaId);
      this.newStreet.set('');
    }
  }

  private persistNewAddressIfNeeded(area: DeliveryArea, userAddresses: SavedAddress[]): string {
    let finalAddr = this.getEffectiveStreet(area, userAddresses);
    if (
      this.fulfilmentType() === 'DELIVERY' &&
      this.addressMode() === 'new' &&
      this.newStreet().trim() &&
      this.saveToProfile() &&
      this.stateSvc.state().user
    ) {
      this.stateSvc.saveAddress({
        label: this.newLabel().trim() || 'Saved',
        areaId: area.id,
        areaName: area.name,
        district: area.district,
        streetAddress: this.newStreet().trim(),
        isDefault: userAddresses.length === 0,
      });
      finalAddr = this.newStreet().trim();
      this.newStreet.set('');
    }
    return finalAddr;
  }

  checkoutSingleGroup(g: GroupSummary, area: DeliveryArea, userAddresses: SavedAddress[]): void {
    if (!this.stateSvc.state().user) {
      this.stateSvc.requireAuthFromCart('login');
      return;
    }
    const finalAddr = this.persistNewAddressIfNeeded(area, userAddresses);
    const created = this.stateSvc.placeShopOrder({
      businessId: g.bizId,
      locationId: g.locId,
      area,
      address: finalAddr,
      fulfilmentType: this.fulfilmentType(),
      paymentMethod: this.paymentMethod(),
      coupon: g.couponEligible ? this.appliedCoupon() : undefined,
    });
    if (created) this.lastOrders.set([created]);
  }

  checkoutSelected(groups: GroupSummary[], area: DeliveryArea, userAddresses: SavedAddress[]): void {
    if (groups.length === 0) return;
    if (!this.stateSvc.state().user) {
      this.stateSvc.requireAuthFromCart('login');
      return;
    }
    const finalAddr = this.persistNewAddressIfNeeded(area, userAddresses);
    const created = this.stateSvc.placeMultipleOrders(
      groups.map((g) => ({
        businessId: g.bizId,
        locationId: g.locId,
        coupon: g.couponEligible ? this.appliedCoupon() : undefined,
      })),
      {
        area,
        address: finalAddr,
        fulfilmentType: this.fulfilmentType(),
        paymentMethod: this.paymentMethod(),
      }
    );
    if (created.length > 0) this.lastOrders.set(created);
  }

  getSingleBtnLabel(g: GroupSummary, area: DeliveryArea, currentUserId: string | null): string {
    const ct = this.langSvc.t().cart;
    if (!g.deliversHere) {
      return `${ct.cannotDeliverTo} ${this.langSvc.locArea(area.name)}, ${this.langSvc.locDistrict(area.district)}`;
    }
    if (!g.meetsMin) {
      return `${ct.minimumRequired}: ${this.langSvc.fmtPrice(g.minOrderPaisa)}`;
    }
    if (!currentUserId) {
      return `${ct.signInToCheckout} · ${this.langSvc.fmtPrice(g.totalPaisa, true)}`;
    }
    return this.langSvc.lang() === 'bn'
      ? `${g.branchLabel} ${ct.onlySuffix} ${ct.checkoutOnly} · ${this.langSvc.fmtPrice(g.totalPaisa, true)}`
      : `${ct.checkoutOnly} ${g.branchLabel} ${ct.onlySuffix} · ${this.langSvc.fmtPrice(g.totalPaisa, true)}`;
  }

  getBatchBtnLabel(
    selCount: number,
    readyCount: number,
    grandTotal: number,
    currentUserId: string | null
  ): string {
    const ct = this.langSvc.t().cart;
    if (selCount === 0) return ct.selectAtLeastOne;
    if (!currentUserId) {
      return `${ct.signInCheckoutSelected} (${this.langSvc.fmtNum(selCount)}) · ${this.langSvc.fmtPrice(grandTotal, true)}`;
    }
    if (selCount === readyCount && readyCount > 1) {
      return `${ct.checkoutAll} (${this.langSvc.fmtNum(selCount)}) · ${this.langSvc.fmtPrice(grandTotal, true)}`;
    }
    return `${ct.checkoutSelected} (${this.langSvc.fmtNum(selCount)}) · ${this.langSvc.fmtPrice(grandTotal, true)}`;
  }
}
