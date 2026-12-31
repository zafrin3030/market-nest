import { Component, computed, inject, signal } from '@angular/core';
import type { CategoryTreeNode, Product, ProductCategoryDto } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { CategoryTreeNodeComponent } from '../../shared/components/category-tree-node/category-tree-node.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { TiltCardDirective } from '../../shared/directives/tilt-card.directive';
import { getCategorySubtitle, getCategoryVisual } from '../../shared/utils/category-visuals';

type SortOption = 'featured' | 'nameAsc' | 'nameDesc' | 'newest';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [IconComponent, CategoryTreeNodeComponent, ProductCardComponent, TiltCardDirective],
  template: `
    @let t = langSvc.t();
    @let cp = t.categoriesPage;
    @let catT = t.catalog;
    @let st = stateSvc.state();
    @let viewMode = effectiveViewMode();
    @let path = activePath();
    @let currentNode = activeNode();
    @let roots = rootNodes();
    @let children = activeChildren();
    @let treeStatus = stateSvc.categoryTreeStatus();
    @let catsStatus = stateSvc.categoriesStatus();
    @let prods = filteredCategoryProducts();
    @let prodsStatus = stateSvc.categoryProductsStatus();
    @let lang = langSvc.lang();

    <main class="mn-cream-canvas text-abyssal min-h-[78vh]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 sm:pb-20">
        @if (viewMode === 'all') {
          <!-- ======================== CATEGORY PAGE (Image 1) ======================== -->
          <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7 sm:mb-8">
            <div class="max-w-2xl">
              <p class="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9822B] mb-3.5">
                <span class="w-8 h-px bg-[#D9822B]/60" aria-hidden="true"></span>
                <span>{{ cp.kicker }}</span>
              </p>
              <h1
                class="font-display font-bold text-3xl sm:text-4xl lg:text-[50px] tracking-[-0.03em] leading-[1.06] text-abyssal"
                style="text-wrap: balance"
              >
                {{ cp.title }}
              </h1>
              <p class="mt-3.5 text-sm sm:text-[15px] text-slate-muted leading-relaxed max-w-xl">
                {{ cp.subtitle }}
              </p>
            </div>

            <div class="hidden lg:flex items-center gap-3 pb-2 shrink-0">
              <span class="w-10 h-px bg-[#D8CFC0]" aria-hidden="true"></span>
              <p class="text-[12.5px] font-medium text-slate-muted">
                {{ cp.tagline }}
              </p>
              <span class="w-1.5 h-1.5 rounded-full bg-burning-flame" aria-hidden="true"></span>
            </div>
          </header>

          <!-- Interactive Filter Chips -->
          @if (roots.length > 0) {
            <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-7 sm:mb-8">
              <button
                type="button"
                (click)="stateSvc.openAllCategories()"
                class="px-4 py-1.5 rounded-full text-[13px] font-semibold bg-abyssal text-[#F2EDE3] shadow-[0_6px_16px_-8px_rgba(27,38,50,0.5)] transition-colors whitespace-nowrap shrink-0"
              >
                {{ cp.allFilterChip }}
              </button>
              @for (root of roots; track root.id) {
                <button
                  type="button"
                  (click)="openCategoryNode(root)"
                  class="px-4 py-1.5 rounded-full text-[13px] font-medium bg-[#FCF9F4] border border-[#E7DFD2] text-abyssal hover:border-burning-flame hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  {{ root.name }}
                </button>
              }
            </div>
          }

          <!-- Category Grid -->
          @if (roots.length > 0) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              @for (root of roots; track root.id; let idx = $index) {
                @let img = getImageUrl(root.id);
                @let vis = getNodeVisual(root, idx);
                @let desc = getNodeSubtitle(root);
                <button
                  type="button"
                  appTiltCard
                  [tiltMax]="4.5"
                  (click)="openCategoryNode(root)"
                  [style.animation-delay.ms]="Math.min(idx * 45, 360)"
                  class="mn-tilt-card mn-stagger group relative text-left rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] hover:border-burning-flame/70 p-2.5 flex flex-col cursor-pointer transition-colors hover:shadow-[0_18px_38px_-22px_rgba(27,38,50,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burning-flame"
                >
                  <div class="mn-tilt-shine rounded-[20px]"></div>

                  <!-- Soft Pastel / Image Area -->
                  <div
                    class="relative h-32 w-full rounded-[14px] overflow-hidden flex items-center justify-center"
                    [style.background]="vis.softWash"
                  >
                    @if (img) {
                      <img
                        [src]="img"
                        [alt]="root.name"
                        referrerpolicy="no-referrer"
                        class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    } @else {
                      <div
                        class="w-24 h-24 rounded-full blur-2xl absolute -bottom-6 -right-4 transition-transform duration-500 group-hover:scale-125"
                        [style.background]="vis.blobColor"
                      ></div>
                      <div
                        class="w-16 h-16 rounded-full blur-xl absolute -top-4 -left-4 opacity-70"
                        [style.background]="vis.blobColor"
                      ></div>
                      <span
                        class="relative z-10 w-13 h-13 rounded-2xl flex items-center justify-center shadow-[0_10px_24px_-12px_rgba(27,38,50,0.26)] border border-white/80 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105"
                        [style.background]="vis.iconBg"
                        [style.color]="vis.iconColor"
                      >
                        <app-icon [name]="vis.icon" iconClass="w-6 h-6" [strokeWidth]="1.6" />
                      </span>
                    }
                  </div>

                  <!-- Card Footer -->
                  <div class="px-2 pt-3 pb-1.5 flex items-end justify-between gap-3 flex-1 w-full">
                    <div class="min-w-0">
                      <h2 class="font-display font-bold text-[16px] leading-snug text-abyssal group-hover:text-truffle-trouble transition-colors truncate">
                        {{ root.name }}
                      </h2>
                      <p class="mt-0.5 text-[12px] leading-snug text-slate-muted line-clamp-2">
                        {{ desc }}
                      </p>
                    </div>
                    <span
                      class="w-8 h-8 rounded-full border border-[#E5DDD0] bg-white/80 group-hover:bg-burning-flame group-hover:border-burning-flame text-abyssal flex items-center justify-center shrink-0 transition-all duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              }
            </div>
          } @else if (
            treeStatus === 'loading' ||
            treeStatus === 'idle' ||
            catsStatus === 'loading' ||
            catsStatus === 'idle'
          ) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              @for (s of [0, 1, 2, 3, 4, 5, 6, 7]; track s) {
                <div class="rounded-[20px] border border-[#E7DFD2] bg-[#FCF9F4] p-2.5 animate-pulse">
                  <div class="h-32 rounded-[14px] bg-[#EFE7D9]"></div>
                  <div class="px-2 pt-3 pb-1.5 space-y-2">
                    <div class="h-4 w-2/3 rounded bg-[#EFE7D9]"></div>
                    <div class="h-3 w-5/6 rounded bg-[#EFE7D9]"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (treeStatus === 'error' && catsStatus === 'error') {
            <div class="rounded-[22px] border border-[#E7DFD2] bg-[#FCF9F4] p-12 text-center space-y-3">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-truffle-trouble flex items-center justify-center">
                <app-icon name="alert-circle" iconClass="w-5 h-5" />
              </div>
              <h2 class="font-display font-bold text-xl text-abyssal">
                {{ t.states.errorCategoriesTitle }}
              </h2>
              <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
              <button
                type="button"
                (click)="retryLoad()"
                class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
              >
                <span>{{ t.states.retry }}</span>
              </button>
            </div>
          } @else {
            <div class="rounded-[22px] border border-[#E7DFD2] bg-[#FCF9F4] p-12 text-center space-y-2">
              <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-blue-fantastic flex items-center justify-center mb-1">
                <app-icon name="grid" iconClass="w-5 h-5" />
              </div>
              <h2 class="font-display font-bold text-xl text-abyssal">
                {{ t.states.emptyCategoriesTitle }}
              </h2>
              <p class="text-sm text-slate-muted max-w-lg mx-auto">
                {{ t.states.emptyCategoriesDesc }}
              </p>
            </div>
          }
        } @else if (viewMode === 'subcategories' && currentNode) {
          <!-- ======================== SUBCATEGORY PAGE (Image 2) ======================== -->
          <!-- Breadcrumb -->
          <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-muted mb-6">
            <button
              type="button"
              (click)="stateSvc.openAllCategories()"
              class="hover:text-abyssal transition-colors font-medium"
            >
              {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
            </button>
            @for (crumb of path; track crumb.id; let isLast = $last) {
              <app-icon name="chevron-right" iconClass="w-3.5 h-3.5 text-[#C7BCAE] shrink-0" />
              @if (isLast) {
                <span class="font-semibold text-abyssal">{{ crumb.name }}</span>
              } @else {
                <button
                  type="button"
                  (click)="openBreadcrumbNode(crumb)"
                  class="hover:text-abyssal transition-colors font-medium"
                >
                  {{ crumb.name }}
                </button>
              }
            }
          </nav>

          <!-- Header -->
          <header class="mb-7 sm:mb-8 max-w-2xl">
            <p class="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9822B] mb-2.5">
              <span class="w-8 h-px bg-[#D9822B]/60" aria-hidden="true"></span>
              <span>{{ currentNode.name }}</span>
            </p>
            <h1
              class="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.03em] leading-[1.08] text-abyssal"
              style="text-wrap: balance"
            >
              {{ cp.explorePrefix }} {{ currentNode.name }}
            </h1>
            <p class="mt-2.5 text-sm sm:text-[15px] text-slate-muted leading-relaxed">
              {{ getNodeSubtitle(currentNode) }}
            </p>
          </header>

          <!-- Mobile Tree Toggle -->
          <div class="lg:hidden mb-4">
            <button
              type="button"
              (click)="mobileFiltersOpen.set(!mobileFiltersOpen())"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FCF9F4] border border-[#E7DFD2] text-xs font-semibold text-abyssal"
            >
              <app-icon name="list" iconClass="w-3.5 h-3.5" />
              <span>{{ cp.allCategories }}</span>
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 items-start">
            <!-- Left Recursive Category Tree Sidebar -->
            <aside
              [class]="'rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-4 lg:sticky lg:top-24 ' + (mobileFiltersOpen() ? 'block' : 'hidden lg:block')"
            >
              <h2 class="px-2 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-muted">
                {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
              </h2>
              <ul role="tree" class="space-y-1">
                @for (root of roots; track root.id) {
                  <app-category-tree-node
                    [node]="root"
                    [depth]="0"
                    [activeId]="currentNode.id"
                    [expandPathIds]="expandPathIds()"
                    (select)="openCategoryNode($event)"
                  />
                }
              </ul>
            </aside>

            <!-- Right Subcategory Cards + Full-width CTA -->
            <div class="space-y-6 min-w-0">
              <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                @for (child of children; track child.id; let idx = $index) {
                  @let img = getImageUrl(child.id);
                  @let vis = getNodeVisual(child, idx + 2);
                  @let desc = getNodeSubtitle(child);
                  <button
                    type="button"
                    appTiltCard
                    [tiltMax]="4.5"
                    (click)="openCategoryNode(child)"
                    [style.animation-delay.ms]="Math.min(idx * 45, 320)"
                    class="mn-tilt-card mn-stagger group relative text-left rounded-[20px] bg-[#FCF9F4] border border-[#E7DFD2] hover:border-burning-flame/70 p-2.5 flex flex-col cursor-pointer transition-colors hover:shadow-[0_18px_38px_-22px_rgba(27,38,50,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burning-flame"
                  >
                    <div class="mn-tilt-shine rounded-[20px]"></div>

                    <div
                      class="relative h-32 w-full rounded-[14px] overflow-hidden flex items-center justify-center"
                      [style.background]="vis.softWash"
                    >
                      @if (img) {
                        <img
                          [src]="img"
                          [alt]="child.name"
                          referrerpolicy="no-referrer"
                          class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      } @else {
                        <div
                          class="w-24 h-24 rounded-full blur-2xl absolute -bottom-6 -right-4 transition-transform duration-500 group-hover:scale-125"
                          [style.background]="vis.blobColor"
                        ></div>
                        <span
                          class="relative z-10 w-13 h-13 rounded-2xl flex items-center justify-center shadow-[0_10px_24px_-12px_rgba(27,38,50,0.26)] border border-white/80 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105"
                          [style.background]="vis.iconBg"
                          [style.color]="vis.iconColor"
                        >
                          <app-icon [name]="vis.icon" iconClass="w-6 h-6" [strokeWidth]="1.6" />
                        </span>
                      }
                    </div>

                    <div class="px-2 pt-3 pb-1.5 flex items-end justify-between gap-3 flex-1 w-full">
                      <div class="min-w-0">
                        <h3 class="font-display font-bold text-[16px] leading-snug text-abyssal group-hover:text-truffle-trouble transition-colors truncate">
                          {{ child.name }}
                        </h3>
                        <p class="mt-0.5 text-[12px] leading-snug text-slate-muted line-clamp-1">
                          {{ desc }}
                        </p>
                      </div>
                      <span
                        class="w-8 h-8 rounded-full border border-[#E5DDD0] bg-white/80 group-hover:bg-burning-flame group-hover:border-burning-flame text-abyssal flex items-center justify-center shrink-0 transition-all duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        <app-icon name="arrow-right" iconClass="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                }
              </div>

              <!-- Bottom Full-Width Warm CTA Banner -->
              <div class="rounded-[22px] border border-[#E7DFD2] bg-gradient-to-r from-[#FCF9F4] via-[#FAF1E4] to-[#F6E6D0] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="flex items-center gap-4 min-w-0">
                  <span class="w-11 h-11 rounded-2xl bg-[#FFE7CC] border border-[#F5D3AE] text-abyssal flex items-center justify-center shrink-0">
                    <app-icon [name]="getNodeVisual(currentNode, 0).icon" iconClass="w-5 h-5" [strokeWidth]="1.7" />
                  </span>
                  <div class="min-w-0">
                    <h2 class="font-display font-bold text-base sm:text-lg text-abyssal truncate">
                      {{ cp.viewAllIn }} {{ currentNode.name }} {{ cp.productsWord }}
                    </h2>
                    <p class="text-[13px] text-slate-muted mt-0.5">
                      {{ cp.browseCollection }}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="stateSvc.openCategoryProducts(currentNode)"
                  class="group inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-[13.5px] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <span>{{ cp.shopNow }}</span>
                  <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        } @else {
          <!-- ======================== PRODUCT PAGE (Image 3) ======================== -->
          <!-- Breadcrumb -->
          <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-muted mb-6">
            <button
              type="button"
              (click)="stateSvc.openAllCategories()"
              class="hover:text-abyssal transition-colors font-medium"
            >
              {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
            </button>
            @for (crumb of path; track crumb.id; let isLast = $last) {
              <span class="text-[#C7BCAE]" aria-hidden="true">/</span>
              @if (isLast) {
                <span class="font-semibold text-abyssal">{{ crumb.name }}</span>
              } @else {
                <button
                  type="button"
                  (click)="openBreadcrumbNode(crumb)"
                  class="hover:text-abyssal transition-colors font-medium"
                >
                  {{ crumb.name }}
                </button>
              }
            }
          </nav>

          <!-- Header -->
          <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-8">
            <div class="max-w-2xl">
              <p class="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9822B] mb-2.5">
                <span class="w-8 h-px bg-[#D9822B]/60" aria-hidden="true"></span>
                <span>{{ parentEyebrow() }}</span>
              </p>
              <h1
                class="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-[-0.03em] leading-[1.08] text-abyssal"
                style="text-wrap: balance"
              >
                {{ currentNode ? currentNode.name : cp.allCategories }}
              </h1>
              @if (currentNode) {
                <p class="mt-2.5 text-sm sm:text-[15px] text-slate-muted leading-relaxed">
                  {{ getNodeSubtitle(currentNode) }}
                </p>
              }
            </div>

            @if (prodsStatus === 'loaded') {
              <p class="text-[13px] text-slate-muted tabular-nums shrink-0 sm:pb-1">
                {{ lang === 'bn' ? 'মোট' : 'Showing' }}
                <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(prods.length) }}</span>
                {{ lang === 'bn' ? 'টি পণ্য' : prods.length === 1 ? 'product' : 'products' }}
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
              <span>{{ catT.filters }}</span>
            </button>
            @if (hasActiveProductFilters()) {
              <button
                type="button"
                (click)="resetProductFilters()"
                class="text-xs font-semibold text-truffle-trouble hover:underline"
              >
                {{ catT.resetFilters }}
              </button>
            }
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-7 items-start">
            <!-- Left Warm-White Sidebar: Recursive Tree + Sort Radios + Search -->
            <aside
              [class]="'rounded-[22px] bg-[#FCF9F4] border border-[#E7DFD2] p-4 space-y-5 lg:sticky lg:top-24 ' + (mobileFiltersOpen() ? 'block' : 'hidden lg:block')"
            >
              <!-- Categories Tree -->
              <div>
                <h2 class="px-2 pb-2.5 font-display font-bold text-[14px] text-abyssal">
                  {{ lang === 'bn' ? 'ক্যাটাগরি' : 'Categories' }}
                </h2>
                <ul role="tree" class="space-y-1 max-h-80 overflow-y-auto pr-0.5">
                  @for (root of roots; track root.id) {
                    <app-category-tree-node
                      [node]="root"
                      [depth]="0"
                      [activeId]="currentNode?.id ?? null"
                      [expandPathIds]="expandPathIds()"
                      (select)="openCategoryNode($event)"
                    />
                  }
                </ul>
              </div>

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

              <!-- Search inside category -->
              <div class="pt-4 border-t border-[#EAE2D6] px-1">
                <div class="relative">
                  <app-icon name="search" iconClass="w-3.5 h-3.5 text-slate-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    [value]="productSearch()"
                    (input)="productSearch.set($any($event.target).value)"
                    [placeholder]="catT.searchProducts"
                    class="w-full h-9 pl-8.5 pr-3 rounded-xl bg-[#F4EFE6]/80 border border-[#E7DFD2] text-xs text-abyssal placeholder:text-slate-muted/75 focus:border-burning-flame focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              @if (hasActiveProductFilters()) {
                <button
                  type="button"
                  (click)="resetProductFilters()"
                  class="w-full py-2 rounded-full border border-[#E7DFD2] hover:border-abyssal text-xs font-semibold text-abyssal transition-colors"
                >
                  {{ catT.resetFilters }}
                </button>
              }
            </aside>

            <!-- Right 3-Col Product Grid -->
            <div class="min-w-0">
              @if (prodsStatus === 'loading' || prodsStatus === 'idle') {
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
              } @else if (prodsStatus === 'error') {
                <div class="rounded-[22px] border border-[#E7DFD2] bg-[#FCF9F4] p-12 text-center space-y-3">
                  <div class="w-12 h-12 mx-auto rounded-full bg-[#F4EFE6] text-truffle-trouble flex items-center justify-center">
                    <app-icon name="alert-circle" iconClass="w-5 h-5" />
                  </div>
                  <h2 class="font-display font-bold text-xl text-abyssal">
                    {{ t.states.errorProductsTitle }}
                  </h2>
                  <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
                  @if (currentNode) {
                    <button
                      type="button"
                      (click)="stateSvc.loadCategoryProducts(currentNode.id)"
                      class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
                    >
                      <span>{{ t.states.retry }}</span>
                    </button>
                  }
                </div>
              } @else if (prods.length === 0) {
                <div class="rounded-[22px] border border-[#E7DFD2] bg-[#FCF9F4] p-12 sm:p-16 text-center space-y-3">
                  <div class="w-14 h-14 mx-auto rounded-2xl bg-[#F4EFE6] text-blue-fantastic flex items-center justify-center mb-1">
                    <app-icon name="package" iconClass="w-6 h-6" />
                  </div>
                  <h2 class="font-display font-bold text-xl text-abyssal">
                    {{ hasActiveProductFilters() ? catT.noMatchTitle : cp.emptyCategoryProductsTitle }}
                  </h2>
                  <p class="text-sm text-slate-muted max-w-md mx-auto">
                    {{ hasActiveProductFilters() ? catT.noMatchDesc : cp.emptyCategoryProductsDesc }}
                  </p>
                  <div class="pt-3 flex flex-wrap items-center justify-center gap-3">
                    @if (hasActiveProductFilters()) {
                      <button
                        type="button"
                        (click)="resetProductFilters()"
                        class="px-6 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
                      >
                        {{ catT.resetFilters }}
                      </button>
                    }
                    <button
                      type="button"
                      (click)="goBack()"
                      class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#E7DFD2] hover:border-abyssal bg-white text-abyssal text-xs font-semibold transition-colors"
                    >
                      <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
                      <span>{{ backLabel() }}</span>
                    </button>
                    <button
                      type="button"
                      (click)="stateSvc.openAllCategories()"
                      class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors"
                    >
                      <span>{{ cp.allCategories }}</span>
                    </button>
                  </div>
                </div>
              } @else {
                <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  @for (product of prods; track product.slug; let idx = $index) {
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
        }
      </div>
    </main>
  `,
})
export class CategoriesPageComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  protected readonly Math = Math;

  readonly productSearch = signal<string>('');
  readonly sortBy = signal<SortOption>('featured');
  readonly mobileFiltersOpen = signal<boolean>(false);

  private readonly imageById = computed<Map<number, string>>(() => {
    const map = new Map<number, string>();
    for (const cat of this.stateSvc.categories()) {
      if (cat.imageUrl) {
        map.set(cat.id, cat.imageUrl);
      }
    }
    return map;
  });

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

  readonly activePath = computed<CategoryTreeNode[]>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    if (activeId == null) return [];
    const treePath = this.stateSvc.findCategoryPath(activeId);
    if (treePath.length > 0) return treePath;
    const found = this.findInNodes(this.rootNodes(), activeId);
    return found ? [found] : [];
  });

  readonly expandPathIds = computed<number[]>(() => this.activePath().map((n) => n.id));

  readonly activeNode = computed<CategoryTreeNode | null>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    if (activeId == null) return null;
    return this.findInNodes(this.rootNodes(), activeId) ?? this.activePath().at(-1) ?? null;
  });

  readonly activeChildren = computed<CategoryTreeNode[]>(() => {
    return this.activeNode()?.children ?? [];
  });

  readonly effectiveViewMode = computed<'all' | 'subcategories' | 'products'>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    if (activeId == null) return 'all';
    const mode = this.stateSvc.categoryViewMode();
    if (mode === 'all') return 'all';
    if (mode === 'subcategories' && this.activeChildren().length === 0) {
      return 'products';
    }
    return mode;
  });

  readonly parentEyebrow = computed<string>(() => {
    const path = this.activePath();
    if (path.length >= 2) {
      return path[path.length - 2].name;
    }
    return this.langSvc.t().categoriesPage.kicker;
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

  readonly filteredCategoryProducts = computed<Product[]>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    const q = this.productSearch().trim().toLowerCase();
    const sort = this.sortBy();

    let list = this.stateSvc.categoryProducts().filter((p) => p.visible !== false);

    if (activeId != null) {
      const allowedIds = this.stateSvc.descendantCategoryIds(activeId);
      list = list.filter(
        (p) =>
          allowedIds.has(p.categoryId) ||
          (p.subcategoryId != null && allowedIds.has(p.subcategoryId))
      );
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
      );
    }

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

  hasActiveProductFilters(): boolean {
    return this.productSearch().trim().length > 0;
  }

  resetProductFilters(): void {
    this.productSearch.set('');
    this.sortBy.set('featured');
  }

  getImageUrl(categoryId: number): string | undefined {
    return this.imageById().get(categoryId);
  }

  getNodeVisual(node: CategoryTreeNode, idx: number) {
    return getCategoryVisual(node.name, node.slug, idx);
  }

  getNodeSubtitle(node: CategoryTreeNode): string {
    return getCategorySubtitle(node.name, node.slug, this.langSvc.lang());
  }

  backLabel(): string {
    const cp = this.langSvc.t().categoriesPage;
    const mode = this.effectiveViewMode();
    const path = this.activePath();
    const current = this.activeNode();
    if (mode === 'products' && current && current.children.length > 0) {
      return current.name;
    }
    if (path.length >= 2) {
      return path[path.length - 2].name;
    }
    return cp.allCategories;
  }

  goBack(): void {
    const mode = this.effectiveViewMode();
    const path = this.activePath();
    const current = this.activeNode();
    this.resetProductFilters();
    if (mode === 'products' && current && current.children.length > 0) {
      this.stateSvc.openCategoryInCategories(current);
      return;
    }
    if (path.length >= 2) {
      this.stateSvc.openCategoryInCategories(path[path.length - 2]);
      return;
    }
    this.stateSvc.openAllCategories();
  }

  openBreadcrumbNode(node: CategoryTreeNode): void {
    this.resetProductFilters();
    this.mobileFiltersOpen.set(false);
    this.stateSvc.openCategoryInCategories(node);
  }

  openCategoryNode(node: CategoryTreeNode): void {
    this.resetProductFilters();
    this.mobileFiltersOpen.set(false);
    this.stateSvc.openCategoryInCategories(node);
  }

  onQuickAdd(product: Product): void {
    this.stateSvc.addToCart(product, 1);
  }

  retryLoad(): void {
    this.stateSvc.loadCategories();
    this.stateSvc.loadCategoryTree();
  }

  private findInNodes(nodes: CategoryTreeNode[], targetId: number): CategoryTreeNode | null {
    for (const node of nodes) {
      if (node.id === targetId) return node;
      if (node.children.length > 0) {
        const found = this.findInNodes(node.children, targetId);
        if (found) return found;
      }
    }
    return null;
  }
}
