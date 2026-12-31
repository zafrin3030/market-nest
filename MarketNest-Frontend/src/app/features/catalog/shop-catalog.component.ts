import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import type { BusinessDto, CategoryTreeNode, ProductCategoryDto, ProductDto } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { CategoryTreeNodeComponent } from '../../shared/components/category-tree-node/category-tree-node.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { TiltCardDirective } from '../../shared/directives/tilt-card.directive';
import { getShopVisual } from '../../shared/utils/category-visuals';

type SortOption = 'featured' | 'nameAsc' | 'nameDesc' | 'newest';

@Component({
  selector: 'app-shop-catalog',
  standalone: true,
  imports: [IconComponent, ProductCardComponent, CategoryTreeNodeComponent, TiltCardDirective],
  template: `
    @let t = langSvc.t();
    @let c = t.catalog;
    @let cp = t.categoriesPage;
    @let st = stateSvc.state();
    @let bizStatus = stateSvc.businessesStatus();
    @let prodStatus = stateSvc.productsStatus();
    @let visibleProducts = filtered();
    @let shops = filteredBusinesses();
    @let roots = rootNodes();
    @let activeCatId = activeCategoryId();
    @let lang = langSvc.lang();

    @if (mode() === 'vendors') {
      <main class="mn-cream-canvas text-abyssal min-h-[78vh]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-20 space-y-8">
          <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div class="max-w-2xl">
              <p class="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9822B] mb-3">
                <span class="w-8 h-px bg-[#D9822B]/60" aria-hidden="true"></span>
                <span>{{ c.verifiedShopsKicker }}</span>
              </p>
              <h1
                class="font-display font-bold text-3xl sm:text-4xl lg:text-[46px] tracking-[-0.03em] leading-[1.06] text-abyssal"
                style="text-wrap: balance"
              >
                {{ c.vendorsTitle }}
              </h1>
              <p class="mt-3 text-sm sm:text-[15px] text-slate-muted leading-relaxed max-w-xl">
                {{ c.vendorsSubAll }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3 shrink-0">
              @if (st.user) {
                <button
                  type="button"
                  (click)="stateSvc.openAuthModal('apply')"
                  class="px-5 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors whitespace-nowrap"
                >
                  {{ c.applyBusiness }}
                </button>
              }
              <button
                type="button"
                (click)="browseAllProducts()"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FCF9F4] border border-[#E7DFD2] hover:border-abyssal text-abyssal text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>{{ cp.viewAllProducts }}</span>
                <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          @if (st.businesses.length > 0) {
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5DDD0]">
              <p class="text-[13px] text-slate-muted tabular-nums">
                <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(shops.length) }}</span>
                {{ shops.length === 1 ? c.shopCountSingular : c.shopCountPlural }}
              </p>
              <div class="relative sm:w-72">
                <app-icon name="search" iconClass="w-4 h-4 text-slate-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  [value]="shopSearch()"
                  (input)="shopSearch.set($any($event.target).value)"
                  [placeholder]="c.searchShops"
                  class="w-full h-10 pl-9 pr-3 rounded-full bg-[#FCF9F4] border border-[#E7DFD2] text-xs text-abyssal placeholder:text-slate-muted/75 focus:border-burning-flame focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          }

          @if (bizStatus === 'loading' || bizStatus === 'idle') {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              @for (s of [0, 1, 2, 3, 4, 5]; track s) {
                <div class="rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] p-2.5 animate-pulse">
                  <div class="h-28 rounded-[14px] bg-[#EFE7D9]"></div>
                  <div class="p-4 space-y-3">
                    <div class="h-5 w-2/3 rounded bg-[#EFE7D9]"></div>
                    <div class="h-3 w-full rounded bg-[#EFE7D9]"></div>
                    <div class="h-9 w-full rounded-full bg-[#EFE7D9] mt-3"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (bizStatus === 'error') {
            <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 text-center space-y-3">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-truffle-trouble flex items-center justify-center">
                <app-icon name="alert-circle" iconClass="w-5 h-5" />
              </div>
              <h2 class="font-display font-bold text-xl text-abyssal">
                {{ t.states.errorShopsTitle }}
              </h2>
              <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
              <button
                type="button"
                (click)="stateSvc.loadBusinesses()"
                class="mt-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
              >
                {{ t.states.retry }}
              </button>
            </div>
          } @else if (st.businesses.length === 0) {
            <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 text-center space-y-2">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-blue-fantastic flex items-center justify-center mb-1">
                <app-icon name="store" iconClass="w-5 h-5" />
              </div>
              <h2 class="font-display font-bold text-xl text-abyssal">
                {{ t.states.emptyShopsTitle }}
              </h2>
              <p class="text-sm text-slate-muted max-w-lg mx-auto">
                {{ t.states.emptyShopsDesc }}
              </p>
            </div>
          } @else if (shops.length === 0) {
            <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 text-center space-y-3">
              <h2 class="font-display font-bold text-xl text-abyssal">{{ c.noMatchTitle }}</h2>
              <p class="text-sm text-slate-muted">{{ c.noMatchDesc }}</p>
              <button
                type="button"
                (click)="shopSearch.set('')"
                class="mt-1 px-5 py-2 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors"
              >
                {{ c.resetFilters }}
              </button>
            </div>
          } @else {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              @for (biz of shops; track biz.id; let idx = $index) {
                @let vis = getBusinessVisual(biz, idx);
                @let count = stateSvc.countVisibleProductsForBusiness(biz.id);
                <article
                  appTiltCard
                  [tiltMax]="3.5"
                  [style.animation-delay.ms]="Math.min(idx * 45, 320)"
                  class="mn-tilt-card mn-stagger group relative rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] hover:border-burning-flame/70 p-2.5 flex flex-col justify-between transition-colors hover:shadow-[0_18px_38px_-22px_rgba(27,38,50,0.28)]"
                >
                  <div class="mn-tilt-shine rounded-[20px]"></div>
                  <div>
                    <div
                      class="relative h-28 rounded-[14px] overflow-hidden flex items-center justify-between px-5"
                      [style.background]="vis.gradient"
                    >
                      <div class="absolute inset-0 pointer-events-none" [style.background]="vis.accentGlow"></div>
                      <div class="relative z-10 w-13 h-13 rounded-2xl bg-[#FCF9F4] border border-white/50 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                        @if (biz.logoUrl) {
                          <img
                            [src]="biz.logoUrl"
                            [alt]="biz.name"
                            referrerpolicy="no-referrer"
                            class="w-full h-full object-cover"
                          />
                        } @else {
                          <span class="font-display font-bold text-base text-abyssal">
                            {{ vis.initials }}
                          </span>
                        }
                      </div>

                      @if (count > 0) {
                        <span class="relative z-10 text-xs font-medium text-palladian/85 tabular-nums">
                          {{ langSvc.fmtNum(count) }} {{ c.listings }}
                        </span>
                      }
                    </div>

                    <div class="px-3 pt-4 pb-3 space-y-2">
                      <h2 class="font-display font-bold text-lg text-abyssal group-hover:text-truffle-trouble transition-colors leading-snug">
                        {{ biz.name }}
                      </h2>
                      @if (biz.description) {
                        <p class="text-[13px] text-slate-muted leading-relaxed line-clamp-2">
                          {{ biz.description }}
                        </p>
                      }
                    </div>
                  </div>

                  <div class="px-3 pb-2.5 pt-1">
                    <button
                      type="button"
                      (click)="browseBusiness(biz)"
                      class="group/btn inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-[#F2EDE3] hover:text-abyssal text-xs font-bold transition-colors"
                    >
                      <span>{{ c.browseStorefront }}</span>
                      <app-icon name="arrow-right" iconClass="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      </main>
    } @else {
      <!-- Full Shop / Products Catalog View (matches Image 3 warm cream aesthetic) -->
      <main class="mn-cream-canvas text-abyssal min-h-[78vh]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-20">
          <!-- Breadcrumb -->
          <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-muted mb-6">
            <button
              type="button"
              (click)="stateSvc.openAllCategories()"
              class="hover:text-abyssal transition-colors font-medium"
            >
              {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
            </button>
            <span class="text-[#C7BCAE]" aria-hidden="true">/</span>
            @if (activeBusinessName()) {
              <button
                type="button"
                (click)="clearBusinessFilter()"
                class="hover:text-abyssal transition-colors font-medium"
              >
                {{ c.catalogTitle }}
              </button>
              <span class="text-[#C7BCAE]" aria-hidden="true">/</span>
              <span class="font-semibold text-abyssal">{{ activeBusinessName() }}</span>
            } @else if (activeCategoryName()) {
              <button
                type="button"
                (click)="onCategoryChange('all')"
                class="hover:text-abyssal transition-colors font-medium"
              >
                {{ c.catalogTitle }}
              </button>
              <span class="text-[#C7BCAE]" aria-hidden="true">/</span>
              <span class="font-semibold text-abyssal">{{ activeCategoryName() }}</span>
            } @else {
              <span class="font-semibold text-abyssal">{{ c.catalogTitle }}</span>
            }
          </nav>

          <!-- Editorial Warm Header -->
          <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-8">
            <div class="max-w-2xl">
              <p class="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9822B] mb-2.5">
                <span class="w-8 h-px bg-[#D9822B]/60" aria-hidden="true"></span>
                <span>{{ c.verifiedShopsKicker }}</span>
              </p>
              <h1
                class="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.03em] leading-[1.08] text-abyssal"
                style="text-wrap: balance"
              >
                @if (activeBusinessName()) {
                  {{ activeBusinessName() }}
                } @else if (activeCategoryName()) {
                  {{ activeCategoryName() }}
                } @else {
                  {{ c.catalogTitle }}
                }
              </h1>
              <p class="mt-2.5 text-sm sm:text-[15px] text-slate-muted leading-relaxed">
                {{ cp.subtitle }}
              </p>
            </div>

            @if (prodStatus === 'loaded') {
              <p class="text-[13px] text-slate-muted tabular-nums shrink-0 sm:pb-1">
                {{ lang === 'bn' ? 'মোট' : 'Showing' }}
                <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(visibleProducts.length) }}</span>
                {{ lang === 'bn' ? 'টি পণ্য' : visibleProducts.length === 1 ? 'product' : 'products' }}
              </p>
            }
          </header>

          <!-- Mobile Filter Toggle -->
          <div class="lg:hidden flex items-center justify-between gap-3 mb-4">
            <button
              type="button"
              (click)="mobileFiltersOpen.set(!mobileFiltersOpen())"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FCF9F4] border border-[#E7DFD2] text-xs font-semibold text-abyssal"
            >
              <app-icon name="sliders" iconClass="w-3.5 h-3.5" />
              <span>{{ c.filters }}</span>
            </button>
            @if (hasFilters()) {
              <button
                type="button"
                (click)="resetFilters()"
                class="text-xs font-semibold text-truffle-trouble hover:underline"
              >
                {{ c.resetFilters }}
              </button>
            }
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 items-start">
            <!-- Left Warm-White Sidebar -->
            <aside
              [class]="'rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-4 space-y-5 lg:sticky lg:top-24 ' + (mobileFiltersOpen() ? 'block' : 'hidden lg:block')"
            >
              <!-- Recursive Category Tree -->
              @if (roots.length > 0) {
                <div>
                  <div class="flex items-center justify-between px-2 pb-2.5">
                    <h2 class="font-display font-bold text-[14px] text-abyssal">
                      {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
                    </h2>
                    @if (stateSvc.selectedCategory() !== 'all') {
                      <button
                        type="button"
                        (click)="onCategoryChange('all')"
                        class="text-[11px] font-semibold text-[#D9822B] hover:underline"
                      >
                        {{ cp.allFilterChip }}
                      </button>
                    }
                  </div>
                  <ul role="tree" class="space-y-1 max-h-72 overflow-y-auto pr-0.5">
                    @for (root of roots; track root.id) {
                      <app-category-tree-node
                        [node]="root"
                        [depth]="0"
                        [activeId]="activeCatId ?? null"
                        [expandPathIds]="expandPathIds()"
                        (select)="onTreeSelect($event)"
                      />
                    }
                  </ul>
                </div>
              }

              <!-- Sort by Radios -->
              <div class="pt-4 border-t border-[#EAE2D6]">
                <h3 class="px-2 pb-2.5 font-display font-bold text-[13.5px] text-abyssal">
                  {{ cp.sortBy }}
                </h3>
                <div role="radiogroup" [attr.aria-label]="cp.sortBy" class="space-y-1.5 px-1">
                  @for (opt of sortOptions(); track opt.value) {
                    @let selected = sortBy() === opt.value;
                    <button
                      type="button"
                      role="radio"
                      [attr.aria-checked]="selected"
                      (click)="sortBy.set(opt.value)"
                      class="w-full flex items-center gap-2.5 px-1.5 py-1 rounded-lg text-left text-[13px] transition-colors hover:bg-[#F4EFE6]"
                    >
                      <span
                        [class]="
                          'w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ' +
                          (selected ? 'border-[#D9822B] bg-white' : 'border-[#D4C9B9] bg-white')
                        "
                        aria-hidden="true"
                      >
                        @if (selected) {
                          <span class="w-2 h-2 rounded-full bg-[#D9822B]"></span>
                        }
                      </span>
                      <span [class]="selected ? 'font-semibold text-abyssal' : 'text-slate-muted'">
                        {{ opt.label }}
                      </span>
                    </button>
                  }
                </div>
              </div>

              <!-- Search -->
              <div class="pt-4 border-t border-[#EAE2D6] px-1">
                <div class="relative">
                  <app-icon name="search" iconClass="w-3.5 h-3.5 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    [value]="stateSvc.searchQuery()"
                    (input)="stateSvc.searchQuery.set($any($event.target).value)"
                    [placeholder]="c.searchProducts"
                    class="w-full h-9 pl-8.5 pr-3 rounded-xl bg-[#F4EFE6]/80 border border-[#E7DFD2] text-xs text-abyssal placeholder:text-slate-muted/75 focus:border-burning-flame focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <!-- Shops Filter -->
              @if (st.businesses.length > 0) {
                <div class="pt-4 border-t border-[#EAE2D6]">
                  <h3 class="px-2 pb-2 font-display font-bold text-[13.5px] text-abyssal">
                    {{ c.allShopsLabel }}
                  </h3>
                  <div class="space-y-1 max-h-48 overflow-y-auto pr-0.5">
                    <button
                      type="button"
                      (click)="clearBusinessFilter()"
                      [class]="'w-full px-2.5 py-1.5 rounded-lg text-left text-[12.5px] transition-colors ' + (stateSvc.selectedBusinessId() === 'all' ? 'bg-abyssal text-palladian font-semibold' : 'text-slate-muted hover:bg-[#F4EFE6] hover:text-abyssal')"
                    >
                      {{ c.allShopsLabel }}
                    </button>
                    @for (biz of st.businesses; track biz.id) {
                      @let activeBiz = stateSvc.selectedBusinessId() === biz.name;
                      <button
                        type="button"
                        (click)="selectBusinessFilter(biz)"
                        [class]="'w-full px-2.5 py-1.5 rounded-lg text-left text-[12.5px] flex items-center justify-between gap-2 transition-colors ' + (activeBiz ? 'bg-[#FFEBD6] text-abyssal font-semibold' : 'text-slate-muted hover:bg-[#F4EFE6] hover:text-abyssal')"
                      >
                        <span class="truncate">{{ biz.name }}</span>
                      </button>
                    }
                  </div>
                </div>
              }

              @if (hasFilters()) {
                <button
                  type="button"
                  (click)="resetFilters()"
                  class="w-full py-2 rounded-full border border-[#E7DFD2] hover:border-abyssal text-xs font-semibold text-abyssal transition-colors"
                >
                  {{ c.resetFilters }}
                </button>
              }
            </aside>

            <!-- Right 3-Col Product Grid -->
            <div class="min-w-0">
              @if (prodStatus === 'loading' || prodStatus === 'idle') {
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  @for (s of [0, 1, 2, 3, 4, 5]; track s) {
                    <div class="rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] p-2.5 animate-pulse">
                      <div class="aspect-[4/3] rounded-[14px] bg-[#EFE7D9]"></div>
                      <div class="px-2 pt-3.5 pb-2 space-y-2.5">
                        <div class="h-3 w-1/3 rounded bg-[#EFE7D9]"></div>
                        <div class="h-4 w-3/4 rounded bg-[#EFE7D9]"></div>
                        <div class="h-9 w-full rounded-full bg-[#EFE7D9] mt-2"></div>
                      </div>
                    </div>
                  }
                </div>
              } @else if (prodStatus === 'error') {
                <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 text-center space-y-3">
                  <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-truffle-trouble flex items-center justify-center">
                    <app-icon name="alert-circle" iconClass="w-5 h-5" />
                  </div>
                  <h2 class="font-display font-bold text-xl text-abyssal">
                    {{ t.states.errorProductsTitle }}
                  </h2>
                  <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
                  <button
                    type="button"
                    (click)="stateSvc.loadProducts()"
                    class="mt-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
                  >
                    {{ t.states.retry }}
                  </button>
                </div>
              } @else if (stateSvc.visibleProducts().length === 0) {
                <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 text-center space-y-2">
                  <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-blue-fantastic flex items-center justify-center mb-1">
                    <app-icon name="package" iconClass="w-5 h-5" />
                  </div>
                  <h2 class="font-display font-bold text-xl text-abyssal">
                    {{ t.states.emptyProductsTitle }}
                  </h2>
                  <p class="text-sm text-slate-muted max-w-lg mx-auto">
                    {{ t.states.emptyProductsDesc }}
                  </p>
                </div>
              } @else if (visibleProducts.length === 0) {
                <div class="rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-12 sm:p-16 text-center space-y-3">
                  <h2 class="font-display font-bold text-xl text-abyssal">{{ c.noMatchTitle }}</h2>
                  <p class="text-sm text-slate-muted max-w-md mx-auto">{{ c.noMatchDesc }}</p>
                  <button
                    type="button"
                    (click)="resetFilters()"
                    class="mt-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
                  >
                    {{ c.resetFilters }}
                  </button>
                </div>
              } @else {
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  @for (product of visibleProducts; track product.slug; let idx = $index) {
                    <div
                      class="mn-stagger"
                      [style.animation-delay.ms]="Math.min(idx * 40, 320)"
                    >
                      <app-product-card
                        [product]="product"
                        [businessName]="stateSvc.getBusinessName(product.businessId)"
                        [categoryName]="stateSvc.getCategoryName(product.subcategoryId || product.categoryId)"
                        viewMode="grid"
                        [wished]="st.wishlist.includes(product.slug)"
                        (toggleWish)="stateSvc.toggleWish($event)"
                        (openDetail)="stateSvc.detailProduct.set($event)"
                        (quickAdd)="onQuickAdd($event)"
                      />
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </main>
    }
  `,
})
export class ShopCatalogComponent {
  private readonly route = inject(ActivatedRoute);
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);
  protected readonly Math = Math;

  readonly shopSearch = signal<string>('');
  readonly sortBy = signal<SortOption>('featured');
  readonly mobileFiltersOpen = signal<boolean>(false);

  readonly mode = toSignal(
    this.route.data.pipe(map((d): 'shop' | 'vendors' => (d['mode'] === 'vendors' ? 'vendors' : 'shop'))),
    { initialValue: (this.route.snapshot.data['mode'] === 'vendors' ? 'vendors' : 'shop') as 'shop' | 'vendors' }
  );

  readonly rootNodes = computed<CategoryTreeNode[]>(() => {
    const tree = this.stateSvc.categoryTree();
    if (tree.length > 0) return tree;
    const active = this.stateSvc.categories().filter((c) => c.active !== false);
    if (active.length === 0) return [];
    const byOrderThenName = (a: ProductCategoryDto, b: ProductCategoryDto): number => {
      const orderDiff =
        (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);
      if (orderDiff !== 0) return orderDiff;
      return a.name.localeCompare(b.name);
    };
    const activeIds = new Set(active.map((c) => c.id));
    const childrenByParent = new Map<number, ProductCategoryDto[]>();
    const roots: ProductCategoryDto[] = [];
    for (const cat of active) {
      if (cat.parentId == null || cat.parentId === cat.id || !activeIds.has(cat.parentId)) {
        roots.push(cat);
      } else {
        const list = childrenByParent.get(cat.parentId) ?? [];
        list.push(cat);
        childrenByParent.set(cat.parentId, list);
      }
    }
    const build = (cat: ProductCategoryDto, visiting: Set<number>): CategoryTreeNode => {
      visiting.add(cat.id);
      const kids = (childrenByParent.get(cat.id) ?? [])
        .filter((k) => !visiting.has(k.id))
        .sort(byOrderThenName)
        .map((k) => build(k, visiting));
      visiting.delete(cat.id);
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        parentId: cat.parentId ?? null,
        sortOrder: cat.sortOrder ?? null,
        active: cat.active ?? null,
        children: kids,
      };
    };
    return roots.sort(byOrderThenName).map((r) => build(r, new Set<number>()));
  });

  readonly sortOptions = computed<{ value: SortOption; label: string }[]>(() => {
    const c = this.langSvc.t().catalog;
    return [
      { value: 'featured', label: c.sortPopular },
      { value: 'nameAsc', label: c.sortNameAsc },
      { value: 'nameDesc', label: c.sortNameDesc },
      { value: 'newest', label: c.sortNewest },
    ];
  });

  readonly filteredBusinesses = computed<BusinessDto[]>(() => {
    const q = this.shopSearch().trim().toLowerCase();
    const list = this.stateSvc.state().businesses;
    if (!q) return list;
    return list.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description?.toLowerCase().includes(q) ?? false)
    );
  });

  readonly activeBusinessName = computed<string | null>(() => {
    const selected = this.stateSvc.selectedBusinessId();
    return selected && selected !== 'all' ? selected : null;
  });

  readonly activeCategoryId = computed<number | undefined>(() => {
    const selectedSlug = this.stateSvc.selectedCategory();
    if (!selectedSlug || selectedSlug === 'all') return undefined;
    const slugMatch = this.stateSvc.categories().find((c) => c.slug === selectedSlug);
    const rawId = this.stateSvc.selectedCategoryId();
    return rawId != null && (!slugMatch || slugMatch.id === rawId) ? rawId : slugMatch?.id;
  });

  readonly activeCategoryName = computed<string | null>(() => {
    const id = this.activeCategoryId();
    if (id == null) return null;
    return this.stateSvc.categories().find((c) => c.id === id)?.name ?? null;
  });

  readonly expandPathIds = computed<number[]>(() => {
    const id = this.activeCategoryId();
    if (id == null) return [];
    return this.stateSvc.findCategoryPath(id).map((n) => n.id);
  });

  readonly filtered = computed<ProductDto[]>(() => {
    const query = this.stateSvc.searchQuery().trim().toLowerCase();
    const selectedSlug = this.stateSvc.selectedCategory();
    const selectedCatId = this.activeCategoryId();
    const allowedIds =
      selectedCatId !== undefined ? this.stateSvc.descendantCategoryIds(selectedCatId) : null;
    const selectedBizName = this.stateSvc.selectedBusinessId();
    const matchedBiz =
      selectedBizName && selectedBizName !== 'all'
        ? this.stateSvc.state().businesses.find((b) => b.name === selectedBizName)
        : undefined;
    const sort = this.sortBy();

    const list = this.stateSvc.visibleProducts().filter((p) => {
      if (selectedSlug && selectedSlug !== 'all') {
        if (!allowedIds) return false;
        const matchesCategory = allowedIds.has(p.categoryId);
        const matchesSubcategory = p.subcategoryId != null && allowedIds.has(p.subcategoryId);
        if (!matchesCategory && !matchesSubcategory) return false;
      }
      if (selectedBizName && selectedBizName !== 'all') {
        if (matchedBiz && p.businessId !== matchedBiz.id) return false;
      }
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.slug.toLowerCase().includes(query) ||
        (p.description?.toLowerCase().includes(query) ?? false) ||
        (p.status?.toLowerCase().includes(query) ?? false)
      );
    });

    if (sort === 'nameAsc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'nameDesc') {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sort === 'newest') {
      return [...list].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    }
    return list;
  });

  hasFilters(): boolean {
    return (
      this.stateSvc.selectedCategory() !== 'all' ||
      this.stateSvc.selectedBusinessId() !== 'all' ||
      this.stateSvc.searchQuery().trim().length > 0
    );
  }

  getBusinessVisual(biz: BusinessDto, idx: number) {
    return getShopVisual(biz.name, idx);
  }

  onTreeSelect(node: CategoryTreeNode): void {
    this.mobileFiltersOpen.set(false);
    this.stateSvc.selectCategoryNodeAndOpenShop(node);
  }

  onCategoryChange(catSlug: string): void {
    this.stateSvc.selectedCategory.set(catSlug);
    if (!catSlug || catSlug === 'all') {
      this.stateSvc.selectedCategoryId.set(null);
      this.stateSvc.loadProducts();
      return;
    }
    const matched = this.stateSvc.categories().find((c) => c.slug === catSlug);
    this.stateSvc.selectedCategoryId.set(matched ? matched.id : null);
    if (matched) {
      this.stateSvc.selectCategoryNodeAndOpenShop({
        id: matched.id,
        name: matched.name,
        slug: matched.slug,
        parentId: matched.parentId ?? null,
        sortOrder: matched.sortOrder ?? null,
        active: matched.active ?? null,
        children: [],
      });
    }
  }

  browseBusiness(biz: BusinessDto): void {
    this.stateSvc.selectedBusinessId.set(biz.name);
    this.stateSvc.selectedCategory.set('all');
    this.stateSvc.selectedCategoryId.set(null);
    this.stateSvc.loadProducts();
    this.stateSvc.navigate('shop');
  }

  browseAllProducts(): void {
    this.stateSvc.selectedBusinessId.set('all');
    this.stateSvc.selectedCategory.set('all');
    this.stateSvc.selectedCategoryId.set(null);
    this.stateSvc.loadProducts();
    this.stateSvc.navigate('shop');
  }

  selectBusinessFilter(biz: BusinessDto): void {
    this.stateSvc.selectedBusinessId.set(biz.name);
  }

  clearBusinessFilter(): void {
    this.stateSvc.selectedBusinessId.set('all');
  }

  resetFilters(): void {
    this.stateSvc.selectedCategory.set('all');
    this.stateSvc.selectedCategoryId.set(null);
    this.stateSvc.selectedBusinessId.set('all');
    this.stateSvc.setArea('all');
    this.stateSvc.searchQuery.set('');
    this.sortBy.set('featured');
    this.stateSvc.loadProducts();
  }

  onQuickAdd(product: ProductDto): void {
    this.stateSvc.addToCart(product, 1);
  }
}
