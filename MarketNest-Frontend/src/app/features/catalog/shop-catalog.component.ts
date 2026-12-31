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
import { getShopVisual } from '../../shared/utils/category-visuals';

type SortOption = 'featured' | 'nameAsc' | 'nameDesc' | 'newest';

@Component({
  selector: 'app-shop-catalog',
  standalone: true,
  imports: [IconComponent, ProductCardComponent, CategoryTreeNodeComponent],
  template: `
    @let t = langSvc.t();
    @let c = t.catalog;
    @let st = stateSvc.state();
    @let bizStatus = stateSvc.businessesStatus();
    @let prodStatus = stateSvc.productsStatus();
    @let visibleProducts = filtered();
    @let shops = filteredBusinesses();
    @let roots = rootNodes();
    @let activeCatId = activeCategoryId();
    @let lang = langSvc.lang();

    @if (mode() === 'vendors') {
      <main class="bg-palladian text-abyssal min-h-[75vh]">
        <!-- Editorial Shops Banner -->
        <section class="relative bg-abyssal text-palladian overflow-hidden">
          <div
            class="absolute -top-40 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none opacity-25"
            style="background: radial-gradient(circle, rgba(255,177,98,0.42) 0%, rgba(27,38,50,0) 70%)"
          ></div>
          <div
            class="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full pointer-events-none opacity-20"
            style="background: radial-gradient(circle, rgba(163,81,57,0.42) 0%, rgba(27,38,50,0) 70%)"
          ></div>

          <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <button
              type="button"
              (click)="stateSvc.navigate('home')"
              class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-5"
            >
              <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
              <span>{{ t.categoriesPage.backToMarketplace }}</span>
            </button>

            <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div class="max-w-2xl">
                <p class="text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-3">
                  {{ c.verifiedShopsKicker }}
                </p>
                <h1
                  class="font-display font-bold text-3xl sm:text-4xl lg:text-[48px] tracking-[-0.03em] leading-[1.06] text-palladian"
                  style="text-wrap: balance"
                >
                  {{ c.vendorsTitle }}
                </h1>
                <p class="mt-3.5 text-sm sm:text-base text-palladian/78 leading-relaxed max-w-xl tabular-nums">
                  {{ langSvc.fmtNum(st.businesses.length) }}
                  {{ st.businesses.length === 1 ? c.shopCountSingular : c.shopCountPlural }}
                  <span aria-hidden="true" class="mx-2 text-oatmeal/50">·</span>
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
                  class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-oatmeal/35 hover:border-burning-flame text-palladian hover:text-burning-flame text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{{ t.categoriesPage.viewAllProducts }}</span>
                  <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Shops Directory Grid -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
          @if (st.businesses.length > 0) {
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-oatmeal/70">
              <p class="text-sm text-slate-muted tabular-nums">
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
                  class="w-full h-10 pl-9 pr-3 rounded-full bg-white border border-oatmeal text-xs text-abyssal placeholder:text-slate-muted/70 focus:border-blue-fantastic focus:outline-none"
                />
              </div>
            </div>
          }

          @if (bizStatus === 'loading' || bizStatus === 'idle') {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (s of [0, 1, 2, 3, 4, 5]; track s) {
                <div class="bg-white border border-oatmeal/70 rounded-2xl overflow-hidden animate-pulse">
                  <div class="h-28 bg-warm-surface"></div>
                  <div class="p-6 space-y-3">
                    <div class="h-5 w-2/3 rounded bg-warm-surface"></div>
                    <div class="h-3 w-full rounded bg-warm-surface"></div>
                    <div class="h-9 w-full rounded-full bg-warm-surface mt-4"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (bizStatus === 'error') {
            <div class="bg-white border border-oatmeal rounded-2xl p-12 text-center space-y-3">
              <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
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
            <div class="bg-white border border-oatmeal rounded-2xl p-12 text-center space-y-2">
              <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center mb-1">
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
            <div class="bg-white border border-oatmeal rounded-2xl p-12 text-center space-y-3">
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
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (biz of shops; track biz.id; let idx = $index) {
                @let vis = getBusinessVisual(biz, idx);
                @let count = stateSvc.countVisibleProductsForBusiness(biz.id);
                <article class="gg-card-elevate group bg-white border border-oatmeal/80 hover:border-blue-fantastic/45 rounded-2xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <!-- Curated Shop Header Cover -->
                    <div
                      class="relative h-28 overflow-hidden flex items-center justify-between px-6"
                      [style.background]="vis.gradient"
                    >
                      <div class="absolute inset-0 pointer-events-none" [style.background]="vis.accentGlow"></div>
                      <div class="absolute -right-6 -top-6 w-28 h-28 rounded-full border border-palladian/12 pointer-events-none transition-transform duration-500 group-hover:scale-110"></div>

                      <div class="relative z-10 w-14 h-14 rounded-2xl bg-palladian border border-white/40 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                        @if (biz.logoUrl) {
                          <img
                            [src]="biz.logoUrl"
                            [alt]="biz.name"
                            referrerpolicy="no-referrer"
                            class="w-full h-full object-cover"
                          />
                        } @else {
                          <span class="font-display font-bold text-lg text-abyssal">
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

                    <!-- Body -->
                    <div class="p-6 space-y-2.5">
                      @if (biz.businessStatus || biz.approvalStatus || biz.currencyCode) {
                        <p class="text-[11.5px] text-slate-muted flex items-center flex-wrap gap-1.5">
                          @if (biz.businessStatus === 'INACTIVE') {
                            <span class="font-semibold text-truffle-trouble">{{ c.pendingApproval }}</span>
                          } @else if (biz.businessStatus || biz.approvalStatus) {
                            <span class="font-medium text-blue-fantastic">
                              {{ langSvc.locStatus(biz.businessStatus || biz.approvalStatus || '') }}
                            </span>
                          }
                          @if ((biz.businessStatus || biz.approvalStatus) && biz.currencyCode) {
                            <span aria-hidden="true" class="text-oatmeal">·</span>
                          }
                          @if (biz.currencyCode) {
                            <span class="font-mono text-[11px] tabular-nums">{{ biz.currencyCode }}</span>
                          }
                        </p>
                      }

                      <h2 class="font-display font-bold text-xl text-abyssal group-hover:text-truffle-trouble transition-colors leading-snug">
                        {{ biz.name }}
                      </h2>

                      @if (biz.description) {
                        <p class="text-sm text-slate-muted leading-relaxed line-clamp-2">
                          {{ biz.description }}
                        </p>
                      }
                    </div>
                  </div>

                  <div class="px-6 pb-6">
                    <button
                      type="button"
                      (click)="browseBusiness(biz)"
                      class="group/btn inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-bold transition-colors"
                    >
                      <span>{{ c.browseStorefront }}</span>
                      <app-icon name="arrow-right" iconClass="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              }
            </div>
          }
        </section>
      </main>
    } @else {
      <!-- Full Shop / Products Catalog View -->
      <main class="bg-palladian text-abyssal min-h-[75vh]">
        <!-- Editorial Header -->
        <section class="relative bg-abyssal text-palladian overflow-hidden">
          <div
            class="absolute -top-40 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none opacity-25"
            style="background: radial-gradient(circle, rgba(255,177,98,0.42) 0%, rgba(27,38,50,0) 70%)"
          ></div>
          <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-2.5">
                  {{ c.verifiedShopsKicker }}
                </p>
                <h1 class="font-display font-bold text-3xl sm:text-4xl lg:text-[44px] tracking-[-0.03em] leading-[1.08] text-palladian">
                  @if (activeBusinessName()) {
                    {{ activeBusinessName() }}
                  } @else {
                    {{ c.catalogTitle }}
                  }
                </h1>
                <p class="mt-2.5 text-sm text-palladian/78 tabular-nums">
                  {{ langSvc.fmtNum(visibleProducts.length) }} {{ c.listings }}
                  @if (activeBusinessName()) {
                    <span aria-hidden="true" class="mx-2 text-oatmeal/50">·</span>
                    <button
                      type="button"
                      (click)="clearBusinessFilter()"
                      class="underline underline-offset-2 hover:text-burning-flame transition-colors"
                    >
                      {{ c.clearShopFilter }}
                    </button>
                  } @else {
                    <span aria-hidden="true" class="mx-2 text-oatmeal/50">·</span>
                    {{ c.acrossAllZones }}
                  }
                </p>
              </div>

              <button
                type="button"
                (click)="stateSvc.navigate('vendors')"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-oatmeal/35 hover:border-burning-flame text-palladian hover:text-burning-flame text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <app-icon name="store" iconClass="w-3.5 h-3.5" />
                <span>{{ c.allShopsLabel }}</span>
              </button>
            </div>
          </div>
        </section>

        <!-- Quick-Filter Category Strip -->
        @if (roots.length > 0) {
          <div class="bg-warm-surface/90 border-b border-oatmeal/75">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5">
                <button
                  type="button"
                  (click)="onCategoryChange('all')"
                  [class]="'px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (stateSvc.selectedCategory() === 'all' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal hover:bg-palladian')"
                >
                  {{ c.allCategoriesLabel }}
                </button>
                @for (root of roots; track root.id) {
                  <button
                    type="button"
                    (click)="onTreeSelect(root)"
                    [class]="'px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (activeCatId === root.id ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal hover:bg-palladian')"
                  >
                    {{ root.name }}
                  </button>
                }
              </div>
            </div>
          </div>
        }

        <!-- 2-Column Sidebar + Products Grid -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div class="grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)] gap-8 items-start">
            <!-- Mobile Filter Toggle -->
            <div class="lg:hidden flex items-center justify-between gap-3">
              <button
                type="button"
                (click)="mobileFiltersOpen.set(!mobileFiltersOpen())"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-oatmeal text-xs font-semibold text-abyssal"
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

            <!-- Left Filter Sidebar -->
            <aside [class]="'space-y-6 lg:sticky lg:top-24 ' + (mobileFiltersOpen() ? 'block' : 'hidden lg:block')">
              <div class="rounded-2xl bg-white border border-oatmeal/80 p-5 space-y-6">
                <!-- Search -->
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-muted mb-2.5">
                    {{ lang === 'bn' ? 'অনুসন্ধান' : 'Search' }}
                  </label>
                  <div class="relative">
                    <app-icon name="search" iconClass="w-4 h-4 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      [value]="stateSvc.searchQuery()"
                      (input)="stateSvc.searchQuery.set($any($event.target).value)"
                      [placeholder]="c.searchProducts"
                      class="w-full h-10 pl-9 pr-3 rounded-xl bg-palladian/50 border border-oatmeal text-xs text-abyssal placeholder:text-slate-muted/70 focus:border-blue-fantastic focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <!-- Category Tree -->
                @if (roots.length > 0) {
                  <div class="pt-5 border-t border-oatmeal/60">
                    <div class="flex items-center justify-between mb-2.5">
                      <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-muted">
                        {{ c.allCategoriesLabel }}
                      </h3>
                      @if (stateSvc.selectedCategory() !== 'all') {
                        <button
                          type="button"
                          (click)="onCategoryChange('all')"
                          class="text-[11px] font-semibold text-truffle-trouble hover:underline"
                        >
                          {{ c.clearShopFilter }}
                        </button>
                      }
                    </div>
                    <ul role="tree" class="space-y-0.5 max-h-72 overflow-y-auto pr-1">
                      @for (root of roots; track root.id) {
                        <app-category-tree-node
                          [node]="root"
                          [depth]="0"
                          [compact]="true"
                          [activeId]="activeCatId ?? null"
                          (select)="onTreeSelect($event)"
                        />
                      }
                    </ul>
                  </div>
                }

                <!-- Shops List -->
                @if (st.businesses.length > 0) {
                  <div class="pt-5 border-t border-oatmeal/60">
                    <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-muted mb-2.5">
                      {{ c.allShopsLabel }}
                    </h3>
                    <div class="space-y-1 max-h-56 overflow-y-auto pr-1">
                      <button
                        type="button"
                        (click)="clearBusinessFilter()"
                        [class]="'w-full px-3 py-1.5 rounded-lg text-left text-xs transition-colors ' + (stateSvc.selectedBusinessId() === 'all' ? 'bg-abyssal text-burning-flame font-semibold' : 'text-slate-muted hover:bg-warm-surface/70 hover:text-abyssal')"
                      >
                        {{ c.allShopsLabel }}
                      </button>
                      @for (biz of st.businesses; track biz.id) {
                        @let activeBiz = stateSvc.selectedBusinessId() === biz.name;
                        <button
                          type="button"
                          (click)="selectBusinessFilter(biz)"
                          [class]="'w-full px-3 py-1.5 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors ' + (activeBiz ? 'bg-abyssal text-burning-flame font-semibold' : 'text-slate-muted hover:bg-warm-surface/70 hover:text-abyssal')"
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
                    class="w-full py-2.5 rounded-xl border border-oatmeal hover:border-truffle-trouble text-xs font-semibold text-abyssal hover:text-truffle-trouble transition-colors"
                  >
                    {{ c.resetFilters }}
                  </button>
                }
              </div>
            </aside>

            <!-- Right Products Content -->
            <div class="min-w-0 space-y-6">
              <!-- Toolbar -->
              <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-oatmeal/75">
                <p class="text-sm text-slate-muted tabular-nums">
                  <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(visibleProducts.length) }}</span>
                  {{ c.listings }}
                </p>

                <div class="flex items-center gap-3">
                  <select
                    [value]="sortBy()"
                    (change)="sortBy.set($any($event.target).value)"
                    [attr.aria-label]="c.sortAria"
                    class="h-9 px-3 rounded-full bg-white border border-oatmeal text-xs font-medium text-abyssal focus:border-blue-fantastic focus:outline-none"
                  >
                    <option value="featured">{{ c.sortPopular }}</option>
                    <option value="nameAsc">{{ c.sortNameAsc }}</option>
                    <option value="nameDesc">{{ c.sortNameDesc }}</option>
                    <option value="newest">{{ c.sortNewest }}</option>
                  </select>

                  <div class="inline-flex items-center p-0.5 rounded-full bg-white border border-oatmeal">
                    <button
                      type="button"
                      (click)="productViewMode.set('grid')"
                      [attr.aria-label]="c.gridView"
                      [class]="'w-8 h-8 rounded-full flex items-center justify-center transition-colors ' + (productViewMode() === 'grid' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                    >
                      <app-icon name="grid" iconClass="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="productViewMode.set('list')"
                      [attr.aria-label]="c.listView"
                      [class]="'w-8 h-8 rounded-full flex items-center justify-center transition-colors ' + (productViewMode() === 'list' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                    >
                      <app-icon name="list" iconClass="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              @if (prodStatus === 'loading' || prodStatus === 'idle') {
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  @for (s of [0, 1, 2, 3, 4, 5]; track s) {
                    <div class="bg-white border border-oatmeal/70 rounded-2xl overflow-hidden animate-pulse">
                      <div class="aspect-[4/3] bg-warm-surface"></div>
                      <div class="p-5 space-y-2.5">
                        <div class="h-3 w-1/3 rounded bg-warm-surface"></div>
                        <div class="h-4 w-3/4 rounded bg-warm-surface"></div>
                        <div class="pt-3 border-t border-oatmeal/40 flex justify-between">
                          <div class="h-3 w-20 rounded bg-warm-surface"></div>
                          <div class="h-7 w-16 rounded-full bg-warm-surface"></div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else if (prodStatus === 'error') {
                <div class="bg-white border border-oatmeal rounded-2xl p-12 text-center space-y-3">
                  <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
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
                <div class="bg-white border border-oatmeal rounded-2xl p-12 text-center space-y-2">
                  <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center mb-1">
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
                <div class="bg-white border border-oatmeal rounded-2xl p-12 sm:p-16 text-center space-y-3">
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
                <div
                  [class]="
                    productViewMode() === 'list'
                      ? 'flex flex-col gap-4'
                      : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                  "
                >
                  @for (product of visibleProducts; track product.slug) {
                    <app-product-card
                      [product]="product"
                      [businessName]="stateSvc.getBusinessName(product.businessId)"
                      [categoryName]="stateSvc.getCategoryName(product.subcategoryId || product.categoryId)"
                      [viewMode]="productViewMode()"
                      [wished]="st.wishlist.includes(product.slug)"
                      (toggleWish)="stateSvc.toggleWish($event)"
                      (openDetail)="stateSvc.detailProduct.set($event)"
                      (quickAdd)="onQuickAdd($event)"
                    />
                  }
                </div>
              }
            </div>
          </div>
        </section>
      </main>
    }
  `,
})
export class ShopCatalogComponent {
  private readonly route = inject(ActivatedRoute);
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);

  readonly shopSearch = signal<string>('');
  readonly sortBy = signal<SortOption>('featured');
  readonly productViewMode = signal<'grid' | 'list'>('grid');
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
