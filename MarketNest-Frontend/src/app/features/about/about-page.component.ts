import { Component, inject } from '@angular/core';
import { LangService } from '../../core/services/lang.service';
import { MarketStateService } from '../../core/services/market-state.service';
import { IconComponent, type IconName } from '../../shared/components/icon/icon.component';

const PILLAR_ICONS: IconName[] = ['layers', 'shopping-bag', 'shield-check'];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [IconComponent],
  template: `
    @let t = langSvc.t();
    @let ap = t.aboutPage;

    <main class="bg-palladian text-abyssal min-h-[70vh]">
      <!-- About Hero Banner -->
      <section class="relative bg-abyssal text-palladian overflow-hidden">
        <div
          class="absolute -top-40 -left-36 w-[500px] h-[500px] rounded-full pointer-events-none opacity-25"
          style="background: radial-gradient(circle, rgba(255,177,98,0.42) 0%, rgba(27,38,50,0) 70%)"
        ></div>
        <div
          class="absolute bottom-0 right-0 w-[460px] h-[460px] rounded-full pointer-events-none opacity-25"
          style="background: radial-gradient(circle, rgba(163,81,57,0.38) 0%, rgba(27,38,50,0) 70%)"
        ></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <button
            type="button"
            (click)="stateSvc.navigate('home')"
            class="inline-flex items-center gap-2 text-xs font-semibold text-oatmeal hover:text-burning-flame transition-colors mb-6"
          >
            <app-icon name="arrow-left" iconClass="w-3.5 h-3.5" />
            <span>{{ ap.backToMarketplace }}</span>
          </button>

          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-burning-flame mb-3">
            {{ ap.kicker }}
          </p>
          <h1
            class="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] leading-[1.08] text-palladian max-w-3xl"
            style="text-wrap: balance"
          >
            {{ ap.title }}
          </h1>
          <p class="mt-5 text-base sm:text-lg text-palladian/80 leading-relaxed max-w-2xl">
            {{ ap.subtitle }}
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              (click)="stateSvc.navigate('vendors')"
              class="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-sm transition-colors whitespace-nowrap"
            >
              <span>{{ ap.exploreShops }}</span>
              <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              (click)="stateSvc.navigate('categories')"
              class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-oatmeal/40 hover:border-burning-flame hover:text-burning-flame text-palladian font-medium text-sm transition-colors whitespace-nowrap"
            >
              <span>{{ ap.browseCategories }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Platform Overview & Pillars -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div class="lg:col-span-5">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-truffle-trouble mb-2.5">
              {{ ap.overviewKicker }}
            </p>
            <h2 class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-blue-fantastic" style="text-wrap: balance">
              {{ ap.overviewTitle }}
            </h2>
          </div>
          <div class="lg:col-span-7">
            <p class="text-base sm:text-lg text-slate-muted leading-relaxed">{{ ap.overviewBody }}</p>
          </div>
        </div>

        <div class="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          @for (pillar of ap.pillars; track pillar.title; let idx = $index) {
            <article class="bg-white border border-oatmeal rounded-2xl p-6 sm:p-7 flex flex-col gap-4">
              <span class="w-10 h-10 rounded-xl bg-warm-surface border border-oatmeal flex items-center justify-center text-truffle-trouble shrink-0">
                <app-icon [name]="pillarIcons[idx % pillarIcons.length]" iconClass="w-5 h-5" />
              </span>
              <div>
                <h3 class="font-display font-bold text-lg text-blue-fantastic">{{ pillar.title }}</h3>
                <p class="mt-2 text-sm text-slate-muted leading-relaxed">{{ pillar.desc }}</p>
              </div>
            </article>
          }
        </div>
      </section>

      <!-- How It Works -->
      <section class="bg-blue-fantastic text-palladian">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div class="max-w-2xl mb-12">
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
              <div [class]="getStepClass(idx, t.howItWorks.steps.length)">
                <span class="font-mono text-xs font-semibold text-burning-flame tracking-widest">{{ step.num }}</span>
                <h3 class="mt-4 font-display font-bold text-lg text-palladian leading-snug">{{ step.title }}</h3>
                <p class="mt-3 text-sm text-palladian/75 leading-relaxed">{{ step.desc }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Trust Stats & Closing CTA -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-14 border-b border-oatmeal">
          @for (stat of t.trust.stats; track stat.label) {
            <div>
              <p class="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-blue-fantastic tabular-nums">
                {{ stat.value }}
              </p>
              <p class="mt-1.5 text-xs sm:text-sm text-slate-muted">{{ stat.label }}</p>
            </div>
          }
        </div>

        <div class="pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 class="font-display font-bold text-2xl text-blue-fantastic">{{ ap.closingTitle }}</h2>
            <p class="mt-1 text-sm text-slate-muted">{{ ap.closingDesc }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              (click)="stateSvc.navigate('home')"
              class="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burning-flame hover:bg-burning-flame-hover text-abyssal font-display font-bold text-sm transition-colors whitespace-nowrap"
            >
              <span>{{ ap.returnMarketplace }}</span>
              <app-icon name="arrow-right" iconClass="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              (click)="stateSvc.navigate('vendors')"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-oatmeal hover:border-blue-fantastic text-blue-fantastic font-semibold text-sm bg-white transition-colors whitespace-nowrap"
            >
              <span>{{ ap.exploreShops }}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class AboutPageComponent {
  readonly langSvc = inject(LangService);
  readonly stateSvc = inject(MarketStateService);
  readonly pillarIcons = PILLAR_ICONS;

  getStepClass(idx: number, total: number): string {
    return `py-8 md:pr-8 ${idx < total - 1 ? 'border-b md:border-b-0 lg:border-r border-oatmeal/25' : ''} ${idx > 0 ? 'lg:pl-8' : ''} ${idx === 1 ? 'md:pl-8 md:border-b border-oatmeal/25 lg:border-b-0' : ''} ${idx === 0 ? 'md:border-b border-oatmeal/25 lg:border-b-0' : ''} ${idx === 3 ? 'md:pl-8' : ''}`;
  }
}
