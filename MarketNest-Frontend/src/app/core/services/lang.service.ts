import { Injectable, computed, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import type { CategoryId, Product } from '../models/domain';
import {
  ADDRESS_LABEL_BN_MAP,
  AREA_BN_MAP,
  BADGE_BN_MAP,
  BIZ_BN_MAP,
  BIZ_NAME_TO_BN,
  BRANCH_BN_MAP,
  CATEGORY_BN_MAP,
  CATEGORY_SCOPE_BN_MAP,
  COPY,
  fmtNum,
  fmtPrice,
  locDate,
  locVariant,
  PRODUCT_BN_MAP,
  ROLE_BN_MAP,
  STATUS_BN_MAP,
  type Lang,
} from '../i18n/i18n';

export type AppCopy = (typeof COPY)['en'] | (typeof COPY)['bn'];

@Injectable({ providedIn: 'root' })
export class LangService {
  private readonly langSignal = signal<Lang>(this.loadInitialLang());
  private readonly langSubject = new BehaviorSubject<Lang>(this.langSignal());

  readonly lang = this.langSignal.asReadonly();
  readonly lang$ = this.langSubject.asObservable();
  readonly t = computed<AppCopy>(() => COPY[this.langSignal()]);

  private loadInitialLang(): Lang {
    try {
      return localStorage.getItem(API_CONFIG.langStorageKey) === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  }

  setLang(next: Lang): void {
    this.langSignal.set(next);
    this.langSubject.next(next);
    try {
      localStorage.setItem(API_CONFIG.langStorageKey, next);
    } catch {
      // Ignore storage quota errors
    }
  }

  fmtNum(val: string | number): string {
    return fmtNum(val, this.langSignal());
  }

  fmtPrice(paisa: number, showDecimals = false): string {
    return fmtPrice(paisa, this.langSignal(), showDecimals);
  }

  locDate(iso: string): string {
    return locDate(iso, this.langSignal());
  }

  locCategory(cat: CategoryId): string {
    return this.langSignal() === 'bn'
      ? CATEGORY_BN_MAP[cat] || cat
      : cat.charAt(0).toUpperCase() + cat.slice(1);
  }

  locProduct(p: Product): {
    name: string;
    shortDesc: string;
    badgeText?: string;
    complianceNote?: string;
  } {
    if (this.langSignal() === 'en') {
      return {
        name: p.name,
        shortDesc: p.shortDesc,
        badgeText: p.badgeText,
        complianceNote: p.complianceNote,
      };
    }
    const mapped = PRODUCT_BN_MAP[p.id];
    return {
      name: mapped?.name || p.name,
      shortDesc: mapped?.shortDesc || p.shortDesc,
      badgeText:
        mapped?.badgeText || (p.badgeText ? BADGE_BN_MAP[p.badgeText] || p.badgeText : undefined),
      complianceNote: mapped?.complianceNote || p.complianceNote,
    };
  }

  locProductNameById(id: string, fallback: string): string {
    return this.langSignal() === 'bn' ? PRODUCT_BN_MAP[id]?.name || fallback : fallback;
  }

  locBadge(badge: string | undefined): string | undefined {
    if (!badge) return undefined;
    return this.langSignal() === 'bn' ? BADGE_BN_MAP[badge] || badge : badge;
  }

  locVariant(label: string): string {
    return locVariant(label, this.langSignal());
  }

  locBiz(
    bizId: string,
    fallback: { name: string; tagline?: string; categoryScope?: string; district?: string }
  ): {
    name: string;
    tagline: string;
    categoryScope: string;
    district: string;
  } {
    if (this.langSignal() === 'en') {
      return {
        name: fallback.name,
        tagline: fallback.tagline || '',
        categoryScope: fallback.categoryScope || '',
        district: fallback.district || '',
      };
    }
    const m = BIZ_BN_MAP[bizId];
    return {
      name: m?.name || BIZ_NAME_TO_BN[fallback.name] || fallback.name,
      tagline: m?.tagline || fallback.tagline || '',
      categoryScope:
        m?.categoryScope ||
        (fallback.categoryScope
          ? CATEGORY_SCOPE_BN_MAP[fallback.categoryScope] || fallback.categoryScope
          : ''),
      district:
        m?.district || (fallback.district ? AREA_BN_MAP[fallback.district] || fallback.district : ''),
    };
  }

  locBizName(name: string | undefined): string {
    if (!name) return '';
    return this.langSignal() === 'bn' ? BIZ_NAME_TO_BN[name] || name : name;
  }

  locBranch(name: string | undefined): string {
    if (!name) return '';
    return this.langSignal() === 'bn' ? BRANCH_BN_MAP[name] || name : name;
  }

  locArea(name: string | undefined): string {
    if (!name) return '';
    if (this.langSignal() === 'en') return name;
    if (AREA_BN_MAP[name]) return AREA_BN_MAP[name];
    if (name.includes(',')) {
      return name
        .split(',')
        .map((part) => {
          const trimmed = part.trim();
          return AREA_BN_MAP[trimmed] || trimmed;
        })
        .join(', ');
    }
    return name;
  }

  locDistrict(d: string | undefined): string {
    if (!d) return '';
    return this.langSignal() === 'bn' ? AREA_BN_MAP[d] || d : d;
  }

  locRole(role: string | undefined): string {
    if (!role) return '';
    return this.langSignal() === 'bn' ? ROLE_BN_MAP[role] || role : role;
  }

  locStatus(status: string | undefined): string {
    if (!status) return '';
    return this.langSignal() === 'bn' ? STATUS_BN_MAP[status] || status : status;
  }

  locCategoryScope(scope: string | undefined): string {
    if (!scope) return '';
    return this.langSignal() === 'bn' ? CATEGORY_SCOPE_BN_MAP[scope] || scope : scope;
  }

  locAddressLabel(label: string | undefined): string {
    if (!label) return '';
    return this.langSignal() === 'bn' ? ADDRESS_LABEL_BN_MAP[label] || label : label;
  }

  locNotif(title: string, message: string): { title: string; message: string } {
    if (this.langSignal() === 'en') return { title, message };
    let trTitle = title;
    let trMsg = message;

    if (title === 'Order Delivered') trTitle = 'অর্ডার ডেলিভারি সম্পন্ন';
    else if (title === 'High-Risk Application Waiting') trTitle = 'উচ্চ ঝুঁকিপূর্ণ আবেদন অপেক্ষমাণ';
    else if (title === 'Approval Inbox Reminder') trTitle = 'অনুমোদন ইনবক্স রিমাইন্ডার';
    else if (title === 'Welcome to MarketNest') trTitle = 'MarketNest-এ স্বাগতম';
    else if (title.startsWith('Order ') && title.endsWith(' Confirmed')) {
      const id = title.replace('Order ', '').replace(' Confirmed', '');
      trTitle = `অর্ডার ${fmtNum(id, 'bn')} নিশ্চিত হয়েছে`;
    } else if (title.startsWith('Application ') && title.endsWith(' Submitted')) {
      const id = title.replace('Application ', '').replace(' Submitted', '');
      trTitle = `আবেদন ${fmtNum(id, 'bn')} জমা হয়েছে`;
    } else if (title.startsWith('Application ') && title.endsWith(' Rejected')) {
      const id = title.replace('Application ', '').replace(' Rejected', '');
      trTitle = `আবেদন ${fmtNum(id, 'bn')} প্রত্যাখ্যাত`;
    } else if (title.startsWith('Application ') && title.endsWith(' Moved to Final Review')) {
      const id = title.replace('Application ', '').replace(' Moved to Final Review', '');
      trTitle = `আবেদন ${fmtNum(id, 'bn')} চূড়ান্ত রিভিউতে`;
    } else if (title.startsWith('Business Approved:')) {
      trTitle = title.replace('Business Approved:', 'ব্যবসা অনুমোদিত:');
    } else if (title.startsWith('New Vendor Application')) {
      trTitle = 'নতুন শপ আবেদন এসেছে';
    }

    if (message.includes('was delivered. 7-day return window is active.')) {
      trMsg = 'গ্রিনবাস্কেট অ্যাগ্রো থেকে ORD-2612-1042 ডেলিভারি হয়েছে। ৭ দিনের রিটার্ন সুবিধা চালু আছে।';
    } else if (message.includes('needs Admin review before Super Admin countersign.')) {
      trMsg =
        'MediCare Herbal Supplements (APP-2612-02) সুপার অ্যাডমিন অনুমোদনের আগে অ্যাডমিন রিভিউ প্রয়োজন।';
    } else if (message.includes('sensitive requests are awaiting decision')) {
      trMsg = 'গ্রিনবাস্কেট অ্যাগ্রো-তে ৩টি সংবেদনশীল অনুরোধ সিদ্ধান্তের অপেক্ষায় রয়েছে।';
    } else if (message.includes('Your customer account is verified.')) {
      trMsg =
        'আপনার গ্রাহক অ্যাকাউন্ট যাচাইকৃত হয়েছে। প্রোফাইল থেকে ঠিকানা সংরক্ষণ বা ব্যবসার আবেদন করতে পারবেন।';
    } else {
      trMsg = fmtNum(
        trMsg
          .replace(/received your order/g, 'আপনার অর্ডার গ্রহণ করেছে')
          .replace(/for /g, 'এলাকা: ')
          .replace(
            /is pending Admin review\. Track progress in Profile → Business Applications\./g,
            'অ্যাডমিন রিভিউর অপেক্ষায় রয়েছে। প্রোফাইল → ব্যবসার আবেদনসমূহ থেকে দেখুন।'
          )
          .replace(/awaits review\./g, 'রিভিউর অপেক্ষায় রয়েছে।')
          .replace(/submitted by/g, 'জমা দিয়েছেন')
          .replace(/is now ACTIVE on MarketNest\./g, 'এখন MarketNest-এ সক্রিয় রয়েছে।')
          .replace(
            /passed Admin review and awaits Super Admin countersign\./g,
            'অ্যাডমিন রিভিউ সম্পন্ন করেছে এবং সুপার অ্যাডমিন অনুমোদনের অপেক্ষায়।'
          )
          .replace(/was rejected:/g, 'প্রত্যাখ্যাত হয়েছে:'),
        'bn'
      );
    }
    return { title: trTitle, message: trMsg };
  }
}
