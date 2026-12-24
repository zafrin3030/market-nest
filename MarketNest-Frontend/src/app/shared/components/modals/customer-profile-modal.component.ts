import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import type { SavedAddress } from '../../../core/models/domain';
import { LangService } from '../../../core/services/lang.service';
import { MarketStateService } from '../../../core/services/market-state.service';
import { IconComponent } from '../icon/icon.component';

type ModalSection =
  | 'menu'
  | 'edit_profile'
  | 'saved_addresses'
  | 'business_applications'
  | 'session_security';

interface ActiveSessionRow {
  id: string;
  deviceKey: 'android' | 'windows' | 'iphone';
  location: string;
  lastActiveKey: 'activeNow' | 'twoHoursAgo' | 'yesterday';
  current: boolean;
  icon: 'mobile' | 'desktop';
}

const INITIAL_SESSIONS: ActiveSessionRow[] = [
  {
    id: 'ses_android',
    deviceKey: 'android',
    location: 'Dhaka, Bangladesh',
    lastActiveKey: 'activeNow',
    current: true,
    icon: 'mobile',
  },
  {
    id: 'ses_windows',
    deviceKey: 'windows',
    location: 'Dhaka, Bangladesh',
    lastActiveKey: 'twoHoursAgo',
    current: false,
    icon: 'desktop',
  },
  {
    id: 'ses_iphone',
    deviceKey: 'iphone',
    location: 'Banani, Dhaka',
    lastActiveKey: 'yesterday',
    current: false,
    icon: 'mobile',
  },
];

