import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { AuthUser, Membership } from '../../../core/models/domain';
import { DEMO_USERS } from '../../../core/data/seed';
import { LangService } from '../../../core/services/lang.service';
import { MarketStateService, type AuthModalMode } from '../../../core/services/market-state.service';
import { IconComponent } from '../icon/icon.component';

const BUSINESS_CATEGORIES = [
  'Fresh Produce & Grocery',
  'Electronics & Gadgets',
  'Pharmacy & Healthcare',
  'Restaurant & Food Delivery',
  'Bakery & Dairy',
  'Seafood & Meat',
  'Salon & Beauty Booking',
  'Car Service & Automotive',
  'Home & Kitchen Services',
  'Regulated Health Supplements',
];

@Component({
  selector: 'app-auth-apply-modal',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent],
  template: `
    @if (stateSvc.authOpen()) {
      @let mode = stateSvc.authMode();
      @let st = stateSvc.state();
      @let user = st.user;
      @let a = langSvc.t().auth;

      <div
        class="fixed inset-0 z-50 bg-transparent flex items-center justify-center p-4"
        (click)="stateSvc.closeAuthModal()"
      >
        <div
          class="bg-white rounded-3xl max-w-lg w-full border border-hairline shadow-[0_24px_60px_rgba(0,0,0,0.18)] overflow-hidden max-h-[90vh] flex flex-col"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
        >
          <div class="px-6 py-4 border-b border-hairline flex items-center justify-between">
            <div>
              <h2 class="font-display font-bold text-lg text-ink">{{ a.titles[mode] }}</h2>
              <p class="text-xs text-ink-muted">
                {{ getSubtitle(mode, a) }}
              </p>
            </div>
            <button
              type="button"
              (click)="stateSvc.closeAuthModal()"
              [attr.aria-label]="a.closeModal"
              class="text-ink-muted hover:text-ink p-1"
            >
              <app-icon name="x" iconClass="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-5">
            <!-- LOGIN -->
            @if (mode === 'login') {
              <div class="flex gap-2 p-1 bg-surface rounded-full">
                <button
                  type="button"
                  class="flex-1 py-1.5 rounded-full bg-white text-forest text-xs font-semibold shadow-sm"
                >
                  {{ a.signIn }}
                </button>
                <button
                  type="button"
                  (click)="switchMode('register')"
                  class="flex-1 py-1.5 rounded-full text-ink-muted text-xs font-medium hover:text-ink"
                >
                  {{ a.registerCustomer }}
                </button>
              </div>

              <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="space-y-3">
                <label class="block">
                  <span class="text-xs font-medium text-ink block mb-1">{{ a.emailOrMobile }}</span>
                  <input
                    type="text"
                    formControlName="email"
                    [placeholder]="a.emailPlaceholder"
                    class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                  />
                </label>

                <label class="block">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-medium text-ink">{{ a.password }}</span>
                    <button
                      type="button"
                      (click)="openForgot()"
                      class="text-[11px] font-semibold text-forest hover:underline"
                    >
                      {{ a.forgotPassword }}
                    </button>
                  </div>
                  <div class="relative">
                    <input
                      [type]="showLoginPass() ? 'text' : 'password'"
                      formControlName="password"
                      [placeholder]="a.enterPassword"
                      class="w-full pl-3.5 pr-10 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                    <button
                      type="button"
                      (click)="showLoginPass.set(!showLoginPass())"
                      [attr.aria-label]="showLoginPass() ? a.hidePass : a.showPass"
                      class="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest p-1"
                    >
                      <app-icon [name]="showLoginPass() ? 'eye-off' : 'eye'" iconClass="w-4 h-4" />
                    </button>
                  </div>
                </label>

                @if (loginError()) {
                  <p class="text-xs text-tomato font-medium">{{ loginError() }}</p>
                }
                <button
                  type="submit"
                  class="w-full py-2.5 rounded-full bg-forest hover:bg-forest-soft text-white font-semibold text-sm transition-colors"
                >
                  {{ a.signIn }}
                </button>
              </form>

              <div class="pt-4 border-t border-hairline space-y-2.5">
                <p class="text-xs font-semibold text-ink-muted">{{ a.quickDemo }}</p>
                <div class="grid grid-cols-1 gap-2">
                  @for (du of demoUsers; track du.id) {
                    <button
                      type="button"
                      (click)="stateSvc.signIn(du)"
                      class="text-left px-3.5 py-2.5 rounded-xl border border-hairline hover:border-forest hover:bg-surface transition-colors flex items-center justify-between gap-3"
                    >
                      <div class="min-w-0">
                        <p class="text-xs font-semibold text-ink">{{ du.fullName }}</p>
                        <p class="text-[11px] text-ink-muted truncate">{{ du.email }}</p>
                      </div>
                      <span class="text-[11px] font-semibold text-forest shrink-0">
                        {{ du.memberships.length > 1 ? langSvc.fmtNum(du.memberships.length) + ' ' + a.contexts : langSvc.locRole(du.memberships[0].role) }}
                      </span>
                    </button>
                  }
                </div>
              </div>
            }

            <!-- REGISTER -->
            @if (mode === 'register') {
              <div class="flex gap-2 p-1 bg-surface rounded-full">
                <button
                  type="button"
                  (click)="otpStep.set(false); switchMode('login')"
                  class="flex-1 py-1.5 rounded-full text-ink-muted text-xs font-medium hover:text-ink"
                >
                  {{ a.signIn }}
                </button>
                <button
                  type="button"
                  class="flex-1 py-1.5 rounded-full bg-white text-forest text-xs font-semibold shadow-sm"
                >
                  {{ a.registerCustomer }}
                </button>
              </div>

              @if (!otpStep()) {
                <form [formGroup]="regForm" (ngSubmit)="submitRegister()" class="space-y-3">
                  <div class="p-3 rounded-xl bg-surface text-xs text-ink-muted flex items-start gap-2">
                    <app-icon name="shield-check" iconClass="w-4 h-4 text-forest shrink-0 mt-0.5" />
                    <span>
                      {{ a.regNoticePrefix }} <strong>{{ a.regNoticeBold }}</strong> {{ a.regNoticeSuffix }}
                    </span>
                  </div>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.fullName }}</span>
                    <input
                      type="text"
                      formControlName="fullName"
                      [placeholder]="a.fullNamePlaceholder"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label class="block">
                      <span class="text-xs font-medium text-ink block mb-1">{{ a.mobileNumber }}</span>
                      <input
                        type="tel"
                        formControlName="mobile"
                        [placeholder]="a.mobilePlaceholder"
                        class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                      />
                    </label>
                    <label class="block">
                      <span class="text-xs font-medium text-ink block mb-1">{{ a.email }}</span>
                      <input
                        type="email"
                        formControlName="email"
                        [placeholder]="a.emailPlaceholder"
                        class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                      />
                    </label>
                  </div>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.password }}</span>
                    <div class="relative">
                      <input
                        [type]="showRegPass() ? 'text' : 'password'"
                        formControlName="password"
                        [placeholder]="a.minPassword"
                        class="w-full pl-3.5 pr-10 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                      />
                      <button
                        type="button"
                        (click)="showRegPass.set(!showRegPass())"
                        [attr.aria-label]="showRegPass() ? a.hidePass : a.showPass"
                        class="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest p-1"
                      >
                        <app-icon [name]="showRegPass() ? 'eye-off' : 'eye'" iconClass="w-4 h-4" />
                      </button>
                    </div>
                  </label>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.confirmPassword }}</span>
                    <input
                      [type]="showRegPass() ? 'text' : 'password'"
                      formControlName="confirmPassword"
                      [placeholder]="a.reenterPassword"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  @if (regForm.value.confirmPassword && regForm.value.password !== regForm.value.confirmPassword) {
                    <p class="text-[11px] text-tomato font-medium">{{ a.passMismatch }}</p>
                  }
                  @if (regError()) {
                    <p class="text-xs text-tomato font-medium">{{ regError() }}</p>
                  }
                  <button
                    type="submit"
                    class="w-full py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep font-display font-bold text-sm transition-colors"
                  >
                    {{ a.sendOtp }}
                  </button>
                </form>
              } @else {
                <form [formGroup]="otpForm" (ngSubmit)="submitOtp()" class="space-y-4">
                  <div class="p-4 rounded-xl bg-surface text-xs space-y-1">
                    <p class="font-semibold text-ink">{{ a.otpTitle }}</p>
                    <p class="text-ink-muted">
                      {{ a.otpDesc }} {{ regForm.value.mobile }}. {{ a.verificationCode }}:
                      <strong class="font-mono text-forest">482190</strong>
                    </p>
                  </div>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.sixDigitCode }}</span>
                    <input
                      type="text"
                      formControlName="code"
                      placeholder="482190"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-center font-mono text-base tracking-widest focus:border-forest focus:outline-none"
                    />
                  </label>
                  @if (regError()) {
                    <p class="text-xs text-tomato font-medium">{{ regError() }}</p>
                  }
                  <button
                    type="submit"
                    class="w-full py-2.5 rounded-full bg-forest hover:bg-forest-soft text-white font-semibold text-sm transition-colors"
                  >
                    {{ a.verifyActivate }}
                  </button>
                </form>
              }
            }

            <!-- FORGOT PASSWORD -->
            @if (mode === 'forgot') {
              @if (forgotStep() === 'request') {
                <form [formGroup]="forgotReqForm" (ngSubmit)="submitForgotRequest()" class="space-y-4">
                  <p class="text-xs text-ink-muted leading-relaxed">{{ a.forgotDesc }}</p>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.emailOrMobile }}</span>
                    <input
                      type="text"
                      formControlName="identifier"
                      [placeholder]="a.emailMobilePlaceholder"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  @if (forgotError()) {
                    <p class="text-xs text-tomato font-medium">{{ forgotError() }}</p>
                  }
                  <div class="flex gap-2">
                    <button
                      type="button"
                      (click)="switchMode('login')"
                      class="px-5 py-2.5 rounded-full border border-hairline text-xs font-semibold text-ink"
                    >
                      {{ a.back }}
                    </button>
                    <button
                      type="submit"
                      class="flex-1 py-2.5 rounded-full bg-forest text-white text-sm font-semibold hover:bg-forest-soft"
                    >
                      {{ a.sendResetCode }}
                    </button>
                  </div>
                </form>
              }

              @if (forgotStep() === 'verify') {
                <form [formGroup]="forgotConfirmForm" (ngSubmit)="submitForgotConfirm()" class="space-y-3">
                  <div class="p-3.5 rounded-xl bg-surface text-xs space-y-1">
                    <p class="font-semibold text-ink">{{ a.recoveryIssued }}</p>
                    <p class="text-ink-muted">
                      {{ a.enterCode }} <strong class="font-mono text-forest">739104</strong> {{ a.andChooseNewPass }}
                    </p>
                  </div>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.sixDigitRecovery }}</span>
                    <input
                      type="text"
                      formControlName="code"
                      placeholder="739104"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-center font-mono text-base tracking-widest focus:border-forest focus:outline-none"
                    />
                  </label>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.newPassword }}</span>
                    <input
                      type="password"
                      formControlName="newPassword"
                      [placeholder]="a.minPassword"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.confirmNewPassword }}</span>
                    <input
                      type="password"
                      formControlName="confirmNewPassword"
                      [placeholder]="a.reenterNewPassword"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  @if (forgotError()) {
                    <p class="text-xs text-tomato font-medium">{{ forgotError() }}</p>
                  }
                  <button
                    type="submit"
                    class="w-full py-2.5 rounded-full bg-lime-fresh hover:bg-lime-hover text-forest-deep font-display font-bold text-sm"
                  >
                    {{ a.updatePassword }}
                  </button>
                </form>
              }

              @if (forgotStep() === 'done') {
                <div class="p-5 rounded-2xl bg-surface text-center space-y-3">
                  <app-icon name="check-circle-2" iconClass="w-10 h-10 text-forest mx-auto" />
                  <h3 class="font-display font-bold text-lg text-ink">{{ a.passwordUpdated }}</h3>
                  <p class="text-xs text-ink-muted">{{ a.passwordUpdatedDesc }}</p>
                  <button
                    type="button"
                    (click)="returnToLoginAfterReset()"
                    class="px-6 py-2 rounded-full bg-forest text-white text-xs font-semibold"
                  >
                    {{ a.goToSignIn }}
                  </button>
                </div>
              }
            }

            <!-- CONTEXT PICKER -->
            @if (mode === 'context' && user) {
              <div class="space-y-3">
                <div class="p-3 rounded-xl bg-surface text-xs text-ink-muted">
                  {{ a.signedInAs }} <strong class="text-ink">{{ user.fullName }}</strong>. {{ a.chooseContextHint }}
                </div>
                @for (m of user.memberships; track m.id) {
                  @let isSelected = isContextSelected(m, st.activeContext);
                  <button
                    type="button"
                    (click)="stateSvc.selectContext(m)"
                    [class]="'w-full text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-3 ' + (isSelected ? 'border-forest bg-surface' : 'border-hairline hover:border-forest')"
                  >
                    <div class="flex items-start gap-3">
                      <div class="w-9 h-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center shrink-0">
                        <app-icon name="building-2" iconClass="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p class="font-display font-semibold text-sm text-ink">
                          {{ langSvc.locBizName(m.businessName || 'Platform Scope') }}
                        </p>
                        <p class="text-xs text-ink-muted">
                          @if (m.locationName) { {{ langSvc.locBranch(m.locationName) }} · }
                          {{ a.role }}: <strong class="text-ink">{{ langSvc.locRole(m.role) }}</strong> ({{ langSvc.locStatus(m.scopeType) }})
                        </p>
                      </div>
                    </div>
                    <span class="text-xs font-semibold text-forest shrink-0">
                      {{ isSelected ? a.active : a.select }}
                    </span>
                  </button>
                }
              </div>
            }

            <!-- SIMPLE PROFILE -->
            @if (mode === 'profile' && user) {
              <div class="space-y-4">
                <div class="p-4 rounded-2xl bg-surface space-y-1.5">
                  <p class="font-display font-bold text-base text-ink">{{ user.fullName }}</p>
                  <p class="text-xs text-ink-muted">{{ user.email }} · {{ user.mobile }}</p>
                </div>
                <button
                  type="button"
                  (click)="stateSvc.signOut()"
                  class="w-full py-2.5 rounded-full border border-hairline hover:border-tomato hover:text-tomato text-ink-muted text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <app-icon name="log-out" iconClass="w-3.5 h-3.5" />
                  <span>{{ a.signOut }}</span>
                </button>
              </div>
            }

            <!-- APPLY FOR BUSINESS (AUTH-GATED) -->
            @if (mode === 'apply') {
              @if (!user) {
                <div class="p-6 rounded-2xl bg-surface text-center space-y-3">
                  <app-icon name="shield-check" iconClass="w-9 h-9 text-forest mx-auto" />
                  <h3 class="font-display font-bold text-base text-ink">{{ a.loginRequiredTitle }}</h3>
                  <p class="text-xs text-ink-muted">{{ a.loginRequiredDesc }}</p>
                  <button
                    type="button"
                    (click)="switchMode('login')"
                    class="px-6 py-2 rounded-full bg-forest text-white text-xs font-semibold"
                  >
                    {{ a.signInRegister }}
                  </button>
                </div>
              } @else if (bizSubmitted()) {
                <div class="p-6 rounded-2xl bg-surface text-center space-y-3">
                  <app-icon name="check-circle-2" iconClass="w-10 h-10 text-forest mx-auto" />
                  <h3 class="font-display font-bold text-lg text-ink">{{ a.appSubmittedTitle }}</h3>
                  <p class="text-sm text-ink-muted">
                    {{ a.appSubmittedPrefix }} <strong>{{ a.appSubmittedBold }}</strong>{{ a.appSubmittedSuffix }}
                  </p>
                  <button
                    type="button"
                    (click)="bizSubmitted.set(false); stateSvc.closeAuthModal()"
                    class="px-6 py-2 rounded-full bg-forest text-white text-xs font-semibold"
                  >
                    {{ a.done }}
                  </button>
                </div>
              } @else {
                <form [formGroup]="applyForm" (ngSubmit)="submitBusinessApp()" class="space-y-3">
                  <div class="p-3 rounded-xl bg-surface text-xs text-ink-muted">
                    {{ a.applyingAs }} <strong class="text-ink">{{ user.fullName }}</strong>. {{ a.trackInProfile }}
                  </div>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.proposedBizName }}</span>
                    <input
                      type="text"
                      formControlName="businessName"
                      [placeholder]="a.bizNamePlaceholder"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.categoryScope }}</span>
                    <select
                      formControlName="categoryScope"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline bg-white text-sm focus:border-forest focus:outline-none"
                    >
                      @for (cat of businessCategories; track cat) {
                        <option [value]="cat">{{ langSvc.locCategoryScope(cat) }}</option>
                      }
                    </select>
                  </label>
                  <label class="block">
                    <span class="text-xs font-medium text-ink block mb-1">{{ a.tradeLicence }}</span>
                    <input
                      type="text"
                      formControlName="licenseNo"
                      placeholder="TRAD/DSCC/XXXXXX/2026"
                      class="w-full px-3.5 py-2 rounded-xl border border-hairline font-mono text-sm focus:border-forest focus:outline-none"
                    />
                  </label>
                  <label class="flex items-start gap-2.5 text-xs text-ink-muted pt-1">
                    <input type="checkbox" formControlName="regulated" class="mt-0.5 accent-forest" />
                    <span>
                      {{ a.regulatedLabelPrefix }} <strong class="text-ink">{{ langSvc.locStatus('HIGH_RISK') }}</strong> {{ a.regulatedLabelSuffix }}
                    </span>
                  </label>
                  @if (bizError()) {
                    <p class="text-xs text-tomato font-medium">{{ bizError() }}</p>
                  }
                  <button
                    type="submit"
                    class="w-full py-2.5 rounded-full bg-forest hover:bg-forest-soft text-white font-semibold text-sm transition-colors"
                  >
                    {{ a.submitApp }}
                  </button>
                </form>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class AuthApplyModalComponent {
  readonly stateSvc = inject(MarketStateService);
  readonly langSvc = inject(LangService);
  private readonly fb = inject(FormBuilder);

  readonly demoUsers = DEMO_USERS;
  readonly businessCategories = BUSINESS_CATEGORIES;

  readonly showLoginPass = signal(false);
  readonly showRegPass = signal(false);
  readonly loginError = signal('');
  readonly regError = signal('');
  readonly otpStep = signal(false);
  readonly forgotStep = signal<'request' | 'verify' | 'done'>('request');
  readonly forgotError = signal('');
  readonly bizSubmitted = signal(false);
  readonly bizError = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['nadia@example.com', Validators.required],
    password: ['demo-pass', Validators.required],
  });

  readonly regForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    mobile: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });

  readonly otpForm = this.fb.nonNullable.group({
    code: [''],
  });

  readonly forgotReqForm = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
  });

  readonly forgotConfirmForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmNewPassword: ['', Validators.required],
  });

  readonly applyForm = this.fb.nonNullable.group({
    businessName: ['', Validators.required],
    categoryScope: [BUSINESS_CATEGORIES[0], Validators.required],
    licenseNo: ['', Validators.required],
    regulated: [false],
  });

  getSubtitle(mode: AuthModalMode, a: ReturnType<LangService['t']>['auth']): string {
    if (mode === 'context') return a.subtitles.context;
    if (mode === 'register') return a.subtitles.register;
    if (mode === 'forgot') return a.subtitles.forgot;
    if (mode === 'apply') return a.subtitles.apply;
    return a.subtitles.default;
  }

  switchMode(mode: AuthModalMode): void {
    this.stateSvc.authMode.set(mode);
  }

  openForgot(): void {
    this.forgotStep.set('request');
    this.forgotReqForm.patchValue({ identifier: this.loginForm.value.email || '' });
    this.forgotError.set('');
    this.switchMode('forgot');
  }

  submitLogin(): void {
    const a = this.langSvc.t().auth;
    const st = this.stateSvc.state();
    const key = (this.loginForm.value.email || '').trim().toLowerCase();
    const pass = this.loginForm.value.password || '';
    const allUsers = [...DEMO_USERS, ...st.registeredUsers];
    const matched = allUsers.find(
      (u) => u.email.toLowerCase() === key || u.mobile.toLowerCase() === key
    );
    if (!matched) {
      this.loginError.set(a.errors.invalidCreds);
      return;
    }
    const storedPass = st.userPasswords[matched.email.toLowerCase()];
    if (storedPass && pass !== storedPass) {
      this.loginError.set(a.errors.wrongPassword);
      return;
    }
    if (!pass.trim()) {
      this.loginError.set(a.errors.enterPassword);
      return;
    }
    this.loginError.set('');
    this.stateSvc.signIn(matched);
  }

  submitRegister(): void {
    const a = this.langSvc.t().auth;
    const val = this.regForm.getRawValue();
    if (!val.fullName.trim() || !val.mobile.trim() || !val.email.trim()) {
      this.regError.set(a.errors.fillAllReg);
      return;
    }
    if (val.password.length < 6) {
      this.regError.set(a.errors.passLength);
      return;
    }
    if (val.password !== val.confirmPassword) {
      this.regError.set(a.errors.passMatch);
      return;
    }
    const allUsers = [...DEMO_USERS, ...this.stateSvc.state().registeredUsers];
    const dup = allUsers.some(
      (u) =>
        u.email.toLowerCase() === val.email.trim().toLowerCase() ||
        u.mobile.trim() === val.mobile.trim()
    );
    if (dup) {
      this.regError.set(a.errors.dupAccount);
      return;
    }
    this.regError.set('');
    this.otpStep.set(true);
  }

  submitOtp(): void {
    const a = this.langSvc.t().auth;
    if (this.otpForm.getRawValue().code.trim() !== '482190') {
      this.regError.set(a.errors.wrongOtp);
      return;
    }
    const val = this.regForm.getRawValue();
    const uid = `usr_${Date.now()}`;
    const newUser: AuthUser = {
      id: uid,
      fullName: val.fullName.trim(),
      email: val.email.trim().toLowerCase(),
      mobile: val.mobile.trim(),
      verified: true,
      twoFactorEnabled: false,
      memberships: [
        {
          id: `mem_${Date.now()}`,
          userId: uid,
          scopeType: 'PLATFORM',
          role: 'CUSTOMER',
        },
      ],
    };
    this.otpStep.set(false);
    this.otpForm.reset({ code: '' });
    this.regForm.reset();
    this.regError.set('');
    this.stateSvc.registerCustomer(newUser, val.password);
  }

  submitForgotRequest(): void {
    const a = this.langSvc.t().auth;
    if (!this.forgotReqForm.getRawValue().identifier.trim()) {
      this.forgotError.set(a.errors.enterIdentifier);
      return;
    }
    this.forgotError.set('');
    this.forgotStep.set('verify');
  }

  submitForgotConfirm(): void {
    const a = this.langSvc.t().auth;
    const val = this.forgotConfirmForm.getRawValue();
    if (val.code.trim() !== '739104') {
      this.forgotError.set(a.errors.wrongRecovery);
      return;
    }
    if (val.newPassword.length < 6) {
      this.forgotError.set(a.errors.newPassLength);
      return;
    }
    if (val.newPassword !== val.confirmNewPassword) {
      this.forgotError.set(a.errors.newPassMatch);
      return;
    }
    this.forgotError.set('');
    this.stateSvc.resetPassword(
      this.forgotReqForm.getRawValue().identifier.trim().toLowerCase(),
      val.newPassword
    );
    this.forgotStep.set('done');
  }

  returnToLoginAfterReset(): void {
    this.loginForm.patchValue({
      email: this.forgotReqForm.getRawValue().identifier,
      password: '',
    });
    this.forgotStep.set('request');
    this.switchMode('login');
  }

  isContextSelected(
    m: Membership,
    ctx: { businessId?: string; locationId?: string; role: string } | null
  ): boolean {
    return (
      ctx?.businessId === m.businessId &&
      ctx?.locationId === m.locationId &&
      ctx?.role === m.role
    );
  }

  submitBusinessApp(): void {
    const a = this.langSvc.t().auth;
    if (!this.stateSvc.state().user) {
      this.bizError.set(a.errors.loginFirst);
      return;
    }
    const val = this.applyForm.getRawValue();
    if (!val.businessName.trim() || !val.licenseNo.trim()) {
      this.bizError.set(a.errors.bizRequired);
      return;
    }
    this.bizError.set('');
    this.stateSvc.submitApplication({
      businessName: val.businessName.trim(),
      categoryScope: val.categoryScope,
      licenseNo: val.licenseNo.trim().toUpperCase(),
      regulated: val.regulated,
    });
    this.bizSubmitted.set(true);
    this.applyForm.reset({
      businessName: '',
      categoryScope: BUSINESS_CATEGORIES[0],
      licenseNo: '',
      regulated: false,
    });
  }
}
