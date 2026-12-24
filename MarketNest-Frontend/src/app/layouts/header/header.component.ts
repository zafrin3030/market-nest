import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs/operators';
import type { AppView } from '../../core/models/domain';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

type CenterNavId = 'marketplace' | 'categories' | 'shop' | 'about';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let nav = langSvc.t().nav;
    @let st = stateSvc.state();
    @let user = st.user;
    @let activeCtx = st.activeContext;
    @let lang = langSvc.lang();
    @let userNotifs = getUserNotifs();
    @let unreadCount = getUnreadCount(userNotifs);
    @let anchor = activeAnchor();
    @let url = currentUrl();

    <div class="sticky top-0 z-40 bg-blue-fantastic/95 supports-[backdrop-filter]:bg-blue-fantastic/90 backdrop-blur-md border-b border-oatmeal/20 shadow-[0_6px_24px_rgba(27,38,50,0.16)]">
      <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-4">
        <!-- LEFT: MarketNest Brand Logo -->
        <div class="flex items-center justify-start min-w-0">
          <button
            type="button"
            (click)="go('home')"
            class="flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
          >
            <span class="w-8 h-8 rounded-lg bg-abyssal border border-oatmeal/20 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 shadow-sm">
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
        </div>

        <!-- CENTER: Marketplace, Categories, Shop, About -->
        <nav class="hidden lg:flex items-center justify-center gap-7" [attr.aria-label]="nav.primaryNavLabel">
          @for (item of centerNavItems(); track item.id) {
            @let active = anchor === item.id;
            <button
              type="button"
              (click)="onCenterNav(item.id)"
              [class]="'relative text-[13.5px] font-medium whitespace-nowrap shrink-0 py-1 transition-colors ' + (active ? 'text-burning-flame font-semibold' : 'text-palladian/80 hover:text-palladian')"
            >
              {{ item.label }}
              @if (active) {
                <span class="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-burning-flame"></span>
              }
            </button>
          }
        </nav>

        <!-- RIGHT: EN | বাং Toggle, Cart, Login / Register (or signed-in controls) -->
        <div class="flex items-center justify-end gap-2 shrink-0">
          <!-- Language Switcher: EN | বাং -->
          <div
            class="inline-flex items-center h-9 p-0.5 rounded-full bg-abyssal/70 border border-oatmeal/25 shrink-0"
            role="group"
            [attr.aria-label]="nav.langSwitcherLabel"
          >
            <button
              type="button"
              (click)="langSvc.setLang('en')"
              [attr.aria-pressed]="lang === 'en'"
              [class]="'h-full px-2.5 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap ' + (lang === 'en' ? 'bg-burning-flame text-abyssal' : 'text-palladian/75 hover:text-palladian')"
            >
              EN
            </button>
            <button
              type="button"
              (click)="langSvc.setLang('bn')"
              [attr.aria-pressed]="lang === 'bn'"
              [class]="'h-full px-2.5 rounded-full text-[11px] font-bold transition-colors whitespace-nowrap ' + (lang === 'bn' ? 'bg-burning-flame text-abyssal' : 'text-palladian/75 hover:text-palladian')"
            >
              বাং
            </button>
          </div>

          @if (stateSvc.hasStaffRole()) {
            <button
              type="button"
              (click)="go('workspace')"
              [title]="nav.workspace"
              [class]="'hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ' + (url.startsWith('/workspace') ? 'border-burning-flame bg-abyssal text-burning-flame' : 'border-oatmeal/30 hover:border-burning-flame text-palladian')"
            >
              <app-icon name="layout-dashboard" iconClass="w-3.5 h-3.5" />
              <span class="hidden xl:inline">{{ nav.workspace }}</span>
            </button>
          }

          @if (user && user.memberships.length > 1) {
            <button
              type="button"
              (click)="stateSvc.openAuthModal('context')"
              class="hidden sm:inline-flex items-center gap-1 px-2.5 h-9 text-xs font-semibold text-palladian bg-abyssal/60 hover:bg-abyssal border border-oatmeal/30 rounded-full whitespace-nowrap shrink-0 transition-colors"
              [title]="nav.switchContextTitle"
            >
              <app-icon name="building-2" iconClass="w-3.5 h-3.5 shrink-0 text-burning-flame" />
              <span class="max-w-[78px] truncate">
                {{ activeCtx?.locationName ? langSvc.locBranch(activeCtx?.locationName) : activeCtx?.businessName ? langSvc.locBizName(activeCtx?.businessName) : nav.scopeFallback }}
              </span>
              <app-icon name="chevron-down" iconClass="w-3 h-3 shrink-0" />
            </button>
          }

          @if (user) {
            <div class="relative" #notifRef>
              <button
                type="button"
                (click)="notifOpen.set(!notifOpen())"
                [attr.aria-label]="nav.notifAria + ' (' + langSvc.fmtNum(unreadCount) + ' ' + nav.unreadLabel + ')'"
                class="relative w-9 h-9 rounded-full border border-oatmeal/30 hover:border-burning-flame flex items-center justify-center text-palladian transition-colors"
              >
                <app-icon name="bell" iconClass="w-4 h-4" />
                @if (unreadCount > 0) {
                  <span class="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-burning-flame text-abyssal text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {{ langSvc.fmtNum(unreadCount) }}
                  </span>
                }
              </button>

              @if (notifOpen()) {
                <div class="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white border border-oatmeal rounded-2xl shadow-xl overflow-hidden z-50 text-abyssal">
                  <div class="px-4 py-3 border-b border-oatmeal flex items-center justify-between bg-palladian/60">
                    <span class="font-display font-bold text-xs text-abyssal">{{ nav.notifications }}</span>
                    @if (unreadCount > 0) {
                      <button
                        type="button"
                        (click)="stateSvc.markAllNotificationsRead()"
                        class="text-[11px] font-semibold text-truffle-trouble hover:underline"
                      >
                        {{ nav.markAllRead }}
                      </button>
                    }
                  </div>
                  <div class="max-h-72 overflow-y-auto divide-y divide-oatmeal/70">
                    @if (userNotifs.length === 0) {
                      <p class="p-5 text-xs text-slate-muted text-center">{{ nav.noNotifications }}</p>
                    } @else {
                      @for (n of userNotifs; track n.id) {
                        @let localized = langSvc.locNotif(n.title, n.message);
                        <button
                          type="button"
                          (click)="clickNotif(n.id, n.targetView)"
                          [class]="'w-full text-left px-4 py-3 hover:bg-palladian/50 transition-colors ' + (!n.read ? 'bg-amber-soft/60' : '')"
                        >
                          <div class="flex items-start justify-between gap-2">
                            <p class="text-xs font-semibold text-abyssal">{{ localized.title }}</p>
                            @if (!n.read) {
                              <span class="text-[10px] font-semibold text-truffle-trouble shrink-0">{{ nav.newTag }}</span>
                            }
                          </div>
                          <p class="text-[11px] text-slate-muted mt-0.5 leading-relaxed">{{ localized.message }}</p>
                        </button>
                      }
                    }
                  </div>
                </div>
              }
            </div>

            <button
              type="button"
              (click)="go('wishlist')"
              [attr.aria-label]="nav.wishlistAria + ' (' + langSvc.fmtNum(st.wishlist.length) + ' ' + nav.savedItemsLabel + ')'"
              [class]="'relative w-9 h-9 rounded-full border flex items-center justify-center transition-colors ' + (url.startsWith('/wishlist') ? 'border-burning-flame bg-abyssal text-burning-flame' : 'border-oatmeal/30 hover:border-burning-flame text-palladian')"
            >
              <app-icon name="heart" iconClass="w-4 h-4" />
              @if (st.wishlist.length > 0) {
                <span class="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-burning-flame text-abyssal text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {{ langSvc.fmtNum(st.wishlist.length) }}
                </span>
              }
            </button>
          }

          <!-- Cart -->
          <button
            type="button"
            (click)="stateSvc.cartOpen.set(true)"
            class="relative inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-oatmeal/30 hover:border-burning-flame text-palladian transition-colors whitespace-nowrap shrink-0"
            [attr.aria-label]="nav.cartAria + ' ' + langSvc.fmtNum(stateSvc.cartCount()) + ' ' + nav.itemsLabel"
          >
            <app-icon name="shopping-bag" iconClass="w-4 h-4" />
            <span class="text-xs font-semibold tabular-nums">{{ langSvc.fmtNum(stateSvc.cartCount()) }}</span>
          </button>

          <!-- Auth Buttons -->
          @if (user) {
            <button
              type="button"
              (click)="stateSvc.profileModalOpen.set(true)"
              class="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <app-icon name="user" iconClass="w-3.5 h-3.5 shrink-0" />
              <span class="max-w-[92px] truncate">{{ user.fullName.split(' ')[0] }}</span>
            </button>
          } @else {
            <button
              type="button"
              (click)="stateSvc.openAuthModal('login')"
              class="h-9 px-3 rounded-full text-xs font-semibold text-palladian hover:text-burning-flame border border-transparent hover:border-oatmeal/30 transition-colors whitespace-nowrap shrink-0"
            >
              {{ nav.login }}
            </button>
            <button
              type="button"
              (click)="stateSvc.openAuthModal('register')"
              class="h-9 px-3.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal text-xs font-bold shadow-[0_6px_18px_-6px_rgba(255,177,98,0.55)] transition-all whitespace-nowrap shrink-0"
            >
              {{ nav.register }}
            </button>
          }
        </div>
      </header>

      <!-- Mobile horizontal nav -->
      <div class="lg:hidden flex items-center gap-4 px-4 py-2 border-t border-oatmeal/15 overflow-x-auto no-scrollbar bg-abyssal/35">
        @for (item of centerNavItems(); track item.id) {
          @let active = anchor === item.id;
          <button
            type="button"
            (click)="onCenterNav(item.id)"
            [class]="'text-xs font-medium whitespace-nowrap shrink-0 py-0.5 ' + (active ? 'text-burning-flame font-semibold underline underline-offset-4' : 'text-palladian/75')"
          >
            {{ item.label }}
          </button>
        }
        @if (stateSvc.hasStaffRole()) {
          <button
            type="button"
            (click)="go('workspace')"
            [class]="'text-xs font-medium whitespace-nowrap shrink-0 py-0.5 ' + (url.startsWith('/workspace') ? 'text-burning-flame font-semibold underline underline-offset-4' : 'text-palladian/75')"
          >
            {{ nav.workspace }}
          </button>
        }
      </div>
    </div>
  `,
})
export class HeaderComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  private readonly router = inject(Router);

  @ViewChild('notifRef') notifRef?: ElementRef<HTMLElement>;

  readonly notifOpen = signal(false);

  readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: '/' }
  );

  readonly centerNavItems = computed(() => {
    const t = this.langSvc.t().nav;
    return [
      { id: 'marketplace' as CenterNavId, label: t.marketplace },
      { id: 'categories' as CenterNavId, label: t.categories },
      { id: 'shop' as CenterNavId, label: t.shop },
      { id: 'about' as CenterNavId, label: t.about },
    ];
  });

  readonly activeAnchor = computed<CenterNavId | ''>(() => {
    const url = this.currentUrl().split('?')[0];
    if (url === '/' || url === '') return 'marketplace';
    if (url.startsWith('/categories')) return 'categories';
    if (url.startsWith('/about')) return 'about';
    if (url.startsWith('/vendors') || url.startsWith('/shop')) return 'shop';
    return '';
  });

  @HostListener('document:mousedown', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    if (!this.notifOpen()) return;
    const host = this.notifRef?.nativeElement;
    if (host && !host.contains(e.target as Node)) {
      this.notifOpen.set(false);
    }
  }

  getUserNotifs() {
    const st = this.stateSvc.state();
    return st.user ? st.notifications.filter((n) => n.userId === st.user?.id) : [];
  }

  getUnreadCount(notifs: { read: boolean }[]): number {
    return notifs.filter((n) => !n.read).length;
  }

  onCenterNav(id: CenterNavId): void {
    if (id === 'marketplace') this.stateSvc.navigate('home');
    else if (id === 'categories') this.stateSvc.navigate('categories');
    else if (id === 'shop') this.stateSvc.navigate('vendors');
    else if (id === 'about') this.stateSvc.navigate('about');
  }

  go(view: AppView): void {
    this.stateSvc.navigate(view);
  }

  clickNotif(id: string, targetView?: AppView): void {
    this.stateSvc.markNotificationRead(id);
    if (targetView) this.stateSvc.navigate(targetView);
    this.notifOpen.set(false);
  }
}