@Component({
  selector: 'app-customer-profile-modal',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, IconComponent],
  template: `
    @if (stateSvc.profileModalOpen() && stateSvc.state().user; as user) {
      @let st = stateSvc.state();
      @let pr = langSvc.t().profile;
      @let userAddresses = getUserAddresses(user.id);
      @let userApps = getUserApps(user.id);
      @let isMenu = section() === 'menu';

      <div
        class="fixed inset-0 z-50 bg-transparent flex items-start justify-end p-3 sm:p-6 pt-16 sm:pt-20 overflow-y-auto"
        (click)="close()"
      >
        <div
          [class]="'w-full bg-white rounded-3xl border border-hairline shadow-[0_24px_60px_rgba(0,0,0,0.18)] overflow-hidden flex flex-col ' + (isMenu ? 'max-w-[320px]' : 'max-w-xl sm:max-w-2xl max-h-[calc(100vh-6.5rem)]')"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="pr.dialogLabel"
        >
          @if (!isMenu) {
            <div class="px-6 py-4 border-b border-hairline flex items-center justify-between gap-3 bg-white shrink-0">
              <div class="flex items-center gap-2.5">
                <button
                  type="button"
                  (click)="section.set('menu'); showAddrForm.set(false)"
                  [attr.aria-label]="pr.backAria"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface hover:bg-surface-alt text-xs font-semibold text-forest transition-colors"
                >
                  <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
                  <span>{{ pr.back }}</span>
                </button>
                <h2 class="font-display font-bold text-base text-ink">
                  @if (section() === 'edit_profile') { {{ pr.profileDetails }} }
                  @if (section() === 'saved_addresses') { {{ pr.savedAddresses }} }
                  @if (section() === 'business_applications') { {{ pr.businessApps }} }
                  @if (section() === 'session_security') { {{ pr.sessionSecurity }} }
                </h2>
              </div>
              <button
                type="button"
                (click)="close()"
                [attr.aria-label]="pr.closeAria"
                class="text-ink-muted hover:text-ink p-1 rounded-full hover:bg-surface transition-colors"
              >
                <app-icon name="x" iconClass="w-5 h-5" />
              </button>
            </div>
          }

          <!-- COMPACT POPUP MENU -->
          @if (isMenu) {
            <div class="p-5 relative space-y-4">
              <button
                type="button"
                (click)="close()"
                [attr.aria-label]="pr.closeAria"
                class="absolute top-4 right-4 text-ink-muted hover:text-ink p-1 rounded-full hover:bg-surface transition-colors"
              >
                <app-icon name="x" iconClass="w-4 h-4" />
              </button>

              <div class="space-y-2.5 pb-4 border-b border-hairline pr-6">
                <div class="w-12 h-12 rounded-full bg-forest text-lime-fresh font-display font-bold text-lg flex items-center justify-center">
                  {{ user.fullName.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <h3 class="font-display font-bold text-lg text-ink leading-tight">{{ user.fullName }}</h3>
                  <p class="text-xs text-ink-muted mt-0.5 truncate">{{ user.email }}</p>
                  <p class="text-[11px] font-bold text-forest mt-1 tracking-wide uppercase">
                    {{ langSvc.locRole(st.activeContext?.role || 'CUSTOMER') }}
                  </p>
                </div>
              </div>

              <div class="space-y-1.5">
                <button
                  type="button"
                  (click)="section.set('edit_profile')"
                  class="w-full px-4 py-2.5 rounded-full bg-forest text-white font-display font-bold text-xs flex items-center gap-2.5 hover:bg-forest-soft transition-colors"
                >
                  <app-icon name="user" iconClass="w-4 h-4 shrink-0" />
                  <span>{{ pr.editProfile }}</span>
                </button>

                <button
                  type="button"
                  (click)="section.set('saved_addresses')"
                  class="w-full px-4 py-2.5 rounded-2xl hover:bg-surface text-xs font-medium text-ink flex items-center justify-between transition-colors"
                >
                  <span class="inline-flex items-center gap-2.5">
                    <app-icon name="map-pin" iconClass="w-4 h-4 text-ink-muted shrink-0" />
                    <span>{{ pr.savedAddresses }}</span>
                  </span>
                  <span class="tabular-nums text-ink-muted font-semibold">{{ langSvc.fmtNum(userAddresses.length) }}</span>
                </button>

                <button
                  type="button"
                  (click)="section.set('business_applications')"
                  class="w-full px-4 py-2.5 rounded-2xl hover:bg-surface text-xs font-medium text-ink flex items-center justify-between transition-colors"
                >
                  <span class="inline-flex items-center gap-2.5">
                    <app-icon name="building-2" iconClass="w-4 h-4 text-ink-muted shrink-0" />
                    <span>{{ pr.businessApps }}</span>
                  </span>
                  <span class="tabular-nums text-ink-muted font-semibold">{{ langSvc.fmtNum(userApps.length) }}</span>
                </button>

                <button
                  type="button"
                  (click)="section.set('session_security')"
                  class="w-full px-4 py-2.5 rounded-2xl hover:bg-surface text-xs font-medium text-ink flex items-center gap-2.5 transition-colors"
                >
                  <app-icon name="shield" iconClass="w-4 h-4 text-ink-muted shrink-0" />
                  <span>{{ pr.sessionSecurity }}</span>
                </button>
              </div>

              <div class="pt-3 border-t border-hairline space-y-1.5">
                <button
                  type="button"
                  (click)="close(); stateSvc.navigate('orders')"
                  class="w-full px-4 py-2.5 rounded-2xl hover:bg-surface text-xs font-medium text-ink flex items-center justify-between transition-colors"
                >
                  <span class="inline-flex items-center gap-2.5">
                    <app-icon name="package" iconClass="w-4 h-4 text-forest shrink-0" />
                    <span>{{ pr.myOrders }}</span>
                  </span>
                  <span class="tabular-nums text-ink-muted font-semibold">{{ langSvc.fmtNum(stateSvc.myOrders().length) }}</span>
                </button>

                <button
                  type="button"
                  (click)="close(); stateSvc.navigate('wishlist')"
                  class="w-full px-4 py-2.5 rounded-2xl hover:bg-surface text-xs font-medium text-ink flex items-center justify-between transition-colors"
                >
                  <span class="inline-flex items-center gap-2.5">
                    <app-icon name="heart" iconClass="w-4 h-4 text-forest shrink-0" />
                    <span>{{ pr.myWishlist }}</span>
                  </span>
                  <span class="tabular-nums text-ink-muted font-semibold">{{ langSvc.fmtNum(st.wishlist.length) }}</span>
                </button>
              </div>

              <div class="pt-1">
                <button
                  type="button"
                  (click)="close(); stateSvc.signOut()"
                  class="w-full py-2.5 rounded-full border border-hairline hover:border-tomato hover:text-tomato text-ink-muted text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <app-icon name="log-out" iconClass="w-4 h-4" />
                  <span>{{ pr.signOut }}</span>
                </button>
              </div>
            </div>
          }

          <!-- SUB-VIEWS -->
          @if (!isMenu) {
            <div class="p-6 overflow-y-auto flex-1 space-y-5">
              @if (section() === 'edit_profile') {
                <div class="space-y-5">
                  <div class="pb-4 border-b border-hairline">
                    <h3 class="font-display font-bold text-xl text-ink">{{ pr.profileDetails }}</h3>
                    <p class="text-xs text-ink-muted mt-1">{{ pr.profileSub }}</p>
                  </div>

                  <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4">
                    <label class="block">
                      <span class="text-xs font-medium text-ink block mb-1.5">{{ pr.fullName }}</span>
                      <input
                        type="text"
                        formControlName="fullName"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-hairline text-sm text-ink focus:border-forest focus:outline-none"
                      />
                    </label>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label class="block">
                        <span class="text-xs font-medium text-ink block mb-1.5">{{ pr.mobileNumber }}</span>
                        <input
                          type="tel"
                          formControlName="mobile"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-hairline text-sm text-ink focus:border-forest focus:outline-none"
                        />
                      </label>
                      <label class="block">
                        <span class="text-xs font-medium text-ink block mb-1.5">{{ pr.emailAddress }}</span>
                        <input
                          type="email"
                          formControlName="email"
                          class="w-full px-3.5 py-2.5 rounded-xl border border-hairline text-sm text-ink focus:border-forest focus:outline-none"
                        />
                      </label>
                    </div>

                    @if (savedNotice()) {
                      <p class="text-xs font-semibold text-forest flex items-center gap-1.5">
                        <app-icon name="check-circle-2" iconClass="w-4 h-4 shrink-0" />
                        <span>{{ pr.savedSuccess }}</span>
                      </p>
                    }

                    <div class="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        class="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-soft text-white text-xs font-semibold transition-colors"
                      >
                        {{ pr.saveChanges }}
                      </button>
                      <button
                        type="button"
                        (click)="openApplyBusiness()"
                        class="px-6 py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold transition-colors"
                      >
                        {{ pr.applyBusiness }}
                      </button>
                    </div>
                  </form>
                </div>
              }

              @if (section() === 'saved_addresses') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between gap-3 pb-3 border-b border-hairline">
                    <p class="text-xs text-ink-muted">{{ pr.addrSub }}</p>
                    <button
                      type="button"
                      (click)="startNewAddress(userAddresses.length === 0)"
                      class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold shrink-0"
                    >
                      <app-icon name="plus" iconClass="w-3.5 h-3.5" />
                      <span>{{ pr.addNew }}</span>
                    </button>
                  </div>

                  @if (showAddrForm()) {
                    <form
                      [formGroup]="addrForm"
                      (ngSubmit)="submitAddress()"
                      class="p-4 rounded-2xl bg-surface space-y-3 border border-hairline"
                    >
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label class="block">
                          <span class="text-[11px] font-medium text-ink block mb-1">{{ pr.label }}</span>
                          <input
                            type="text"
                            formControlName="label"
                            [placeholder]="pr.labelPlaceholder"
                            class="w-full px-3 py-2 rounded-xl border border-hairline bg-white text-xs focus:border-forest focus:outline-none"
                          />
                        </label>
                        <label class="block">
                          <span class="text-[11px] font-medium text-ink block mb-1">{{ pr.deliveryArea }}</span>
                          <select
                            formControlName="areaId"
                            class="w-full px-3 py-2 rounded-xl border border-hairline bg-white text-xs focus:border-forest focus:outline-none"
                          >
                            @for (a of stateSvc.areas; track a.id) {
                              <option [value]="a.id">
                                {{ langSvc.locArea(a.name) }}, {{ langSvc.locDistrict(a.district) }}
                              </option>
                            }
                          </select>
                        </label>
                      </div>
                      <label class="block">
                        <span class="text-[11px] font-medium text-ink block mb-1">{{ pr.streetAddress }}</span>
                        <input
                          type="text"
                          formControlName="streetAddress"
                          [placeholder]="pr.streetPlaceholder"
                          class="w-full px-3 py-2 rounded-xl border border-hairline bg-white text-xs focus:border-forest focus:outline-none"
                        />
                      </label>
                      <label class="inline-flex items-center gap-2 text-xs text-ink-muted">
                        <input type="checkbox" formControlName="isDefault" class="accent-forest" />
                        <span>{{ pr.setDefaultCheck }}</span>
                      </label>
                      <div class="flex gap-2 pt-1">
                        <button
                          type="submit"
                          class="px-4 py-1.5 rounded-full bg-forest hover:bg-forest-soft text-white text-xs font-semibold"
                        >
                          {{ editingId() ? pr.updateAddress : pr.saveAddress }}
                        </button>
                        <button
                          type="button"
                          (click)="showAddrForm.set(false); editingId.set(undefined)"
                          class="px-4 py-1.5 rounded-full border border-hairline text-xs text-ink-muted hover:text-ink"
                        >
                          {{ pr.cancel }}
                        </button>
                      </div>
                    </form>
                  }

                  <div class="space-y-3">
                    @if (userAddresses.length === 0) {
                      <p class="text-xs text-ink-muted text-center py-6">{{ pr.noAddresses }}</p>
                    } @else {
                      @for (a of userAddresses; track a.id) {
                        <div
                          [class]="'p-4 rounded-2xl border flex items-start justify-between gap-3 text-xs ' + (a.isDefault ? 'border-forest bg-surface/60' : 'border-hairline bg-white')"
                        >
                          <div class="min-w-0 space-y-1">
                            <div class="flex flex-wrap items-center gap-2">
                              <span class="font-display font-bold text-ink">{{ langSvc.locAddressLabel(a.label) }}</span>
                              <span class="text-forest font-semibold">
                                {{ langSvc.locArea(a.areaName) }}, {{ langSvc.locDistrict(a.district) }}
                              </span>
                              @if (a.isDefault) {
                                <span class="px-2 py-0.5 rounded-full bg-forest text-white text-[10px] font-semibold">
                                  {{ pr.defaultBadge }}
                                </span>
                              }
                            </div>
                            <p class="text-ink-muted">{{ a.streetAddress }}</p>
                          </div>

                          <div class="flex items-center gap-1.5 shrink-0">
                            @if (!a.isDefault) {
                              <button
                                type="button"
                                (click)="stateSvc.setDefaultAddress(a.id)"
                                class="px-2.5 py-1 rounded-full border border-hairline hover:border-forest text-[11px] font-medium text-ink"
                              >
                                {{ pr.setDefault }}
                              </button>
                            }
                            <button
                              type="button"
                              (click)="startEditAddress(a)"
                              [attr.aria-label]="pr.editAria + ': ' + langSvc.locAddressLabel(a.label)"
                              class="p-1.5 rounded-full text-ink-muted hover:text-forest hover:bg-surface"
                            >
                              <app-icon name="pencil" iconClass="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              (click)="stateSvc.deleteAddress(a.id)"
                              [attr.aria-label]="pr.deleteAria + ': ' + langSvc.locAddressLabel(a.label)"
                              class="p-1.5 rounded-full text-ink-muted hover:text-tomato hover:bg-surface"
                            >
                              <app-icon name="trash-2" iconClass="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      }
                    }
                  </div>
                </div>
              }

              @if (section() === 'business_applications') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between gap-3 pb-3 border-b border-hairline">
                    <p class="text-xs text-ink-muted">{{ pr.appsSub }}</p>
                    <button
                      type="button"
                      (click)="openApplyBusiness()"
                      class="px-4 py-1.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep text-xs font-bold shrink-0"
                    >
                      {{ pr.applyBusinessPlus }}
                    </button>
                  </div>

                  @if (userApps.length === 0) {
                    <div class="p-6 rounded-2xl bg-surface text-center space-y-2">
                      <app-icon name="building-2" iconClass="w-7 h-7 text-forest mx-auto" />
                      <p class="text-xs font-semibold text-ink">{{ pr.noAppsTitle }}</p>
                      <p class="text-xs text-ink-muted">{{ pr.noAppsDesc }}</p>
                    </div>
                  } @else {
                    <div class="space-y-3">
                      @for (app of userApps; track app.id) {
                        <div class="p-4 rounded-2xl border border-hairline space-y-2 text-xs bg-white">
                          <div class="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p class="font-display font-bold text-sm text-ink">{{ app.businessName }}</p>
                              <p class="text-ink-muted">
                                {{ langSvc.locCategoryScope(app.categoryScope) }} · {{ pr.licence }}:
                                <span class="font-mono text-ink">{{ app.licenseNo }}</span>
                              </p>
                            </div>
                            <div class="flex items-center gap-2">
                              @if (app.riskLevel === 'HIGH_RISK') {
                                <span class="px-2.5 py-0.5 rounded-full bg-burning-flame/40 text-abyssal text-[10px] font-bold">
                                  {{ pr.highRisk }}
                                </span>
                              }
                              <span
                                [class]="'px-2.5 py-0.5 rounded-full text-[11px] font-bold ' + (app.status === 'ACTIVE' ? 'bg-lime-fresh/40 text-forest-deep' : app.status === 'REJECTED' ? 'bg-red-100 text-tomato' : 'bg-surface text-forest')"
                              >
                                {{ langSvc.locStatus(app.status) }}
                              </span>
                            </div>
                          </div>

                          <p class="text-[11px] text-ink-muted">
                            {{ pr.submitted }} {{ langSvc.locDate(app.submittedAt) }} · {{ pr.idLabel }}:
                            <span class="font-mono">{{ langSvc.fmtNum(app.id) }}</span>
                          </p>

                          @if (app.rejectionReason) {
                            <p class="p-2.5 rounded-xl bg-red-50 text-tomato text-[11px]">
                              {{ pr.rejectionNote }}: {{ app.rejectionReason }}
                            </p>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }

              @if (section() === 'session_security') {
                <div class="space-y-5 text-xs">
                  @if (securityNotice()) {
                    <div class="p-3 rounded-xl bg-surface border border-forest/20 text-forest font-semibold flex items-center gap-2">
                      <app-icon name="check-circle-2" iconClass="w-4 h-4 shrink-0" />
                      <span>{{ securityNotice() }}</span>
                    </div>
                  }

                  <div class="p-4 rounded-2xl bg-surface border border-hairline space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 class="font-display font-bold text-sm text-ink">{{ pr.activeSessions }}</h4>
                        <p class="text-[11px] text-ink-muted">{{ pr.activeSessionsSub }}</p>
                      </div>
                      @if (sessions().length > 1) {
                        <button
                          type="button"
                          (click)="logoutOtherDevices()"
                          class="px-3 py-1.5 rounded-full border border-hairline bg-white hover:border-tomato hover:text-tomato text-[11px] font-semibold transition-colors"
                        >
                          {{ pr.logoutOthers }}
                        </button>
                      }
                    </div>

                    <div class="divide-y divide-hairline bg-white rounded-xl border border-hairline">
                      @for (s of sessions(); track s.id) {
                        @let deviceLabel = pr.sessions[s.deviceKey];
                        @let activeLabel = pr.sessions[s.lastActiveKey];
                        <div class="px-3.5 py-3 flex items-center justify-between gap-3">
                          <div class="flex items-start gap-2.5 min-w-0">
                            <app-icon
                              [name]="s.icon === 'mobile' ? 'smartphone' : 'monitor'"
                              [iconClass]="'w-4 h-4 shrink-0 mt-0.5 ' + (s.icon === 'mobile' ? 'text-forest' : 'text-ink-muted')"
                            />
                            <div class="min-w-0">
                              <p class="font-semibold text-ink truncate">{{ deviceLabel }}</p>
                              <p class="text-[11px] text-ink-muted">{{ langSvc.locArea(s.location) }} · {{ activeLabel }}</p>
                            </div>
                          </div>
                          @if (s.current) {
                            <span class="px-2.5 py-0.5 rounded-full bg-lime-fresh/40 text-forest-deep text-[10px] font-bold shrink-0">
                              {{ pr.current }}
                            </span>
                          } @else {
                            <button
                              type="button"
                              (click)="revokeSession(s.id, deviceLabel)"
                              class="px-2.5 py-1 rounded-full border border-hairline hover:border-tomato hover:text-tomato text-[11px] font-semibold text-ink shrink-0 transition-colors"
                            >
                              {{ pr.revoke }}
                            </button>
                          }
                        </div>
                      }
                    </div>
                  </div>

                  <div class="p-4 rounded-2xl bg-surface border border-hairline space-y-3.5">
                    <h4 class="font-display font-bold text-sm text-ink">{{ pr.securitySettings }}</h4>

                    <label class="flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <p class="font-semibold text-ink">{{ pr.twoFactor }}</p>
                        <p class="text-[11px] text-ink-muted">{{ pr.twoFactorSub }}</p>
                      </div>
                      <input
                        type="checkbox"
                        [ngModel]="twoFactorEnabled()"
                        (ngModelChange)="toggleTwoFactor($event)"
                        class="w-4 h-4 accent-forest shrink-0"
                      />
                    </label>

                    <label class="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-hairline">
                      <div>
                        <p class="font-semibold text-ink">{{ pr.loginAlerts }}</p>
                        <p class="text-[11px] text-ink-muted">{{ pr.loginAlertsSub }}</p>
                      </div>
                      <input
                        type="checkbox"
                        [ngModel]="loginAlertsEnabled()"
                        (ngModelChange)="toggleLoginAlerts($event)"
                        class="w-4 h-4 accent-forest shrink-0"
                      />
                    </label>

                    <div class="flex items-center justify-between gap-3 pt-2 border-t border-hairline">
                      <div>
                        <p class="font-semibold text-ink">{{ pr.sessionTimeout }}</p>
                        <p class="text-[11px] text-ink-muted">{{ pr.sessionTimeoutSub }}</p>
                      </div>
                      <select
                        [ngModel]="sessionTimeout()"
                        (ngModelChange)="changeTimeout($event)"
                        [attr.aria-label]="pr.sessionTimeout"
                        class="px-3 py-1.5 rounded-xl border border-hairline bg-white text-xs font-medium text-ink focus:border-forest focus:outline-none"
                      >
                        <option value="15m">{{ pr.timeout15m }}</option>
                        <option value="30m">{{ pr.timeout30m }}</option>
                        <option value="1h">{{ pr.timeout1h }}</option>
                        <option value="7d">{{ pr.timeout7d }}</option>
                      </select>
                    </div>

                    <div class="pt-2 border-t border-hairline flex items-center justify-between gap-3">
                      <div>
                        <p class="font-semibold text-ink">{{ pr.accountPassword }}</p>
                        <p class="text-[11px] text-ink-muted">{{ pr.accountPasswordSub }}</p>
                      </div>
                      <button
                        type="button"
                        (click)="openChangePassword()"
                        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-hairline hover:border-forest text-forest font-semibold text-xs shrink-0"
                      >
                        <app-icon name="key-round" iconClass="w-3.5 h-3.5" />
                        <span>{{ pr.changePassword }}</span>
                      </button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class CustomerProfileModalComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);
  private readonly fb = inject(FormBuilder);

  readonly section = signal<ModalSection>('menu');
  readonly savedNotice = signal(false);
  readonly showAddrForm = signal(false);
  readonly editingId = signal<string | undefined>(undefined);
  readonly sessions = signal<ActiveSessionRow[]>(INITIAL_SESSIONS);
  readonly twoFactorEnabled = signal(false);
  readonly loginAlertsEnabled = signal(true);
  readonly sessionTimeout = signal('30m');
  readonly securityNotice = signal('');

  readonly profileForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    mobile: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  readonly addrForm = this.fb.nonNullable.group({
    label: ['Home', Validators.required],
    areaId: [this.stateSvc.areas[0]?.id || 'area_dhanmondi', Validators.required],
    streetAddress: ['', Validators.required],
    isDefault: [false],
  });

  constructor() {
    effect(() => {
      const user = this.stateSvc.state().user;
      if (user) {
        this.profileForm.patchValue({
          fullName: user.fullName,
          mobile: user.mobile,
          email: user.email,
        });
        this.twoFactorEnabled.set(user.twoFactorEnabled);
      }
    });

    effect(() => {
      if (!this.stateSvc.profileModalOpen()) {
        this.section.set('menu');
        this.showAddrForm.set(false);
        this.securityNotice.set('');
      }
    });
  }

  @HostListener('window:keydown.escape')
  onEsc(): void {
    if (this.stateSvc.profileModalOpen()) this.close();
  }

  getUserAddresses(uid: string): SavedAddress[] {
    return this.stateSvc.state().savedAddresses.filter((a) => a.userId === uid);
  }

  getUserApps(uid: string) {
    return this.stateSvc.state().applications.filter((a) => a.applicantUserId === uid);
  }

  close(): void {
    this.stateSvc.profileModalOpen.set(false);
  }

  saveProfile(): void {
    const val = this.profileForm.getRawValue();
    if (!val.fullName.trim() || !val.mobile.trim() || !val.email.trim()) return;
    this.stateSvc.updateProfile({
      fullName: val.fullName.trim(),
      mobile: val.mobile.trim(),
      email: val.email.trim().toLowerCase(),
    });
    this.savedNotice.set(true);
    window.setTimeout(() => this.savedNotice.set(false), 2500);
  }

  startNewAddress(isDefault: boolean): void {
    this.editingId.set(undefined);
    this.addrForm.reset({
      label: 'Home',
      areaId: this.stateSvc.areas[0]?.id || 'area_dhanmondi',
      streetAddress: '',
      isDefault,
    });
    this.showAddrForm.update((v) => !v);
  }

  startEditAddress(addr: SavedAddress): void {
    this.editingId.set(addr.id);
    this.addrForm.setValue({
      label: addr.label,
      areaId: addr.areaId,
      streetAddress: addr.streetAddress,
      isDefault: Boolean(addr.isDefault),
    });
    this.showAddrForm.set(true);
  }

  submitAddress(): void {
    const val = this.addrForm.getRawValue();
    const area = this.stateSvc.areas.find((a) => a.id === val.areaId) || this.stateSvc.areas[0];
    if (!val.streetAddress.trim() || !area) return;
    this.stateSvc.saveAddress({
      id: this.editingId(),
      label: val.label.trim() || 'Home',
      areaId: area.id,
      areaName: area.name,
      district: area.district,
      streetAddress: val.streetAddress.trim(),
      isDefault: val.isDefault,
    });
    this.editingId.set(undefined);
    this.showAddrForm.set(false);
  }

  revokeSession(id: string, deviceName: string): void {
    this.sessions.update((prev) => prev.filter((s) => s.id !== id));
    this.securityNotice.set(`${this.langSvc.t().profile.noticeRevoked} ${deviceName}`);
    window.setTimeout(() => this.securityNotice.set(''), 2800);
  }

  logoutOtherDevices(): void {
    this.sessions.update((prev) => prev.filter((s) => s.current));
    this.securityNotice.set(this.langSvc.t().profile.noticeLoggedOutOthers);
    window.setTimeout(() => this.securityNotice.set(''), 2800);
  }

  toggleTwoFactor(val: boolean): void {
    this.twoFactorEnabled.set(val);
    const pr = this.langSvc.t().profile;
    this.securityNotice.set(val ? pr.notice2faOn : pr.notice2faOff);
  }

  toggleLoginAlerts(val: boolean): void {
    this.loginAlertsEnabled.set(val);
    this.securityNotice.set(this.langSvc.t().profile.noticeAlertsSaved);
  }

  changeTimeout(val: string): void {
    this.sessionTimeout.set(val);
    this.securityNotice.set(this.langSvc.t().profile.noticeTimeoutUpdated);
  }

  openApplyBusiness(): void {
    this.close();
    this.stateSvc.openAuthModal('apply');
  }

  openChangePassword(): void {
    this.close();
    this.stateSvc.openAuthModal('forgot');
  }
}
