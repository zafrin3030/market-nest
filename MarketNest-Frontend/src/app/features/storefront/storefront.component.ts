import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import type { BusinessDto, ProductCategoryDto } from '../../core/models/domain';
import { HERO_MEDIA } from '../../core/constants/media-assets';
import { COPY } from '../../core/i18n/i18n';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { getCategoryVisual } from '../../shared/utils/category-visuals';

export type CatKey = keyof typeof COPY.en.catLabels;

/** Decorative hero collage tiles ONLY — not shop/product/category database records. */
const HERO_COLLAGE_LEFT: { key: CatKey; image: string; aspect: string }[] = [
  { key: 'electronics', image: HERO_MEDIA.electronics, aspect: 'aspect-[4/3]' },
  { key: 'home-living', image: HERO_MEDIA.homeLiving, aspect: 'aspect-[4/5]' },
  { key: 'books', image: HERO_MEDIA.books, aspect: 'aspect-[4/3]' },
];

const HERO_COLLAGE_RIGHT: { key: CatKey; image: string; aspect: string }[] = [
  { key: 'fashion', image: HERO_MEDIA.fashion, aspect: 'aspect-[4/5]' },
  { key: 'beauty', image: HERO_MEDIA.beauty, aspect: 'aspect-[4/3]' },
  { key: 'sports', image: HERO_MEDIA.sports, aspect: 'aspect-[4/3]' },
];

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let t = langSvc.t();
    @let lang = langSvc.lang();
    @let activeVoice = getActiveVoice(t);
    @let promoted = stateSvc.promotedBusinesses();
    @let bizStatus = stateSvc.businessesStatus();
    @let cats = rootCategories();
    @let catStatus = stateSvc.categoriesStatus();
    @let bestSellers = stateSvc.bestSellingProducts();
    @let prodStatus = stateSvc.productsStatus();

    <main #pageRef class="bg-palladian text-abyssal overflow-x-clip">
      <!-- 1. Hero Section -->
      <section class="relative bg-abyssal text-palladian overflow-hidden">
        <div
          class="absolute -top-44 -left-40 w-[560px] h-[560px] rounded-full pointer-events-none opacity-25"
          style="background: radial-gradient(circle, rgba(255,177,98,0.45) 0%, rgba(27,38,50,0) 70%)"
        ></div>
        <div
          class="absolute bottom-0 right-0 w-[620px] h-[620px] rounded-full pointer-events-none opacity-30"
          style="background: radial-gradient(circle, rgba(163,81,57,0.42) 0%, rgba(27,38,50,0) 70%)"
        ></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center min-h-[580px] lg:min-h-[660px] py-14 lg:py-0">
          <div class="lg:col-span-6 lg:py-16">
            <p class="gg-hero-stagger text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-5" style="animation-delay: 0.04s">
              {{ t.hero.kicker }}
            </p>

            <h1
              class="gg-hero-stagger font-display font-bold text-4xl sm:text-5xl xl:text-[60px] leading-[1.06] tracking-[-0.03em] text-palladian"
              style="text-wrap: balance; animation-delay: 0.12s"
            >
              {{ t.hero.title }}
            </h1>

            <p class="gg-hero-stagger mt-6 text-base sm:text-lg text-palladian/80 leading-relaxed max-w-xl" style="animation-delay: 0.22s">
              {{ t.hero.subtitle }}
            </p>

            <div class="gg-hero-stagger mt-9 flex flex-wrap items-center gap-3.5" style="animation-delay: 0.32s">
              <button
                type="button"
                (click)="stateSvc.navigate('vendors')"
                class="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-sm transition-all duration-300 shadow-[0_14px_34px_-10px_rgba(255,177,98,0.5)] whitespace-nowrap shrink-0"
              >
                <span>{{ t.hero.primaryCta }}</span>
                <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                (click)="stateSvc.openAllCategories()"
                class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-oatmeal/40 hover:border-burning-flame hover:text-burning-flame text-palladian font-medium text-sm transition-all duration-300 whitespace-nowrap shrink-0"
              >
                <span>{{ t.hero.secondaryCta }}</span>
              </button>
            </div>

            <div class="gg-hero-stagger mt-10 pt-6 border-t border-oatmeal/20 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-oatmeal" style="animation-delay: 0.4s">
              <span>{{ t.hero.proof1 }}</span>
              <span aria-hidden="true" class="text-burning-flame">·</span>
              <span>{{ t.hero.proof2 }}</span>
              <span aria-hidden="true" class="text-burning-flame">·</span>
              <span>{{ t.hero.proof3 }}</span>
            </div>
          </div>

          <!-- Right Decorative Multi-Category Photography Collage -->
          <div class="lg:col-span-6 relative h-[390px] sm:h-[470px] lg:h-[660px] overflow-hidden rounded-2xl lg:rounded-none">
            <div class="hidden lg:block absolute inset-x-0 top-0 h-20 z-20 pointer-events-none" style="background: linear-gradient(180deg, #1B2632 0%, rgba(27,38,50,0) 100%)"></div>
            <div class="hidden lg:block absolute inset-x-0 bottom-0 h-20 z-20 pointer-events-none" style="background: linear-gradient(0deg, #1B2632 0%, rgba(27,38,50,0) 100%)"></div>

            <div class="grid grid-cols-2 gap-3.5 sm:gap-4 h-full items-center">
              <div #colLeftRef class="space-y-3.5 sm:space-y-4 will-change-transform">
                @for (tile of heroLeft; track tile.key) {
                  <button
                    type="button"
                    (click)="stateSvc.openAllCategories()"
                    [class]="'group relative w-full ' + tile.aspect + ' rounded-2xl overflow-hidden border border-oatmeal/20 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.65)] block text-left'"
                  >
                    <img
                      [src]="tile.image"
                      [alt]="t.catLabels[tile.key].label"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div class="absolute inset-0" style="background: linear-gradient(180deg, rgba(27,38,50,0) 45%, rgba(27,38,50,0.84) 100%)"></div>
                    <span class="absolute bottom-3 left-3.5 text-xs font-display font-semibold tracking-wide text-palladian">
                      {{ t.catLabels[tile.key].label }}
                    </span>
                  </button>
                }
              </div>

              <div #colRightRef class="space-y-3.5 sm:space-y-4 will-change-transform">
                @for (tile of heroRight; track tile.key) {
                  <button
                    type="button"
                    (click)="stateSvc.openAllCategories()"
                    [class]="'group relative w-full ' + tile.aspect + ' rounded-2xl overflow-hidden border border-oatmeal/20 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.65)] block text-left'"
                  >
                    <img
                      [src]="tile.image"
                      [alt]="t.catLabels[tile.key].label"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div class="absolute inset-0" style="background: linear-gradient(180deg, rgba(27,38,50,0) 45%, rgba(27,38,50,0.84) 100%)"></div>
                    <span class="absolute bottom-3 left-3.5 text-xs font-display font-semibold tracking-wide text-palladian">
                      {{ t.catLabels[tile.key].label }}
                    </span>
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Smooth Multi-Category Marquee Strip -->
      <div class="gg-marquee-container bg-warm-surface border-y border-oatmeal overflow-hidden select-none" [attr.aria-label]="t.trust.marqueeAria">
        <div class="gg-marquee-track py-4">
          @for (item of marqueeDoubled(); track $index) {
            <div class="flex items-center gap-8 pr-8 text-xs font-semibold uppercase tracking-[0.14em] text-blue-fantastic whitespace-nowrap">
              <span>{{ item }}</span>
              <span class="w-1.5 h-1.5 rotate-45 bg-truffle-trouble shrink-0" aria-hidden="true"></span>
            </div>
          }
        </div>
      </div>

      <!-- 2. PROMOTED SHOPS SECTION -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24">
        <div class="gg-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-truffle-trouble mb-2.5">
              <app-icon name="award" iconClass="w-3.5 h-3.5" />
              <span>{{ t.promoted.kicker }}</span>
            </p>
            <h2 class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-blue-fantastic" style="text-wrap: balance">
              {{ t.promoted.title }}
            </h2>
            <p class="mt-2 text-sm text-slate-muted">{{ t.promoted.subtitle }}</p>
          </div>
          <button
            type="button"
            (click)="stateSvc.navigate('vendors')"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-fantastic hover:text-truffle-trouble transition-colors whitespace-nowrap shrink-0"
          >
            <span>{{ t.promoted.viewAll }}</span>
            <app-icon name="arrow-right" iconClass="w-4 h-4" />
          </button>
        </div>

        @if (bizStatus === 'loading' || bizStatus === 'idle') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (s of [0, 1, 2, 3]; track s) {
              <div class="rounded-2xl border border-oatmeal bg-white overflow-hidden animate-pulse">
                <div class="aspect-[4/3] bg-warm-surface"></div>
                <div class="p-5 space-y-2.5">
                  <div class="h-3 w-20 rounded bg-warm-surface"></div>
                  <div class="h-5 w-3/4 rounded bg-warm-surface"></div>
                  <div class="h-3 w-1/2 rounded bg-warm-surface"></div>
                </div>
              </div>
            }
          </div>
        } @else if (bizStatus === 'error') {
          <div class="rounded-2xl border border-oatmeal bg-white p-8 sm:p-10 text-center space-y-3">
            <div class="w-11 h-11 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-lg text-blue-fantastic">
              {{ t.states.errorShopsTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadBusinesses()"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
            >
              <span>{{ t.states.retry }}</span>
            </button>
          </div>
        } @else if (promoted.length === 0) {
          <div class="rounded-2xl border border-oatmeal bg-white p-8 sm:p-10 text-center space-y-2">
            <div class="w-11 h-11 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center">
              <app-icon name="store" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-lg text-blue-fantastic">
              {{ t.states.emptyShopsTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">
              {{ t.states.emptyShopsDesc }}
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (shop of promoted; track shop.name; let idx = $index) {
              <button
                type="button"
                (click)="openBusiness(shop)"
                [style.transition-delay]="idx * 55 + 'ms'"
                class="gg-reveal gg-card-elevate group bg-white border border-oatmeal hover:border-burning-flame rounded-2xl overflow-hidden text-left flex flex-col"
              >
                <div class="relative aspect-[4/3] bg-warm-surface overflow-hidden flex items-center justify-center">
                  @if (shop.logoUrl) {
                    <img
                      [src]="shop.logoUrl"
                      [alt]="shop.name"
                      referrerpolicy="no-referrer"
                      class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  } @else {
                    <div class="w-14 h-14 rounded-2xl bg-blue-fantastic/10 text-blue-fantastic flex items-center justify-center font-display font-bold text-xl">
                      {{ shop.name ? shop.name.charAt(0).toUpperCase() : '' }}
                    </div>
                  }
                  <div class="absolute inset-0 pointer-events-none" style="background: linear-gradient(180deg, rgba(27,38,50,0.18) 0%, rgba(27,38,50,0) 40%)"></div>
                  <span class="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-burning-flame text-abyssal text-[11px] font-bold tracking-wide shadow-sm">
                    {{ t.promoted.badge }}
                  </span>
                </div>

                <div class="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    @if (shop.businessStatus || shop.approvalStatus || shop.currencyCode) {
                      <div class="flex items-center justify-between gap-2 text-[11px] text-slate-muted mb-1">
                        @if (shop.businessStatus || shop.approvalStatus) {
                          @if (shop.businessStatus === 'INACTIVE') {
                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-soft text-truffle-trouble text-[10px] font-bold">
                              {{ t.promoted.pendingApproval }}
                            </span>
                          } @else {
                            <span class="font-medium text-truffle-trouble truncate">
                              {{ langSvc.locStatus(shop.businessStatus || shop.approvalStatus || '') }}
                            </span>
                          }
                        }
                        @if (shop.currencyCode) {
                          <span class="shrink-0 font-semibold text-abyssal">{{ shop.currencyCode }}</span>
                        }
                      </div>
                    }
                    <h3 class="font-display font-bold text-base sm:text-lg text-blue-fantastic group-hover:text-truffle-trouble transition-colors line-clamp-1">
                      {{ shop.name }}
                    </h3>
                    @if (shop.description) {
                      <p class="text-xs text-slate-muted mt-1 line-clamp-2">
                        {{ shop.description }}
                      </p>
                    }
                  </div>

                  <div class="pt-3 border-t border-oatmeal/70 flex items-center justify-between text-xs font-semibold text-blue-fantastic group-hover:text-truffle-trouble transition-colors">
                    <span>{{ t.promoted.visit }}</span>
                    <app-icon name="arrow-up-right" iconClass="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </button>
            }
          </div>
        }
      </section>

      <!-- 3. CATEGORIES SECTION (Redesigned editorial department showcase) -->
      <section id="categories" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 scroll-mt-20">
        <div class="gg-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 pb-6 border-b border-oatmeal/75">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-truffle-trouble mb-2.5">
              {{ t.categories.kicker }}
              @if (cats.length > 0) {
                <span aria-hidden="true" class="mx-2 text-oatmeal">·</span>
                <span class="tabular-nums text-slate-muted font-medium normal-case tracking-normal">
                  {{ langSvc.fmtNum(cats.length) }} {{ t.catalog.departmentsLabel }}
                </span>
              }
            </p>
            <h2 class="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.08] tracking-[-0.03em] text-abyssal" style="text-wrap: balance">
              {{ t.categories.title }}
            </h2>
          </div>
          <button
            type="button"
            (click)="stateSvc.openAllCategories()"
            class="group inline-flex items-center gap-2 text-sm font-semibold text-abyssal hover:text-truffle-trouble transition-colors whitespace-nowrap shrink-0 pb-1 border-b border-abyssal/30 hover:border-truffle-trouble"
          >
            <span>{{ t.categories.viewAll }}</span>
            <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        @if (catStatus === 'loading' || catStatus === 'idle') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (s of [0, 1, 2, 3]; track s) {
              <div class="rounded-2xl border border-oatmeal/60 bg-warm-surface/90 aspect-[4/3] p-5 flex flex-col justify-between animate-pulse">
                <div class="w-11 h-11 rounded-xl bg-oatmeal/45"></div>
                <div class="space-y-2">
                  <div class="h-5 w-2/3 rounded bg-oatmeal/50"></div>
                  <div class="h-3 w-1/3 rounded bg-oatmeal/40"></div>
                </div>
              </div>
            }
          </div>
        } @else if (catStatus === 'error') {
          <div class="rounded-2xl border border-oatmeal bg-white p-10 sm:p-12 text-center space-y-3">
            <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-xl text-abyssal">
              {{ t.states.errorCategoriesTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadCategories()"
              class="mt-1 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-abyssal hover:bg-burning-flame text-palladian hover:text-abyssal text-xs font-semibold transition-colors"
            >
              <span>{{ t.states.retry }}</span>
            </button>
          </div>
        } @else if (cats.length === 0) {
          <div class="rounded-2xl border border-oatmeal bg-white p-10 sm:p-12 text-center space-y-2">
            <div class="w-12 h-12 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center mb-1">
              <app-icon name="grid" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-xl text-abyssal">
              {{ t.states.emptyCategoriesTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">
              {{ t.states.emptyCategoriesDesc }}
            </p>
          </div>
        } @else {
          <div [class]="getCategoryGridClass(cats.length)">
            @for (cat of cats; track cat.id; let idx = $index) {
              @if (cat.active !== false) {
                @let vis = getCatVisual(cat, idx);
                @let subCount = getSubcategoryCount(cat.id);
                @let spanClass = getCategoryCardSpan(cats.length, idx);
                <button
                  type="button"
                  (click)="openBackendCategory(cat)"
                  [style.transition-delay]="(idx % 4) * 50 + 'ms'"
                  [style.background]="vis.gradient"
                  [class]="'gg-reveal gg-card-elevate group relative rounded-2xl overflow-hidden text-left border border-abyssal/10 ' + spanClass + (spanClass.includes('col-span-6') || spanClass.includes('col-span-2') ? ' aspect-[16/9] sm:aspect-auto sm:min-h-[250px]' : ' aspect-[4/3] min-h-[210px]')"
                >
                  @if (cat.imageUrl) {
                    <img
                      [src]="cat.imageUrl"
                      [alt]="cat.name"
                      referrerpolicy="no-referrer"
                      class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      class="absolute inset-0 pointer-events-none"
                      style="background: linear-gradient(180deg, rgba(27,38,50,0.18) 0%, rgba(27,38,50,0.88) 100%)"
                    ></div>
                  } @else {
                    <div class="absolute inset-0 pointer-events-none" [style.background]="vis.accentGlow"></div>
                    <div class="absolute -right-8 -top-8 w-36 h-36 rounded-full border border-palladian/10 pointer-events-none transition-transform duration-500 group-hover:scale-110"></div>
                    <div class="absolute -right-2 -top-2 w-20 h-20 rounded-full border border-burning-flame/15 pointer-events-none"></div>
                    <div class="relative z-10 p-5 sm:p-6 flex items-center justify-between">
                      <span class="w-11 h-11 rounded-xl bg-palladian/12 border border-palladian/20 backdrop-blur-sm flex items-center justify-center text-burning-flame transition-transform duration-300 group-hover:scale-105">
                        <app-icon [name]="vis.icon" iconClass="w-5 h-5" [strokeWidth]="1.75" />
                      </span>
                    </div>
                  }

                  <div class="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3 text-palladian">
                    <div class="min-w-0">
                      <h3 [class]="'font-display font-bold leading-tight tracking-[-0.02em] text-palladian truncate ' + (spanClass.includes('col-span-6') || spanClass.includes('col-span-2') ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl')">
                        {{ cat.name }}
                      </h3>
                      <p class="mt-1.5 text-xs text-palladian/75 tabular-nums">
                        @if (subCount > 0) {
                          {{ langSvc.fmtNum(subCount) }}
                          {{ subCount === 1 ? t.categoriesPage.subcategorySingular : t.categoriesPage.subcategoryPlural }}
                        } @else {
                          {{ t.categoriesPage.directProductsHint }}
                        }
                      </p>
                    </div>
                    <span class="w-9 h-9 rounded-full bg-palladian/12 border border-palladian/20 group-hover:bg-burning-flame group-hover:border-burning-flame text-palladian group-hover:text-abyssal flex items-center justify-center shrink-0 transition-all duration-200">
                      <app-icon name="arrow-up-right" iconClass="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </button>
              }
            }
          </div>
        }
      </section>

      <!-- 4. BEST SELLING SECTION (Best Deal Badge) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28">
        <div class="gg-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-truffle-trouble mb-2.5">
              <app-icon name="trending-up" iconClass="w-3.5 h-3.5" />
              <span>{{ t.bestSellers.kicker }}</span>
            </p>
            <h2 class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-blue-fantastic" style="text-wrap: balance">
              {{ t.bestSellers.title }}
            </h2>
            <p class="mt-2 text-sm text-slate-muted">{{ t.bestSellers.subtitle }}</p>
          </div>
          <button
            type="button"
            (click)="stateSvc.navigate('shop')"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-fantastic hover:text-truffle-trouble transition-colors whitespace-nowrap shrink-0"
          >
            <span>{{ t.bestSellers.viewAll }}</span>
            <app-icon name="arrow-right" iconClass="w-4 h-4" />
          </button>
        </div>

        @if (prodStatus === 'loading' || prodStatus === 'idle') {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (s of [0, 1, 2, 3]; track s) {
              <div class="rounded-2xl border border-oatmeal bg-white overflow-hidden animate-pulse">
                <div class="aspect-[4/3] bg-warm-surface"></div>
                <div class="p-5 space-y-2.5">
                  <div class="h-3 w-24 rounded bg-warm-surface"></div>
                  <div class="h-5 w-4/5 rounded bg-warm-surface"></div>
                  <div class="h-4 w-1/3 rounded bg-warm-surface"></div>
                </div>
              </div>
            }
          </div>
        } @else if (prodStatus === 'error') {
          <div class="rounded-2xl border border-oatmeal bg-white p-8 sm:p-10 text-center space-y-3">
            <div class="w-11 h-11 mx-auto rounded-full bg-warm-surface text-truffle-trouble flex items-center justify-center">
              <app-icon name="alert-circle" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-lg text-blue-fantastic">
              {{ t.states.errorProductsTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">{{ t.states.errorDesc }}</p>
            <button
              type="button"
              (click)="stateSvc.loadProducts()"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors"
            >
              <span>{{ t.states.retry }}</span>
            </button>
          </div>
        } @else if (bestSellers.length === 0) {
          <div class="rounded-2xl border border-oatmeal bg-white p-8 sm:p-10 text-center space-y-2">
            <div class="w-11 h-11 mx-auto rounded-full bg-warm-surface text-blue-fantastic flex items-center justify-center">
              <app-icon name="shopping-bag" iconClass="w-5 h-5" />
            </div>
            <h3 class="font-display font-bold text-lg text-blue-fantastic">
              {{ t.states.emptyProductsTitle }}
            </h3>
            <p class="text-sm text-slate-muted max-w-lg mx-auto">
              {{ t.states.emptyProductsDesc }}
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            @for (product of bestSellers; track product.slug; let idx = $index) {
              @if (product.visible !== false) {
                <article
                  [style.transition-delay]="(idx % 4) * 50 + 'ms'"
                  class="gg-reveal gg-card-elevate group bg-white border border-oatmeal hover:border-truffle-trouble/55 rounded-2xl overflow-hidden flex flex-col"
                >
                  <div class="relative aspect-[4/3] bg-warm-surface overflow-hidden">
                    <button
                      type="button"
                      (click)="stateSvc.detailProduct.set(product)"
                      class="w-full h-full flex items-center justify-center"
                      [attr.aria-label]="product.name"
                    >
                      <app-icon name="package" iconClass="w-10 h-10 text-blue-fantastic/35" />
                    </button>
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-truffle-trouble text-palladian text-[10px] font-bold uppercase tracking-wider shadow-sm">
                      {{ t.bestSellers.badge }}
                    </span>
                  </div>

                  <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      @if (product.status) {
                        <div class="flex items-center justify-between gap-2 text-[11px] text-slate-muted mb-1">
                          <span class="truncate font-medium">{{ langSvc.locStatus(product.status) }}</span>
                        </div>
                      }

                      <button type="button" (click)="stateSvc.detailProduct.set(product)" class="text-left w-full">
                        <h3 class="font-display font-bold text-base text-blue-fantastic group-hover:text-truffle-trouble transition-colors line-clamp-1">
                          {{ product.name }}
                        </h3>
                      </button>

                      @if (product.description) {
                        <p class="mt-1 text-xs text-slate-muted line-clamp-2">
                          {{ product.description }}
                        </p>
                      }
                    </div>

                    <div class="pt-3 border-t border-oatmeal/70 flex items-center justify-between gap-3">
                      <span class="text-xs font-medium text-slate-muted">
                        {{ t.states.priceUnavailable }}
                      </span>

                      <button
                        type="button"
                        (click)="stateSvc.detailProduct.set(product)"
                        class="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-bold bg-burning-flame hover:bg-burning-flame-hover text-abyssal transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{{ lang === 'bn' ? 'বিস্তারিত' : 'Details' }}</span>
                      </button>
                    </div>
                  </div>
                </article>
              }
            }
          </div>
        }
      </section>

      <!-- 5. How It Works — Blue Fantastic Dark Section -->
      <section id="about" class="mt-20 sm:mt-28 bg-blue-fantastic text-palladian scroll-mt-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div class="gg-reveal max-w-2xl mb-12">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-burning-flame mb-2.5">
              {{ t.howItWorks.kicker }}
            </p>
            <h2 class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-palladian" style="text-wrap: balance">
              {{ t.howItWorks.title }}
            </h2>
            <p class="mt-4 text-sm sm:text-base text-palladian/78 leading-relaxed">
              {{ t.howItWorks.subtitle }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-oatmeal/25">
            @for (step of t.howItWorks.steps; track step.num; let idx = $index) {
              <div
                [style.transition-delay]="idx * 65 + 'ms'"
                [class]="getStepClass(idx, t.howItWorks.steps.length)"
              >
                <span class="font-mono text-xs font-semibold text-burning-flame tracking-widest">{{ step.num }}</span>
                <h3 class="mt-4 font-display font-bold text-lg text-palladian leading-snug">{{ step.title }}</h3>
                <p class="mt-3 text-sm text-palladian/75 leading-relaxed">{{ step.desc }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- 6. Trust & Stats -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-20 sm:pb-24">
        <div class="gg-reveal grid grid-cols-2 lg:grid-cols-4 gap-6 pb-14 border-b border-oatmeal">
          @for (stat of t.trust.stats; track stat.label) {
            <div>
              <p class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-blue-fantastic tabular-nums">
                {{ stat.value }}
              </p>
              <p class="mt-1.5 text-xs sm:text-sm text-slate-muted">{{ stat.label }}</p>
            </div>
          }
        </div>

        <div class="gg-reveal pt-14 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 text-xs font-semibold text-abyssal mb-5 tabular-nums">
              <div class="flex items-center text-truffle-trouble">
                @for (s of [0, 1, 2, 3, 4]; track s) {
                  <app-icon name="star" iconClass="w-3.5 h-3.5 text-burning-flame" [filled]="true" />
                }
              </div>
              <span>{{ activeVoice.rating }}</span>
              <span class="text-slate-muted font-normal">· {{ t.trust.verifiedLabel }}</span>
            </div>

            <blockquote class="font-display font-medium text-xl sm:text-2xl lg:text-[26px] leading-[1.4] tracking-[-0.015em] text-abyssal">
              &ldquo;{{ activeVoice.quote }}&rdquo;
            </blockquote>

            <div class="mt-6 flex items-center gap-2 text-sm">
              <span class="font-semibold text-truffle-trouble">{{ activeVoice.author }}</span>
              <span aria-hidden="true" class="text-slate-muted">·</span>
              <span class="text-slate-muted">{{ activeVoice.role }}</span>
            </div>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            <button
              type="button"
              (click)="prevVoice(t.trust.quotes.length)"
              [attr.aria-label]="t.trust.prevReview"
              class="w-11 h-11 rounded-full border border-oatmeal bg-white hover:border-truffle-trouble text-blue-fantastic flex items-center justify-center transition-colors"
            >
              <app-icon name="chevron-left" iconClass="w-4 h-4" />
            </button>
            <button
              type="button"
              (click)="nextVoice(t.trust.quotes.length)"
              [attr.aria-label]="t.trust.nextReview"
              class="w-11 h-11 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal flex items-center justify-center transition-colors"
            >
              <app-icon name="chevron-right" iconClass="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class StorefrontComponent implements AfterViewInit, OnDestroy {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);

  @ViewChild('pageRef') pageRef?: ElementRef<HTMLElement>;
  @ViewChild('colLeftRef') colLeftRef?: ElementRef<HTMLDivElement>;
  @ViewChild('colRightRef') colRightRef?: ElementRef<HTMLDivElement>;

  readonly heroLeft = HERO_COLLAGE_LEFT;
  readonly heroRight = HERO_COLLAGE_RIGHT;
  readonly voiceIdx = signal(0);

  private observer?: IntersectionObserver;
  private rafId = 0;
  private scrollListener?: () => void;

  readonly marqueeDoubled = computed(() => {
    const items = this.langSvc.t().marquee;
    return [...items, ...items];
  });

  readonly rootCategories = computed<ProductCategoryDto[]>(() =>
    this.stateSvc.categories().filter((c) => c.active !== false && c.parentId == null)
  );

  ngAfterViewInit(): void {
    this.setupRevealObserver();
    this.setupParallax();
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    if (this.scrollListener) window.removeEventListener('scroll', this.scrollListener);
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
  }

  private setupRevealObserver(): void {
    const root = this.pageRef?.nativeElement;
    if (!root) return;
    const elements = Array.from(root.querySelectorAll<HTMLElement>('.gg-reveal'));
    if (elements.length === 0) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );
    elements.forEach((el) => this.observer?.observe(el));
  }

  private setupParallax(): void {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const updateParallax = () => {
      this.rafId = 0;
      const y = Math.min(window.scrollY, 900);
      if (this.colLeftRef?.nativeElement) {
        this.colLeftRef.nativeElement.style.transform = `translate3d(0, ${-y * 0.08}px, 0)`;
      }
      if (this.colRightRef?.nativeElement) {
        this.colRightRef.nativeElement.style.transform = `translate3d(0, ${y * 0.06 - 24}px, 0)`;
      }
    };

    this.scrollListener = () => {
      if (!this.rafId) this.rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }

  openBusiness(biz: BusinessDto): void {
    this.stateSvc.selectedBusinessId.set(biz.name);
    this.stateSvc.navigate('shop');
  }

  openBackendCategory(cat: ProductCategoryDto): void {
    this.stateSvc.openCategoryInCategories(cat);
  }

  getCatVisual(cat: ProductCategoryDto, idx: number) {
    return getCategoryVisual(cat.name, cat.slug, idx);
  }

  getSubcategoryCount(parentId: number): number {
    const node = this.stateSvc.findCategoryNodeById(parentId);
    if (node) return node.children.length;
    return this.stateSvc
      .categories()
      .filter((c) => c.active !== false && c.parentId === parentId && c.id !== parentId).length;
  }

  getCategoryGridClass(count: number): string {
    if (count === 1) return 'grid grid-cols-1 max-w-2xl gap-5';
    if (count === 2) return 'grid grid-cols-1 sm:grid-cols-2 gap-5';
    if (count === 3 || count === 6) return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5';
    if (count === 5) return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5';
    return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5';
  }

  getCategoryCardSpan(count: number, idx: number): string {
    if (count === 5) {
      return idx < 2 ? 'lg:col-span-6' : 'lg:col-span-4';
    }
    if (count === 7 && idx === 0) {
      return 'sm:col-span-2 lg:col-span-2';
    }
    return '';
  }

  getActiveVoice(t: ReturnType<LangService['t']>) {
    return t.trust.quotes[this.voiceIdx() % t.trust.quotes.length];
  }

  prevVoice(len: number): void {
    this.voiceIdx.update((prev) => (prev === 0 ? len - 1 : prev - 1));
  }

  nextVoice(len: number): void {
    this.voiceIdx.update((prev) => (prev + 1) % len);
  }

  getStepClass(idx: number, total: number): string {
    return `gg-reveal py-8 md:pr-8 ${idx < total - 1 ? 'border-b md:border-b-0 lg:border-r border-oatmeal/25' : ''} ${idx > 0 ? 'lg:pl-8' : ''} ${idx === 1 ? 'md:pl-8 md:border-b border-oatmeal/25 lg:border-b-0' : ''} ${idx === 0 ? 'md:border-b border-oatmeal/25 lg:border-b-0' : ''} ${idx === 3 ? 'md:pl-8' : ''}`;
  }
}
