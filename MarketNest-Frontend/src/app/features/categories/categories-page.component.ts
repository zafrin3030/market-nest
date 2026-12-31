import { Component, computed, inject, signal } from '@angular/core';
import type { CategoryTreeNode, Product, ProductCategoryDto } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { CategoryTreeNodeComponent } from '../../shared/components/category-tree-node/category-tree-node.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { getCategoryVisual } from '../../shared/utils/category-visuals';

type SortOption = 'featured' | 'nameAsc' | 'nameDesc' | 'newest';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [IconComponent, CategoryTreeNodeComponent, ProductCardComponent],
  template: `
    @let t = langSvc.t();
    @let cp = t.categoriesPage;
    @let catT = t.catalog;
    @let st = stateSvc.state();
    @let viewMode = effectiveViewMode();
    @let path = activePath();
    @let currentNode = activeNode();
    @let roots = rootNodes();
    @let visibleRoots = filteredRootNodes();
    @let children = activeChildren();
    @let visibleChildren = filteredChildren();
    @let treeStatus = stateSvc.categoryTreeStatus();
    @let catsStatus = stateSvc.categoriesStatus();
    @let prods = filteredCategoryProducts();
    @let prodsStatus = stateSvc.categoryProductsStatus();
    @let lang = langSvc.lang();
    @let businesses = st.businesses;

    <main class="bg-palladian text-abyssal min-h-[75vh]">
      <!-- Editorial Dark Header Band -->
      <section class="relative bg-abyssal text-palladian overflow-hidden">
        <div
          class="absolute -top-40 -right-32 w-[500px] h-[500px] rounded-full pointer-events-none opacity-25"
          style="background: radial-gradient(circle, rgba(255,177,98,0.42) 0%, rgba(27,38,50,0) 70%)"
        ></div>
        <div
          class="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full pointer-events-none opacity-20"
          style="background: radial-gradient(circle, rgba(163,81,57,0.45) 0%, rgba(27,38,50,0) 70%)"
        ></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          @if (viewMode === 'all') {
            <button
              type="button"
              (click)="stateSvc.navigate('home')"
              class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-5"
            >
              <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
              <span>{{ cp.backToMarketplace }}</span>
            </button>
          } @else {
            <button
              type="button"
              (click)="goBack()"
              class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-5"
            >
              <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
              <span>{{ backLabel() }}</span>
            </button>
          }

          @if (path.length > 0) {
            <nav
              aria-label="Breadcrumb"
              class="flex flex-wrap items-center gap-1.5 text-xs text-oatmeal/85 mb-4"
            >
              <button
                type="button"
                (click)="stateSvc.openAllCategories()"
                class="hover:text-burning-flame transition-colors font-medium"
              >
                {{ cp.allCategories }}
              </button>
              @for (crumb of path; track crumb.id; let isLast = $last) {
                <app-icon name="chevron-right" iconClass="w-3.5 h-3.5 text-oatmeal/50 shrink-0" />
                @if (isLast) {
                  <span class="font-semibold text-burning-flame">{{ crumb.name }}</span>
                } @else {
                  <button
                    type="button"
                    (click)="openBreadcrumbNode(crumb)"
                    class="hover:text-burning-flame transition-colors font-medium"
                  >
                    {{ crumb.name }}
                  </button>
                }
              }
            </nav>
          }

          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div class="max-w-3xl">
              <p class="text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-3">
                @if (viewMode === 'all') {
                  {{ cp.kicker }}
                } @else if (viewMode === 'subcategories') {
                  {{ cp.subcategories }}
                } @else {
                  {{ lang === 'bn' ? 'পণ্যসমূহ' : 'Products' }}
                }
              </p>
              <h1
                class="font-display font-bold text-3xl sm:text-4xl lg:text-[48px] tracking-[-0.03em] leading-[1.06] text-palladian"
                style="text-wrap: balance"
              >
                @if (viewMode === 'all' || !currentNode) {
                  {{ cp.title }}
                } @else {
                  {{ currentNode.name }}
                }
              </h1>
              <p class="mt-3.5 text-sm sm:text-base text-palladian/78 leading-relaxed max-w-2xl tabular-nums">
                @if (viewMode === 'all') {
                  {{ cp.subtitle }}
                } @else if (viewMode === 'subcategories') {
                  {{ langSvc.fmtNum(children.length) }}
                  {{ children.length === 1 ? cp.subcategorySingular : cp.subcategoryPlural }}
                } @else {
                  {{ langSvc.fmtNum(prods.length) }} {{ catT.listings }}
                }
              </p>
            </div>

            @if (viewMode === 'subcategories' && currentNode) {
              <button
                type="button"
                (click)="stateSvc.openCategoryProducts(currentNode)"
                class="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-sm font-display font-bold transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
              >
                <span>{{ cp.viewAllIn }} {{ currentNode.name }}</span>
                <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            }
          </div>
        </div>
      </section>

      <!-- Quick-Jump Department Bar (Ghorer Bazar-inspired clarity) -->
      @if (roots.length > 0) {
        <div class="bg-warm-surface/90 border-b border-oatmeal/75">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5">
              <button
                type="button"
                (click)="stateSvc.openAllCategories()"
                [class]="'px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (viewMode === 'all' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal hover:bg-palladian')"
              >
                {{ cp.allCategories }}
              </button>
              @for (root of roots; track root.id) {
                @let isRootActive = activeRootId() === root.id;
                <button
                  type="button"
                  (click)="openCategoryNode(root)"
                  [class]="'px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (isRootActive ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal hover:bg-palladian')"
                >
                  {{ root.name }}
                </button>
              }
            </div>
          </div>
        </div>
      }

      <!-- Middle Content Area -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        @if (viewMode === 'all') {
          <!-- Toolbar: count + search + Cards/Tree toggle -->
          @if (roots.length > 0) {
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-oatmeal/70">
              <div class="text-sm text-slate-muted tabular-nums">
                <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(visibleRoots.length) }}</span>
                {{ catT.departmentsLabel }}
                @if (totalSubcategoryCount() > 0) {
                  <span aria-hidden="true" class="mx-2 text-oatmeal">·</span>
                  <span>{{ langSvc.fmtNum(totalSubcategoryCount()) }} {{ cp.subcategoryPlural }}</span>
                }
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <div class="relative flex-1 sm:flex-none sm:w-64">
                  <app-icon name="search" iconClass="w-4 h-4 text-slate-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    [value]="categorySearch()"
                    (input)="categorySearch.set($any($event.target).value)"
                    [placeholder]="catT.searchCategories"
                    class="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-oatmeal text-xs text-abyssal placeholder:text-slate-muted/70 focus:border-blue-fantastic focus:outline-none"
                  />
                </div>

                <div class="inline-flex items-center p-0.5 rounded-full bg-white border border-oatmeal shrink-0">
                  <button
                    type="button"
                    (click)="layoutMode.set('cards')"
                    [class]="'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ' + (layoutMode() === 'cards' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                  >
                    <app-icon name="grid" iconClass="w-3.5 h-3.5" />
                    <span>{{ catT.cardsView }}</span>
                  </button>
                  <button
                    type="button"
                    (click)="layoutMode.set('tree')"
                    [class]="'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ' + (layoutMode() === 'tree' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                  >
                    <app-icon name="list" iconClass="w-3.5 h-3.5" />
                    <span>{{ catT.treeView }}</span>
                  </button>
                </div>
              </div>
            </div>

            @if (visibleRoots.length === 0) {
              <div class="rounded-2xl border border-oatmeal bg-white p-12 text-center space-y-3">
                <h2 class="font-display font-bold text-xl text-abyssal">{{ catT.noMatchTitle }}</h2>
                <p class="text-sm text-slate-muted">{{ catT.noMatchDesc }}</p>
                <button
                  type="button"
                  (click)="categorySearch.set('')"
                  class="mt-2 px-5 py-2 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors"
                >
                  {{ catT.resetFilters }}
                </button>
              </div>
            } @else if (layoutMode() === 'tree') {
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                @for (root of visibleRoots; track root.id) {
                  <div class="rounded-2xl bg-white border border-oatmeal/80 p-5 sm:p-6">
                    <ul role="tree" class="space-y-1">
                      <app-category-tree-node
                        [node]="root"
                        [depth]="0"
                        [activeId]="currentNode?.id ?? null"
                        (select)="openCategoryNode($event)"
                      />
                    </ul>
                  </div>
                }
              </div>
            } @else {
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                @for (root of visibleRoots; track root.id; let idx = $index) {
                  @let img = getImageUrl(root.id);
                  @let vis = getNodeVisual(root, idx);
                  @let prodCount = stateSvc.countVisibleProductsForCategory(root.id);
                  <button
                    type="button"
                    (click)="openCategoryNode(root)"
                    class="gg-card-elevate group rounded-2xl overflow-hidden text-left bg-white border border-oatmeal/80 hover:border-blue-fantastic/45 flex flex-col"
                  >
                    <div
                      class="relative aspect-[16/10] overflow-hidden w-full"
                      [style.background]="vis.gradient"
                    >
                      @if (img) {
                        <img
                          [src]="img"
                          [alt]="root.name"
                          referrerpolicy="no-referrer"
                          class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div
                          class="absolute inset-0"
                          style="background: linear-gradient(180deg, rgba(27,38,50,0.08) 0%, rgba(27,38,50,0.52) 100%)"
                        ></div>
                      } @else {
                        <div class="absolute inset-0" [style.background]="vis.accentGlow"></div>
                        <div class="absolute -right-8 -top-8 w-32 h-32 rounded-full border border-palladian/12 transition-transform duration-500 group-hover:scale-110"></div>
                        <div class="absolute -right-1 -top-1 w-16 h-16 rounded-full border border-burning-flame/18"></div>
                        <div class="absolute inset-0 flex items-center justify-center">
                          <span class="w-14 h-14 rounded-2xl bg-palladian/12 border border-palladian/20 backdrop-blur-sm flex items-center justify-center text-burning-flame transition-transform duration-300 group-hover:scale-110">
                            <app-icon [name]="vis.icon" iconClass="w-7 h-7" [strokeWidth]="1.6" />
                          </span>
                        </div>
                      }
                    </div>

                    <div class="p-5 flex-1 flex flex-col justify-between gap-4 w-full">
                      <div>
                        <div class="flex items-start justify-between gap-2">
                          <h2 class="font-display font-bold text-lg text-abyssal group-hover:text-truffle-trouble transition-colors leading-snug truncate">
                            {{ root.name }}
                          </h2>
                          <app-icon
                            name="arrow-up-right"
                            iconClass="w-4 h-4 text-slate-muted group-hover:text-truffle-trouble shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </div>
                        @if (root.children.length > 0) {
                          <p class="mt-1.5 text-xs text-slate-muted line-clamp-1">
                            {{ previewChildren(root) }}
                          </p>
                        } @else {
                          <p class="mt-1.5 text-xs text-slate-muted">
                            {{ cp.directProductsHint }}
                          </p>
                        }
                      </div>

                      <div class="pt-3 border-t border-oatmeal/60 flex items-center justify-between text-xs text-slate-muted tabular-nums">
                        <span>
                          @if (root.children.length > 0) {
                            {{ langSvc.fmtNum(root.children.length) }}
                            {{ root.children.length === 1 ? cp.subcategorySingular : cp.subcategoryPlural }}
                          } @else {
                            {{ cp.directProductsHint }}
                          }
                        </span>
                        @if (prodCount > 0) {
                          <span class="font-semibold text-blue-fantastic">
                            {{ langSvc.fmtNum(prodCount) }} {{ catT.listings }}
                          </span>
                        }
                      </div>
                    </div>
                  </button>
                }
              </div>
            }
          } @else if (
            treeStatus === 'loading' ||
            treeStatus === 'idle' ||
            catsStatus === 'loading' ||
            catsStatus === 'idle'
          ) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              @for (s of [0, 1, 2, 3, 4, 5, 6, 7]; track s) {
                <div class="rounded-2xl border border-oatmeal/70 bg-white overflow-hidden animate-pulse">
                  <div class="aspect-[16/10] bg-warm-surface"></div>
                  <div class="p-5 space-y-2.5">
                    <div class="h-5 w-2/3 rounded bg-warm-surface"></div>
                    <div class="h-3 w-1/2 rounded bg-warm-surface"></div>
                  </div>
                </div>
              }
            </div>
          } @else if (treeStatus === 'error' && catsStatus === 'error') {
            <div class="rounded-2xl border border-oatmeal bg-white p-12 text-center space-y-3">
              <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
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
            <div class="rounded-2xl border border-oatmeal bg-white p-12 text-center space-y-2">
              <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center mb-1">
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
          <!-- Sub-categories View -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-5 border-b border-oatmeal/70">
            <h2 class="font-display font-bold text-xl sm:text-2xl text-abyssal tabular-nums">
              {{ cp.subcategories }}
              <span class="text-slate-muted font-medium text-base ml-1">
                ({{ langSvc.fmtNum(visibleChildren.length) }})
              </span>
            </h2>
            <div class="relative sm:w-64">
              <app-icon name="search" iconClass="w-4 h-4 text-slate-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                [value]="categorySearch()"
                (input)="categorySearch.set($any($event.target).value)"
                [placeholder]="catT.searchCategories"
                class="w-full h-9 pl-9 pr-3 rounded-full bg-white border border-oatmeal text-xs text-abyssal placeholder:text-slate-muted/70 focus:border-blue-fantastic focus:outline-none"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            @for (child of visibleChildren; track child.id; let idx = $index) {
              @let img = getImageUrl(child.id);
              @let vis = getNodeVisual(child, idx + 2);
              @let prodCount = stateSvc.countVisibleProductsForCategory(child.id);
              <button
                type="button"
                (click)="openCategoryNode(child)"
                class="gg-card-elevate group rounded-2xl overflow-hidden text-left bg-white border border-oatmeal/80 hover:border-blue-fantastic/45 flex flex-col"
              >
                <div
                  class="relative aspect-[16/10] overflow-hidden w-full"
                  [style.background]="vis.gradient"
                >
                  @if (img) {
                    <img
                      [src]="img"
                      [alt]="child.name"
                      referrerpolicy="no-referrer"
                      class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      class="absolute inset-0"
                      style="background: linear-gradient(180deg, rgba(27,38,50,0.08) 0%, rgba(27,38,50,0.52) 100%)"
                    ></div>
                  } @else {
                    <div class="absolute inset-0" [style.background]="vis.accentGlow"></div>
                    <div class="absolute -right-8 -top-8 w-28 h-28 rounded-full border border-palladian/12 transition-transform duration-500 group-hover:scale-110"></div>
                    <div class="absolute inset-0 flex items-center justify-center">
                      <span class="w-13 h-13 rounded-2xl bg-palladian/12 border border-palladian/20 backdrop-blur-sm flex items-center justify-center text-burning-flame transition-transform duration-300 group-hover:scale-110">
                        <app-icon [name]="vis.icon" iconClass="w-6 h-6" [strokeWidth]="1.65" />
                      </span>
                    </div>
                  }
                </div>

                <div class="p-5 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div class="flex items-start justify-between gap-2">
                    <h3 class="font-display font-bold text-lg text-abyssal group-hover:text-truffle-trouble transition-colors leading-snug truncate">
                      {{ child.name }}
                    </h3>
                    <app-icon
                      name="arrow-up-right"
                      iconClass="w-4 h-4 text-slate-muted group-hover:text-truffle-trouble shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                  <div class="pt-3 border-t border-oatmeal/60 flex items-center justify-between text-xs text-slate-muted tabular-nums">
                    <span>
                      @if (child.children.length > 0) {
                        {{ langSvc.fmtNum(child.children.length) }}
                        {{ child.children.length === 1 ? cp.subcategorySingular : cp.subcategoryPlural }}
                      } @else {
                        {{ cp.directProductsHint }}
                      }
                    </span>
                    @if (prodCount > 0) {
                      <span class="font-semibold text-blue-fantastic">
                        {{ langSvc.fmtNum(prodCount) }} {{ catT.listings }}
                      </span>
                    }
                  </div>
                </div>
              </button>
            }
          </div>
        } @else {
          <!-- Products View: 2-Column Filter Sidebar + Grid/List -->
          <div class="grid grid-cols-1 lg:grid-cols-[272px_minmax(0,1fr)] gap-8 items-start">
            <!-- Mobile Filter Toggle -->
            <div class="lg:hidden flex items-center justify-between gap-3">
              <button
                type="button"
                (click)="mobileFiltersOpen.set(!mobileFiltersOpen())"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-oatmeal text-xs font-semibold text-abyssal"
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

            <!-- Left Filter Sidebar -->
            <aside
              [class]="'space-y-6 lg:sticky lg:top-24 ' + (mobileFiltersOpen() ? 'block' : 'hidden lg:block')"
            >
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
                      [value]="productSearch()"
                      (input)="productSearch.set($any($event.target).value)"
                      [placeholder]="catT.searchProducts"
                      class="w-full h-10 pl-9 pr-3 rounded-xl bg-palladian/50 border border-oatmeal text-xs text-abyssal placeholder:text-slate-muted/70 focus:border-blue-fantastic focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <!-- Recursive Category Tree -->
                <div class="pt-5 border-t border-oatmeal/60">
                  <div class="flex items-center justify-between mb-2.5">
                    <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-muted">
                      {{ cp.allCategories }}
                    </h3>
                    <button
                      type="button"
                      (click)="stateSvc.openAllCategories()"
                      class="text-[11px] font-semibold text-truffle-trouble hover:underline"
                    >
                      {{ catT.cardsView }}
                    </button>
                  </div>
                  <ul role="tree" class="space-y-0.5 max-h-80 overflow-y-auto pr-1">
                    @for (root of roots; track root.id) {
                      <app-category-tree-node
                        [node]="root"
                        [depth]="0"
                        [compact]="true"
                        [activeId]="currentNode?.id ?? null"
                        (select)="openCategoryNode($event)"
                      />
                    }
                  </ul>
                </div>

                <!-- Shop Filter -->
                @if (businesses.length > 0) {
                  <div class="pt-5 border-t border-oatmeal/60">
                    <h3 class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-muted mb-2.5">
                      {{ catT.allShopsLabel }}
                    </h3>
                    <div class="space-y-1 max-h-52 overflow-y-auto pr-1">
                      <button
                        type="button"
                        (click)="selectedShopId.set('all')"
                        [class]="'w-full px-3 py-1.5 rounded-lg text-left text-xs transition-colors ' + (selectedShopId() === 'all' ? 'bg-abyssal text-burning-flame font-semibold' : 'text-slate-muted hover:bg-warm-surface/70 hover:text-abyssal')"
                      >
                        {{ catT.allShopsLabel }}
                      </button>
                      @for (biz of businesses; track biz.id) {
                        <button
                          type="button"
                          (click)="selectedShopId.set(biz.id)"
                          [class]="'w-full px-3 py-1.5 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors ' + (selectedShopId() === biz.id ? 'bg-abyssal text-burning-flame font-semibold' : 'text-slate-muted hover:bg-warm-surface/70 hover:text-abyssal')"
                        >
                          <span class="truncate">{{ biz.name }}</span>
                        </button>
                      }
                    </div>
                  </div>
                }

                @if (hasActiveProductFilters()) {
                  <button
                    type="button"
                    (click)="resetProductFilters()"
                    class="w-full py-2.5 rounded-xl border border-oatmeal hover:border-truffle-trouble text-xs font-semibold text-abyssal hover:text-truffle-trouble transition-colors"
                  >
                    {{ catT.resetFilters }}
                  </button>
                }
              </div>
            </aside>

            <!-- Right Products Grid / List -->
            <div class="min-w-0 space-y-6">
              <!-- Toolbar -->
              <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-oatmeal/75">
                <p class="text-sm text-slate-muted tabular-nums">
                  <span class="font-semibold text-abyssal">{{ langSvc.fmtNum(prods.length) }}</span>
                  {{ catT.listings }}
                  @if (currentNode) {
                    <span aria-hidden="true" class="mx-1.5 text-oatmeal">·</span>
                    <span class="text-blue-fantastic font-medium">{{ currentNode.name }}</span>
                  }
                </p>

                <div class="flex items-center gap-3">
                  <select
                    [value]="sortBy()"
                    (change)="sortBy.set($any($event.target).value)"
                    [attr.aria-label]="catT.sortAria"
                    class="h-9 px-3 rounded-full bg-white border border-oatmeal text-xs font-medium text-abyssal focus:border-blue-fantastic focus:outline-none"
                  >
                    <option value="featured">{{ catT.sortPopular }}</option>
                    <option value="nameAsc">{{ catT.sortNameAsc }}</option>
                    <option value="nameDesc">{{ catT.sortNameDesc }}</option>
                    <option value="newest">{{ catT.sortNewest }}</option>
                  </select>

                  <div class="inline-flex items-center p-0.5 rounded-full bg-white border border-oatmeal">
                    <button
                      type="button"
                      (click)="productViewMode.set('grid')"
                      [attr.aria-label]="catT.gridView"
                      [class]="'w-8 h-8 rounded-full flex items-center justify-center transition-colors ' + (productViewMode() === 'grid' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                    >
                      <app-icon name="grid" iconClass="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      (click)="productViewMode.set('list')"
                      [attr.aria-label]="catT.listView"
                      [class]="'w-8 h-8 rounded-full flex items-center justify-center transition-colors ' + (productViewMode() === 'list' ? 'bg-abyssal text-burning-flame' : 'text-slate-muted hover:text-abyssal')"
                    >
                      <app-icon name="list" iconClass="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              @if (prodsStatus === 'loading' || prodsStatus === 'idle') {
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
              } @else if (prodsStatus === 'error') {
                <div class="rounded-2xl border border-oatmeal bg-white p-12 text-center space-y-3">
                  <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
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
                <div class="rounded-2xl border border-oatmeal bg-white p-12 sm:p-16 text-center space-y-3">
                  <div class="w-14 h-14 mx-auto rounded-2xl bg-warm-surface text-blue-fantastic flex items-center justify-center mb-1">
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
                      class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-oatmeal hover:border-abyssal text-abyssal text-xs font-semibold transition-colors"
                    >
                      <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
                      <span>{{ backLabel() }}</span>
                    </button>
                  </div>
                </div>
              } @else {
                <div
                  [class]="
                    productViewMode() === 'list'
                      ? 'flex flex-col gap-4'
                      : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                  "
                >
                  @for (product of prods; track product.slug) {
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
        }

        <!-- Bottom Navigation Strip -->
        <div class="mt-16 pt-10 border-t border-oatmeal flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 class="font-display font-bold text-xl text-abyssal">{{ cp.ctaTitle }}</h2>
            <p class="mt-1 text-sm text-slate-muted">{{ cp.ctaDesc }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              (click)="stateSvc.navigate('vendors')"
              class="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal font-display font-bold text-sm transition-colors whitespace-nowrap"
            >
              <span>{{ cp.exploreShops }}</span>
              <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              (click)="stateSvc.navigate('shop')"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-oatmeal hover:border-abyssal text-abyssal font-semibold text-sm bg-white transition-colors whitespace-nowrap"
            >
              <span>{{ cp.viewAllProducts }}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class CategoriesPageComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);

  readonly layoutMode = signal<'cards' | 'tree'>('cards');
  readonly categorySearch = signal<string>('');
  readonly productSearch = signal<string>('');
  readonly selectedShopId = signal<number | 'all'>('all');
  readonly sortBy = signal<SortOption>('featured');
  readonly productViewMode = signal<'grid' | 'list'>('grid');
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

  readonly filteredRootNodes = computed<CategoryTreeNode[]>(() => {
    const q = this.categorySearch().trim().toLowerCase();
    const list = this.rootNodes();
    if (!q) return list;
    return list.filter((node) => this.matchesTreeQuery(node, q));
  });

  readonly totalSubcategoryCount = computed<number>(() => {
    const countChildren = (nodes: CategoryTreeNode[]): number =>
      nodes.reduce((sum, n) => sum + n.children.length + countChildren(n.children), 0);
    return countChildren(this.rootNodes());
  });

  readonly activePath = computed<CategoryTreeNode[]>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    if (activeId == null) return [];
    const treePath = this.stateSvc.findCategoryPath(activeId);
    if (treePath.length > 0) return treePath;
    const found = this.findInNodes(this.rootNodes(), activeId);
    return found ? [found] : [];
  });

  readonly activeRootId = computed<number | null>(() => {
    return this.activePath()[0]?.id ?? null;
  });

  readonly activeNode = computed<CategoryTreeNode | null>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    if (activeId == null) return null;
    return this.findInNodes(this.rootNodes(), activeId) ?? this.activePath().at(-1) ?? null;
  });

  readonly activeChildren = computed<CategoryTreeNode[]>(() => {
    return this.activeNode()?.children ?? [];
  });

  readonly filteredChildren = computed<CategoryTreeNode[]>(() => {
    const q = this.categorySearch().trim().toLowerCase();
    const list = this.activeChildren();
    if (!q) return list;
    return list.filter((node) => this.matchesTreeQuery(node, q));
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

  readonly filteredCategoryProducts = computed<Product[]>(() => {
    const activeId = this.stateSvc.activeCategoryNodeId();
    const q = this.productSearch().trim().toLowerCase();
    const shopId = this.selectedShopId();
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

    if (shopId !== 'all') {
      list = list.filter((p) => p.businessId === shopId);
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
    return this.productSearch().trim().length > 0 || this.selectedShopId() !== 'all';
  }

  resetProductFilters(): void {
    this.productSearch.set('');
    this.selectedShopId.set('all');
    this.sortBy.set('featured');
  }

  getImageUrl(categoryId: number): string | undefined {
    return this.imageById().get(categoryId);
  }

  getNodeVisual(node: CategoryTreeNode, idx: number) {
    return getCategoryVisual(node.name, node.slug, idx);
  }

  previewChildren(node: CategoryTreeNode): string {
    return node.children
      .slice(0, 3)
      .map((c) => c.name)
      .join(' · ');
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
    this.categorySearch.set('');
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
    this.categorySearch.set('');
    this.resetProductFilters();
    this.stateSvc.openCategoryInCategories(node);
  }

  openCategoryNode(node: CategoryTreeNode): void {
    this.categorySearch.set('');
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

  private matchesTreeQuery(node: CategoryTreeNode, q: string): boolean {
    if (node.name.toLowerCase().includes(q) || node.slug.toLowerCase().includes(q)) {
      return true;
    }
    return node.children.some((c) => this.matchesTreeQuery(c, q));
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
