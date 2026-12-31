import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import type { AppView } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent, type IconName } from '../../shared/components/icon/icon.component';

interface MenuOption {
  view: AppView;
  label: string;
  icon: IconName;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let nav = langSvc.t().nav;
    @let st = stateSvc.state();
    @let user = st.user;
    @let lang = langSvc.lang();
    @let url = currentUrl();

    <div class="sticky top-0 z-40 bg-abyssal/95 supports-[backdrop-filter]:bg-abyssal/90 backdrop-blur-md border-b border-oatmeal/15 shadow-[0_8px_28px_rgba(12,18,26,0.28)]">
      <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <!-- LEFT: MarketNest Brand Mark -->
        <button
          type="button"
          (click)="go('home')"
          class="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
        >
          <span class="w-8 h-8 rounded-lg bg-blue-fantastic border border-oatmeal/20 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              class="w-4.5 h-4.5 text-burning-flame"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <path d="M14 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0" />
            </svg>
          </span>
          <span class="font-display font-bold text-lg tracking-tight text-palladian whitespace-nowrap">
            Market<span class="text-burning-flame">Nest</span>
          </span>
        </button>

        <!-- RIGHT: Language toggle, Wishlist heart, Cart count, Login, Menu icon -->
        <div class="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
          <!-- 1. Language Switcher -->
          <div
            class="inline-flex items-center h-9 p-0.5 rounded-full bg-blue-fantastic/80 border border-oatmeal/20 shrink-0"
            role="group"
            [attr.aria-label]="nav.langSwitcherLabel"
          >
            <button
              type="button"
              (click)="langSvc.setLang('en')"
              [attr.aria-pressed]="lang === 'en'"
              [class]="'h-full px-2 sm:px-2.5 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap ' + (lang === 'en' ? 'bg-burning-flame text-abyssal' : 'text-palladian/75 hover:text-palladian')"
            >
              EN
            </button>
            <button
              type="button"
              (click)="langSvc.setLang('bn')"
              [attr.aria-pressed]="lang === 'bn'"
              [class]="'h-full px-2 sm:px-2.5 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap ' + (lang === 'bn' ? 'bg-burning-flame text-abyssal' : 'text-palladian/75 hover:text-palladian')"
            >
              বাং
            </button>
          </div>

          <!-- 2. Wishlist icon (always visible to guests & signed-in users) -->
          <button
            type="button"
            (click)="go('wishlist')"
            [attr.aria-label]="nav.wishlistAria + ' (' + langSvc.fmtNum(st.wishlist.length) + ' ' + nav.savedItemsLabel + ')'"
            [class]="'relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ' + (url.startsWith('/wishlist') ? 'border-burning-flame bg-blue-fantastic text-burning-flame' : 'border-oatmeal/25 hover:border-burning-flame text-palladian hover:text-burning-flame')"
          >
            <app-icon name="heart" iconClass="w-4 h-4" [filled]="url.startsWith('/wishlist')" />
            @if (st.wishlist.length > 0) {
              <span class="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-burning-flame text-abyssal text-[10px] font-bold flex items-center justify-center tabular-nums">
                {{ langSvc.fmtNum(st.wishlist.length) }}
              </span>
            }
          </button>

          <!-- 3. Cart icon with count -->
          <button
            type="button"
            (click)="stateSvc.cartOpen.set(true)"
            class="relative inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full border border-oatmeal/25 hover:border-burning-flame text-palladian hover:text-burning-flame transition-colors whitespace-nowrap shrink-0"
            [attr.aria-label]="nav.cartAria + ' ' + langSvc.fmtNum(stateSvc.cartCount()) + ' ' + nav.itemsLabel"
          >
            <app-icon name="shopping-bag" iconClass="w-4 h-4" />
            <span class="text-xs font-semibold tabular-nums">{{ langSvc.fmtNum(stateSvc.cartCount()) }}</span>
          </button>

          <!-- 4. Login (or signed-in profile) — NO Register button in header -->
          @if (user) {
            <button
              type="button"
              (click)="stateSvc.profileModalOpen.set(true)"
              class="inline-flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="user" iconClass="w-3.5 h-3.5 shrink-0" />
              <span class="max-w-[78px] sm:max-w-[100px] truncate">{{ user.fullName.split(' ')[0] }}</span>
            </button>
          } @else {
            <button
              type="button"
              (click)="stateSvc.openAuthModal('login')"
              class="h-9 px-3.5 sm:px-4 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {{ nav.login }}
            </button>
          }

          <!-- 5. Menu icon (hover on desktop, tap on mobile, keyboard accessible) -->
          <div
            class="relative shrink-0"
            #menuRef
            (mouseenter)="menuOpen.set(true)"
            (mouseleave)="menuOpen.set(false)"
            (focusin)="menuOpen.set(true)"
            (focusout)="onMenuFocusOut($event)"
          >
            <button
              type="button"
              aria-haspopup="menu"
              [attr.aria-expanded]="menuOpen()"
              [attr.aria-label]="nav.menuAria"
              (click)="toggleMenu($event)"
              [class]="'w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ' + (menuOpen() ? 'border-burning-flame bg-burning-flame text-abyssal' : 'border-oatmeal/25 hover:border-burning-flame text-palladian hover:text-burning-flame')"
            >
              <app-icon [name]="menuOpen() ? 'x' : 'menu'" iconClass="w-4.5 h-4.5" />
            </button>

            @if (menuOpen()) {
              <div class="absolute right-0 top-full pt-2.5 w-64 sm:w-60 z-50">
                <div
                  role="menu"
                  [attr.aria-label]="nav.primaryNavLabel"
                  class="rounded-2xl bg-abyssal border border-oatmeal/20 shadow-[0_24px_60px_rgba(12,18,26,0.55)] p-2 overflow-hidden"
                >
                  @for (opt of menuItems(); track opt.view) {
                    @let active = isItemActive(opt.view);
                    <button
                      type="button"
                      role="menuitem"
                      (click)="onMenuSelect(opt.view)"
                      [class]="'group w-full px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors ' + (active ? 'bg-blue-fantastic text-burning-flame font-semibold' : 'text-palladian/88 hover:bg-blue-fantastic/70 hover:text-burning-flame')"
                    >
                      <span class="flex items-center gap-3 text-[13.5px] font-display font-medium">
                        <app-icon
                          [name]="opt.icon"
                          [iconClass]="'w-4 h-4 transition-colors ' + (active ? 'text-burning-flame' : 'text-oatmeal/75 group-hover:text-burning-flame')"
                        />
                        <span>{{ opt.label }}</span>
                      </span>
                      <app-icon
                        name="chevron-right"
                        [iconClass]="'w-3.5 h-3.5 transition-transform duration-150 ' + (active ? 'text-burning-flame translate-x-0.5' : 'text-oatmeal/40 group-hover:text-burning-flame group-hover:translate-x-0.5')"
                      />
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </header>
    </div>
  `,
})
export class HeaderComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  private readonly router = inject(Router);

  @ViewChild('menuRef') menuRef?: ElementRef<HTMLElement>;

  readonly menuOpen = signal(false);

  readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: '/' }
  );

  readonly menuItems = computed<MenuOption[]>(() => {
    const t = this.langSvc.t().nav;
    return [
      { view: 'home', label: t.marketplace, icon: 'home' },
      { view: 'categories', label: t.categories, icon: 'grid' },
      { view: 'vendors', label: t.shop, icon: 'store' },
      { view: 'about', label: t.about, icon: 'layers' },
      { view: 'wishlist', label: t.wishlist, icon: 'heart' },
    ];
  });

  isItemActive(view: AppView): boolean {
    const url = this.currentUrl().split('?')[0];
    if (view === 'home') return url === '/' || url === '';
    if (view === 'categories') return url.startsWith('/categories');
    if (view === 'vendors') return url.startsWith('/vendors') || url.startsWith('/shop');
    if (view === 'about') return url.startsWith('/about');
    if (view === 'wishlist') return url.startsWith('/wishlist');
    return false;
  }

  @HostListener('document:mousedown', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    if (!this.menuOpen()) return;
    const host = this.menuRef?.nativeElement;
    if (host && !host.contains(e.target as Node)) {
      this.menuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.menuOpen.set(false);
  }

  toggleMenu(e: Event): void {
    e.stopPropagation();
    this.menuOpen.update((open) => !open);
  }

  onMenuFocusOut(e: FocusEvent): void {
    const host = this.menuRef?.nativeElement;
    const next = e.relatedTarget as Node | null;
    if (!host || !next || !host.contains(next)) {
      this.menuOpen.set(false);
    }
  }

  onMenuSelect(view: AppView): void {
    this.menuOpen.set(false);
    if (view === 'categories') {
      this.stateSvc.openAllCategories();
      return;
    }
    this.go(view);
  }

  go(view: AppView): void {
    this.menuOpen.set(false);
    this.stateSvc.navigate(view);
  }
}
