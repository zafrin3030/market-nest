import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import type {
  ActiveContext,
  AppNotification,
  AppView,
  ApprovalItem,
  AuditEntry,
  AuthUser,
  Business,
  BusinessApplication,
  CartItem,
  CategoryId,
  CodRecord,
  Coupon,
  CustomerOrder,
  DeliveryArea,
  Membership,
  OfflineQueuedSale,
  OrderLine,
  PosSession,
  Product,
  SavedAddress,
  SettlementLine,
  StockMovement,
} from '../models/domain';
import {
  createInitialAuditLog,
  DELIVERY_AREAS,
  INITIAL_ADDRESSES,
  INITIAL_APPLICATIONS,
  INITIAL_APPROVALS,
  INITIAL_BUSINESSES,
  INITIAL_COD_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTLEMENTS,
  INITIAL_STOCK_MOVEMENTS,
} from '../data/seed';
import {
  CHECKOUT_RESERVATION_TTL_MIN,
  computeAuditHash,
  formatBdt,
  MANAGER_STOCK_ADJ_MAX_PAISA,
  pctOfPaisa,
  splitInternalDelivery,
} from '../utils/finance';
import { LangService } from './lang.service';
import { ApiClientService } from './api-client.service';

export type AuthModalMode = 'login' | 'register' | 'forgot' | 'context' | 'apply' | 'profile';

export interface PersistedState {
  businesses: Business[];
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: CustomerOrder[];
  applications: BusinessApplication[];
  approvals: ApprovalItem[];
  stockMovements: StockMovement[];
  codRecords: CodRecord[];
  settlements: SettlementLine[];
  auditLog: AuditEntry[];
  posSession: PosSession | null;
  offlineQueue: OfflineQueuedSale[];
  user: AuthUser | null;
  activeContext: ActiveContext | null;
  savedAddresses: SavedAddress[];
  notifications: AppNotification[];
  registeredUsers: AuthUser[];
  userPasswords: Record<string, string>;
  selectedAreaId: string;
}

@Injectable({ providedIn: 'root' })
export class MarketStateService {
  private readonly router = inject(Router);
  private readonly langSvc = inject(LangService);
  /** Ready for future Spring Boot HTTP calls when API_CONFIG.useDemoData is switched to false */
  readonly apiClient = inject(ApiClientService);

  private readonly stateSubject = new BehaviorSubject<PersistedState>(this.loadState());
  readonly state$ = this.stateSubject.asObservable();
  private readonly stateSignal = signal<PersistedState>(this.stateSubject.value);
  readonly state = this.stateSignal.asReadonly();

  // UI / modal state signals
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<CategoryId>('all');
  readonly selectedBusinessId = signal<string | 'all'>('all');
  readonly detailProduct = signal<Product | null>(null);
  readonly cartOpen = signal<boolean>(false);
  readonly authOpen = signal<boolean>(false);
  readonly authMode = signal<AuthModalMode>('login');
  readonly profileModalOpen = signal<boolean>(false);
  readonly resumeCartAfterAuth = signal<boolean>(false);
  readonly toast = signal<string | null>(null);
  private toastTimer?: number;

  // Derived computed signals
  readonly hasStaffRole = computed<boolean>(() => {
    const u = this.stateSignal().user;
    return Boolean(u && u.memberships.some((m) => m.role !== 'CUSTOMER'));
  });

  readonly selectedArea = computed<DeliveryArea | undefined>(() =>
    DELIVERY_AREAS.find((a) => a.id === this.stateSignal().selectedAreaId)
  );

  readonly areaBusinesses = computed<Business[]>(() => {
    const st = this.stateSignal();
    return st.selectedAreaId === 'all'
      ? st.businesses
      : st.businesses.filter((b) => b.serviceAreaIds.includes(st.selectedAreaId));
  });

  readonly storefrontProducts = computed<Product[]>(() => {
    const ids = new Set(this.areaBusinesses().map((b) => b.id));
    return this.stateSignal().products.filter((p) => ids.has(p.businessId));
  });

  readonly cartCount = computed<number>(() =>
    this.stateSignal().cart.reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly myOrders = computed<CustomerOrder[]>(() => {
    const st = this.stateSignal();
    if (!st.user) return [];
    return st.orders.filter(
      (o) =>
        o.customerUserId === st.user?.id ||
        (st.user?.id === 'usr_customer' && o.channel === 'MARKETPLACE')
    );
  });

  readonly detailBusiness = computed<Business | undefined>(() => {
    const p = this.detailProduct();
    if (!p) return undefined;
    return this.stateSignal().businesses.find((b) => b.id === p.businessId);
  });

  readonly areas = DELIVERY_AREAS;

  private loadState(): PersistedState {
    try {
      const raw = localStorage.getItem(API_CONFIG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.products && parsed.businesses && parsed.auditLog) {
          const seedById = new Map(INITIAL_PRODUCTS.map((sp) => [sp.id, sp]));
          const syncedProducts = parsed.products.map((p) => {
            const seed = seedById.get(p.id);
            if (!seed) return p;
            return {
              ...p,
              name: seed.name,
              shortDesc: seed.shortDesc,
              badgeText: seed.badgeText,
              artwork: seed.artwork,
              useGeneratedImage: seed.useGeneratedImage,
            };
          });
          const bizSeedById = new Map(INITIAL_BUSINESSES.map((sb) => [sb.id, sb]));
          const syncedBusinesses = parsed.businesses.map((b) => {
            const seedBiz = bizSeedById.get(b.id);
            if (!seedBiz) return b;
            return { ...b, locations: seedBiz.locations };
          });
          const bizMap = new Map(syncedBusinesses.map((b) => [b.id, b]));
          const syncedCart = (parsed.cart ?? []).map((ci) => ({
            ...ci,
            locationId: ci.locationId || bizMap.get(ci.businessId)?.locations[0]?.id || 'default',
          }));
          return {
            businesses: syncedBusinesses,
            products: syncedProducts,
            cart: syncedCart,
            wishlist: parsed.wishlist ?? [],
            orders: parsed.orders ?? INITIAL_ORDERS,
            applications: parsed.applications ?? INITIAL_APPLICATIONS,
            approvals: parsed.approvals ?? INITIAL_APPROVALS,
            stockMovements: parsed.stockMovements ?? INITIAL_STOCK_MOVEMENTS,
            codRecords: parsed.codRecords ?? INITIAL_COD_RECORDS,
            settlements: parsed.settlements ?? INITIAL_SETTLEMENTS,
            auditLog: parsed.auditLog,
            posSession: parsed.posSession ?? null,
            offlineQueue: parsed.offlineQueue ?? [],
            user: parsed.user ?? null,
            activeContext: parsed.activeContext ?? null,
            savedAddresses: parsed.savedAddresses ?? INITIAL_ADDRESSES,
            notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
            registeredUsers: parsed.registeredUsers ?? [],
            userPasswords: parsed.userPasswords ?? {},
            selectedAreaId: parsed.selectedAreaId ?? 'area_dhanmondi',
          };
        }
      }
    } catch {
      // Fallback to clean seed baseline
    }
    return {
      businesses: INITIAL_BUSINESSES,
      products: INITIAL_PRODUCTS,
      cart: [],
      wishlist: [],
      orders: INITIAL_ORDERS,
      applications: INITIAL_APPLICATIONS,
      approvals: INITIAL_APPROVALS,
      stockMovements: INITIAL_STOCK_MOVEMENTS,
      codRecords: INITIAL_COD_RECORDS,
      settlements: INITIAL_SETTLEMENTS,
      auditLog: createInitialAuditLog(),
      posSession: null,
      offlineQueue: [],
      user: null,
      activeContext: null,
      savedAddresses: INITIAL_ADDRESSES,
      notifications: INITIAL_NOTIFICATIONS,
      registeredUsers: [],
      userPasswords: {},
      selectedAreaId: 'area_dhanmondi',
    };
  }

  private updateState(updater: (prev: PersistedState) => PersistedState): void {
    const next = updater(this.stateSignal());
    this.stateSignal.set(next);
    this.stateSubject.next(next);
    try {
      localStorage.setItem(API_CONFIG.storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  showToast(msg: string): void {
    this.toast.set(msg);
    if (this.toastTimer) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => this.toast.set(null), 3200);
  }

  private appendAudit(
    prevLog: AuditEntry[],
    action: string,
    entity: string,
    detail: string,
    actorOverride?: string,
    roleOverride?: string
  ): AuditEntry[] {
    const st = this.stateSignal();
    const prevHash = prevLog[prevLog.length - 1]?.recordHash || 'genesis_00000000';
    const actor = actorOverride || st.user?.fullName || 'Guest User';
    const role = roleOverride || st.activeContext?.role || 'GUEST';
    const recordHash = computeAuditHash(prevHash, `${actor}|${role}|${detail}`);
    return [
      ...prevLog,
      {
        id: `AUD-${String(prevLog.length + 1).padStart(3, '0')}`,
        sequence: prevLog.length + 1,
        timestamp: new Date().toISOString(),
        actor,
        role,
        businessId: st.activeContext?.businessId,
        action,
        entity,
        detail,
        prevHash,
        recordHash,
      },
    ];
  }

  navigate(target: AppView): void {
    const st = this.stateSignal();
    const tt = this.langSvc.t().toasts;
    if (target === 'orders' && !st.user) {
      this.authMode.set('login');
      this.authOpen.set(true);
      this.showToast(tt.signInToViewOrders);
      return;
    }
    if (target === 'profile') {
      if (!st.user) {
        this.authMode.set('login');
        this.authOpen.set(true);
      } else {
        this.profileModalOpen.set(true);
      }
      return;
    }
    if (target === 'workspace' && !this.hasStaffRole()) {
      this.showToast(tt.workspaceRestricted);
      return;
    }

    const pathMap: Record<Exclude<AppView, 'profile'>, string> = {
      home: '/',
      categories: '/categories',
      about: '/about',
      shop: '/shop',
      vendors: '/vendors',
      wishlist: '/wishlist',
      orders: '/orders',
      workspace: '/workspace',
    };
    void this.router.navigateByUrl(pathMap[target]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  selectCategoryAndOpenShop(cat: CategoryId): void {
    this.selectedCategory.set(cat);
    void this.router.navigateByUrl('/shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openAuthModal(mode: AuthModalMode = 'login'): void {
    const tt = this.langSvc.t().toasts;
    if (mode === 'apply' && !this.stateSignal().user) {
      this.authMode.set('login');
      this.showToast(tt.applyLoginFirst);
    } else {
      this.authMode.set(mode);
    }
    this.authOpen.set(true);
  }

  closeAuthModal(): void {
    this.resumeCartAfterAuth.set(false);
    this.authOpen.set(false);
  }

  requireAuthFromCart(mode: 'login' | 'register'): void {
    this.resumeCartAfterAuth.set(true);
    this.cartOpen.set(false);
    this.authMode.set(mode);
    this.authOpen.set(true);
    this.showToast(this.langSvc.t().toasts.cartSavedLogin);
  }

  resolveBranchId(businessId: string, explicitLocationId?: string): string {
    const biz = this.stateSignal().businesses.find((b) => b.id === businessId);
    const activeLocs = biz?.locations.filter((l) => l.active) || [];
    if (explicitLocationId && activeLocs.some((l) => l.id === explicitLocationId)) {
      return explicitLocationId;
    }
    const selArea = this.selectedArea();
    if (selArea) {
      const areaMatch = activeLocs.find(
        (l) => l.area.toLowerCase() === selArea.name.toLowerCase()
      );
      if (areaMatch) return areaMatch.id;
    }
    return activeLocs[0]?.id || biz?.locations[0]?.id || 'default';
  }

  addToCart(product: Product, variantId: string, qty = 1, locationId?: string): void {
    const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
    const netUnit = variant.marketplacePricePaisa - variant.promoDiscountPaisa;
    const targetLocId = this.resolveBranchId(product.businessId, locationId);
    const biz = this.stateSignal().businesses.find((b) => b.id === product.businessId);
    const branchName = biz?.locations.find((l) => l.id === targetLocId)?.name;

    this.updateState((prev) => {
      const idx = prev.cart.findIndex(
        (ci) =>
          ci.productId === product.id &&
          ci.variantId === variant.id &&
          (ci.locationId || this.resolveBranchId(ci.businessId)) === targetLocId
      );
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        nextCart[idx] = { ...nextCart[idx], quantity: nextCart[idx].quantity + qty };
      } else {
        nextCart.push({
          productId: product.id,
          variantId: variant.id,
          businessId: product.businessId,
          locationId: targetLocId,
          quantity: qty,
          addedAtPaisa: netUnit,
        });
      }
      return { ...prev, cart: nextCart };
    });

    const tt = this.langSvc.t().toasts;
    const msg =
      this.langSvc.lang() === 'bn'
        ? `${this.langSvc.fmtNum(qty)} × ${this.langSvc.locProductNameById(product.id, product.name)}${branchName ? ` (${this.langSvc.locBranch(branchName)})` : ''} ${tt.addedToCart}`
        : `Added ${qty} × ${product.name}${branchName ? ` (${branchName})` : ''} to cart`;
    this.showToast(msg);
  }

  updateCartQty(productId: string, variantId: string, locationId: string, delta: number): void {
    this.updateState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((ci) =>
          ci.productId === productId &&
          ci.variantId === variantId &&
          (ci.locationId || this.resolveBranchId(ci.businessId)) === locationId
            ? { ...ci, quantity: ci.quantity + delta }
            : ci
        )
        .filter((ci) => ci.quantity > 0),
    }));
  }

  removeCartItem(productId: string, variantId: string, locationId: string): void {
    this.updateState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (ci) =>
          !(
            ci.productId === productId &&
            ci.variantId === variantId &&
            (ci.locationId || this.resolveBranchId(ci.businessId)) === locationId
          )
      ),
    }));
  }

  changeItemBranch(
    productId: string,
    variantId: string,
    fromLocationId: string,
    toLocationId: string
  ): void {
    if (fromLocationId === toLocationId) return;
    let targetBranchName = '';
    this.updateState((prev) => {
      const moving = prev.cart.find(
        (ci) =>
          ci.productId === productId &&
          ci.variantId === variantId &&
          (ci.locationId || this.resolveBranchId(ci.businessId)) === fromLocationId
      );
      if (!moving) return prev;
      const biz = prev.businesses.find((b) => b.id === moving.businessId);
      targetBranchName = biz?.locations.find((l) => l.id === toLocationId)?.name || 'selected branch';

      const existingTarget = prev.cart.find(
        (ci) =>
          ci.productId === productId &&
          ci.variantId === variantId &&
          (ci.locationId || this.resolveBranchId(ci.businessId)) === toLocationId
      );

      let nextCart: CartItem[];
      if (existingTarget) {
        nextCart = prev.cart
          .filter((ci) => ci !== moving)
          .map((ci) =>
            ci === existingTarget ? { ...ci, quantity: ci.quantity + moving.quantity } : ci
          );
      } else {
        nextCart = prev.cart.map((ci) =>
          ci === moving ? { ...ci, locationId: toLocationId } : ci
        );
      }
      return { ...prev, cart: nextCart };
    });
    if (targetBranchName) {
      this.showToast(`${this.langSvc.t().toasts.movedTo} ${this.langSvc.locBranch(targetBranchName)}`);
    }
  }

  toggleWish(id: string): void {
    this.updateState((prev) => {
      const exists = prev.wishlist.includes(id);
      return {
        ...prev,
        wishlist: exists ? prev.wishlist.filter((x) => x !== id) : [...prev.wishlist, id],
      };
    });
  }

  setArea(areaId: string): void {
    this.updateState((prev) => ({ ...prev, selectedAreaId: areaId }));
    this.selectedBusinessId.set('all');
  }

  saveAddress(addr: Omit<SavedAddress, 'id' | 'userId'> & { id?: string }): SavedAddress | null {
    const user = this.stateSignal().user;
    if (!user) return null;
    const uid = user.id;
    const targetRecord: SavedAddress = {
      ...addr,
      id: addr.id || `addr_${Date.now()}`,
      userId: uid,
    };

    this.updateState((prev) => {
      const base = addr.isDefault
        ? prev.savedAddresses.map((a) => (a.userId === uid ? { ...a, isDefault: false } : a))
        : prev.savedAddresses;

      if (addr.id) {
        return {
          ...prev,
          savedAddresses: base.map((a) => (a.id === addr.id ? targetRecord : a)),
        };
      }
      return { ...prev, savedAddresses: [targetRecord, ...base] };
    });

    const tt = this.langSvc.t().toasts;
    this.showToast(addr.id ? tt.addressUpdated : tt.addressSaved);
    return targetRecord;
  }

  deleteAddress(id: string): void {
    this.updateState((prev) => ({
      ...prev,
      savedAddresses: prev.savedAddresses.filter((a) => a.id !== id),
    }));
    this.showToast(this.langSvc.t().toasts.addressRemoved);
  }

  setDefaultAddress(id: string): void {
    const user = this.stateSignal().user;
    if (!user) return;
    const uid = user.id;
    this.updateState((prev) => ({
      ...prev,
      savedAddresses: prev.savedAddresses.map((a) =>
        a.userId === uid ? { ...a, isDefault: a.id === id } : a
      ),
    }));
    this.showToast(this.langSvc.t().toasts.defaultAddressUpdated);
  }

  updateProfile(data: { fullName: string; mobile: string; email: string }): void {
    this.updateState((prev) => {
      if (!prev.user) return prev;
      const updatedUser: AuthUser = { ...prev.user, ...data };
      const updatedRegistered = prev.registeredUsers.map((u) =>
        u.id === updatedUser.id ? updatedUser : u
      );
      return {
        ...prev,
        user: updatedUser,
        registeredUsers: updatedRegistered,
        auditLog: this.appendAudit(
          prev.auditLog,
          'PROFILE_UPDATED',
          updatedUser.id,
          `Updated profile contact details for ${updatedUser.fullName}.`,
          updatedUser.fullName,
          prev.activeContext?.role || 'CUSTOMER'
        ),
      };
    });
  }

  markNotificationRead(id: string): void {
    this.updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }

  markAllNotificationsRead(): void {
    const user = this.stateSignal().user;
    if (!user) return;
    const uid = user.id;
    this.updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === uid ? { ...n, read: true } : n
      ),
    }));
  }

  placeMultipleOrders(
    targets: { businessId: string; locationId: string; coupon?: Coupon }[],
    shared: {
      area: DeliveryArea;
      address: string;
      fulfilmentType: 'DELIVERY' | 'PICKUP';
      paymentMethod: 'COD' | 'ONLINE';
    }
  ): CustomerOrder[] {
    const st = this.stateSignal();
    const tt = this.langSvc.t().toasts;
    if (!st.user) {
      this.requireAuthFromCart('login');
      return [];
    }
    if (targets.length === 0) return [];

    const prodMap = new Map(st.products.map((p) => [p.id, p]));
    const nowMs = Date.now();
    const createdOrders: CustomerOrder[] = [];
    const createdCods: CodRecord[] = [];
    const createdSettlements: SettlementLine[] = [];
    const createdNotifs: AppNotification[] = [];
    const consumedKeySet = new Set<string>();
    const reservedByVariant = new Map<string, number>();

    targets.forEach((target, idx) => {
      const biz = st.businesses.find((b) => b.id === target.businessId);
      const branch =
        biz?.locations.find((l) => l.id === target.locationId) || biz?.locations[0];
      const resolvedLoc = branch?.id || target.locationId;
      const shopItems = st.cart.filter(
        (ci) =>
          ci.businessId === target.businessId &&
          (ci.locationId || this.resolveBranchId(ci.businessId)) === target.locationId
      );
      if (!biz || shopItems.length === 0) return;

      if (shared.fulfilmentType === 'DELIVERY' && !biz.serviceAreaIds.includes(shared.area.id)) {
        this.showToast(
          `${this.langSvc.locBizName(biz.name)} ${tt.doesNotDeliver} ${this.langSvc.locArea(shared.area.name)}`
        );
        return;
      }

      let listSub = 0;
      let itemPromo = 0;
      let taxPaisa = 0;
      const lines: OrderLine[] = [];

      for (const ci of shopItems) {
        const p = prodMap.get(ci.productId);
        const v = p?.variants.find((vr) => vr.id === ci.variantId);
        if (!p || !v) continue;
        const lineNet = (v.marketplacePricePaisa - v.promoDiscountPaisa) * ci.quantity;
        const lineTax = pctOfPaisa(lineNet, p.taxPct);
        listSub += v.marketplacePricePaisa * ci.quantity;
        itemPromo += v.promoDiscountPaisa * ci.quantity;
        taxPaisa += lineTax;
        lines.push({
          productId: p.id,
          variantId: v.id,
          productName: p.name,
          variantLabel: v.label,
          sku: v.sku,
          quantity: ci.quantity,
          unitPricePaisa: v.marketplacePricePaisa,
          promoDiscountPaisa: v.promoDiscountPaisa * ci.quantity,
          taxPaisa: lineTax,
          lineTotalPaisa: lineNet + lineTax,
          returnWindowDays: p.returnWindowDays,
        });
        if (p.type !== 'DIGITAL') {
          const vKey = `${p.id}::${v.id}`;
          reservedByVariant.set(vKey, (reservedByVariant.get(vKey) || 0) + ci.quantity);
        }
      }

      const afterPromo = Math.max(0, listSub - itemPromo);
      const couponDiscount = target.coupon ? target.coupon.discountPaisa : 0;
      const couponPlatform = target.coupon
        ? pctOfPaisa(couponDiscount, target.coupon.platformSharePct)
        : 0;
      const couponBusiness = couponDiscount - couponPlatform;
      const isFreeDelivery =
        shared.fulfilmentType === 'PICKUP' || afterPromo >= shared.area.freeOverPaisa;
      const deliveryFee = isFreeDelivery ? 0 : shared.area.feePaisa;
      const deliveryWaived =
        shared.fulfilmentType === 'DELIVERY' && afterPromo >= shared.area.freeOverPaisa
          ? shared.area.feePaisa
          : 0;
      const commissionPaisa = pctOfPaisa(afterPromo, biz.commissionPct);
      const totalPaisa = Math.max(0, afterPromo - couponDiscount + taxPaisa + deliveryFee);
      const orderId = `ORD-2612-${Math.floor(2000 + Math.random() * 7000) + idx}`;

      const newOrder: CustomerOrder = {
        id: orderId,
        idempotencyKey: `idem-${orderId}-${idx}`,
        customerUserId: st.user?.id || 'guest',
        customerName: st.user?.fullName || 'Guest Customer',
        businessId: biz.id,
        businessName: biz.name,
        locationId: resolvedLoc,
        locationName: branch?.name,
        channel: 'MARKETPLACE',
        status: 'CONFIRMED',
        fulfilmentType: shared.fulfilmentType,
        deliveryArea: `${shared.area.name}, ${shared.area.district}`,
        deliveryAddress: shared.address,
        pickupCode:
          shared.fulfilmentType === 'PICKUP'
            ? String(Math.floor(100000 + Math.random() * 899999))
            : undefined,
        paymentMethod: shared.paymentMethod,
        paymentStatus: shared.paymentMethod === 'ONLINE' ? 'PAID' : 'PENDING_COD',
        listSubtotalPaisa: listSub,
        itemPromoPaisa: itemPromo,
        couponCode: target.coupon?.code,
        couponDiscountPaisa: couponDiscount,
        couponPlatformFundedPaisa: couponPlatform,
        couponBusinessFundedPaisa: couponBusiness,
        taxPaisa,
        deliveryFeePaisa: deliveryFee,
        deliveryWaivedPaisa: deliveryWaived,
        commissionPaisa,
        totalPaisa,
        lines,
        placedAt: new Date().toISOString(),
        reservationExpiresAt: new Date(
          nowMs + CHECKOUT_RESERVATION_TTL_MIN * 60 * 1000
        ).toISOString(),
      };

      createdOrders.push(newOrder);
      consumedKeySet.add(`${target.businessId}::${target.locationId}`);

      const dmSplit = splitInternalDelivery(deliveryFee || deliveryWaived);
      if (shared.paymentMethod === 'COD' && shared.fulfilmentType === 'DELIVERY') {
        createdCods.push({
          id: `COD-${nowMs.toString().slice(-4)}${idx}`,
          orderId: newOrder.id,
          businessId: biz.id,
          riderName: 'Shakib Mia',
          deliveryType: 'INTERNAL_DM',
          collectiblePaisa: totalPaisa,
          collectedPaisa: totalPaisa,
          fieldDeductionPaisa: 0,
          deliveryFeePaisa: deliveryFee,
          dmSharePaisa: dmSplit.dmSharePaisa,
          ownerSharePaisa: deliveryFee > 0 ? dmSplit.ownerSharePaisa : 0,
          status: 'COLLECTED',
          shortagePaisa: 0,
          updatedAt: new Date().toISOString(),
        });
      }

      createdSettlements.push({
        id: `SET-${orderId.slice(-4)}-${idx}`,
        businessId: biz.id,
        periodLabel: 'Week 51 (Asia/Dhaka)',
        orderId,
        channel: 'MARKETPLACE',
        grossSalesPaisa: afterPromo,
        commissionPaisa,
        couponAdjustmentPaisa: -couponBusiness,
        deliveryNetPaisa: deliveryFee > 0 ? dmSplit.ownerSharePaisa : 0,
        netPayablePaisa:
          afterPromo -
          commissionPaisa -
          couponBusiness +
          (deliveryFee > 0 ? dmSplit.ownerSharePaisa : 0),
        disputeStatus: 'NONE',
        paidStatus: 'SCHEDULED',
      });

      if (st.user) {
        createdNotifs.push({
          id: `ntf_${nowMs}_${idx}`,
          userId: st.user.id,
          title: `Order ${orderId} Confirmed`,
          message: `${biz.name}${branch ? ` (${branch.name})` : ''} received your order (${formatBdt(totalPaisa, true)}) for ${newOrder.deliveryArea}.`,
          createdAt: new Date().toISOString(),
          read: false,
          targetView: 'orders',
        });
      }
    });

    if (createdOrders.length === 0) return [];

    this.updateState((prev) => {
      const nextProducts = prev.products.map((p) => ({
        ...p,
        variants: p.variants.map((v) => {
          const addRes = reservedByVariant.get(`${p.id}::${v.id}`) || 0;
          if (!addRes) return v;
          return { ...v, reservedQty: v.reservedQty + addRes };
        }),
      }));

      let nextAudit = prev.auditLog;
      for (const ord of createdOrders) {
        nextAudit = this.appendAudit(
          nextAudit,
          'ORDER_PLACED',
          ord.id,
          `Marketplace order ${ord.id} for ${ord.businessName}${ord.locationName ? ` · ${ord.locationName}` : ''} (${formatBdt(ord.totalPaisa, true)}, ${shared.paymentMethod})`
        );
      }

      return {
        ...prev,
        products: nextProducts,
        cart: prev.cart.filter((ci) => {
          const loc = ci.locationId || this.resolveBranchId(ci.businessId);
          return !consumedKeySet.has(`${ci.businessId}::${loc}`);
        }),
        orders: [...createdOrders, ...prev.orders],
        codRecords: [...createdCods, ...prev.codRecords],
        settlements: [...createdSettlements, ...prev.settlements],
        notifications: [...createdNotifs, ...prev.notifications],
        auditLog: nextAudit,
      };
    });

    if (createdOrders.length === 1) {
      const ord = createdOrders[0];
      this.showToast(
        `${this.langSvc.lang() === 'bn' ? 'অর্ডার' : 'Order'} ${this.langSvc.fmtNum(ord.id)} ${tt.orderConfirmed} ${this.langSvc.locBizName(ord.businessName)}${ord.locationName ? ` (${this.langSvc.locBranch(ord.locationName)})` : ''}`
      );
    } else {
      this.showToast(`${this.langSvc.fmtNum(createdOrders.length)} ${tt.ordersConfirmedCount}`);
    }
    return createdOrders;
  }

  placeShopOrder(payload: {
    businessId: string;
    locationId: string;
    area: DeliveryArea;
    address: string;
    fulfilmentType: 'DELIVERY' | 'PICKUP';
    paymentMethod: 'COD' | 'ONLINE';
    coupon?: Coupon;
  }): CustomerOrder | null {
    const res = this.placeMultipleOrders(
      [{ businessId: payload.businessId, locationId: payload.locationId, coupon: payload.coupon }],
      {
        area: payload.area,
        address: payload.address,
        fulfilmentType: payload.fulfilmentType,
        paymentMethod: payload.paymentMethod,
      }
    );
    return res[0] || null;
  }

  requestReturn(orderId: string): void {
    this.updateState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, returnRequested: true, returnStatus: 'Inspection Pending' } : o
      ),
      auditLog: this.appendAudit(
        prev.auditLog,
        'RETURN_REQUESTED',
        orderId,
        `Customer initiated return within 7-day window (FR-082 / GAP-12A).`
      ),
    }));
    this.showToast(`${this.langSvc.t().toasts.returnRequested} ${this.langSvc.fmtNum(orderId)}`);
  }

  signIn(user: AuthUser): void {
    const tt = this.langSvc.t().toasts;
    if (user.memberships.length === 1) {
      const m = user.memberships[0];
      const ctx: ActiveContext = {
        scopeType: m.scopeType,
        role: m.role,
        businessId: m.businessId,
        businessName: m.businessName,
        locationId: m.locationId,
        locationName: m.locationName,
        selectedAt: new Date().toISOString(),
      };
      this.updateState((prev) => ({
        ...prev,
        user,
        activeContext: ctx,
        auditLog: this.appendAudit(
          prev.auditLog,
          'USER_LOGIN',
          user.id,
          `${user.fullName} signed in directly with single context (${m.role}).`,
          user.fullName,
          m.role
        ),
      }));
      this.authOpen.set(false);
      if (this.resumeCartAfterAuth()) {
        this.resumeCartAfterAuth.set(false);
        this.cartOpen.set(true);
      }
      this.showToast(`${tt.signedInAs} ${user.fullName} (${this.langSvc.locRole(m.role)})`);
    } else {
      this.updateState((prev) => ({ ...prev, user, activeContext: null }));
      this.authMode.set('context');
      this.showToast(`${tt.selectContextFor} ${user.fullName}`);
    }
  }

  registerCustomer(newUser: AuthUser, password: string): void {
    const tt = this.langSvc.t().toasts;
    const ctx: ActiveContext = {
      scopeType: 'PLATFORM',
      role: 'CUSTOMER',
      selectedAt: new Date().toISOString(),
    };
    const welcomeNotif: AppNotification = {
      id: `ntf_welcome_${Date.now()}`,
      userId: newUser.id,
      title: 'Welcome to MarketNest',
      message:
        'Your customer account is verified. Save delivery addresses or apply for a business anytime from your Profile.',
      createdAt: new Date().toISOString(),
      read: false,
      targetView: 'profile',
    };
    this.updateState((prev) => ({
      ...prev,
      user: newUser,
      activeContext: ctx,
      registeredUsers: [...prev.registeredUsers, newUser],
      userPasswords: { ...prev.userPasswords, [newUser.email.toLowerCase()]: password },
      notifications: [welcomeNotif, ...prev.notifications],
      auditLog: this.appendAudit(
        prev.auditLog,
        'CUSTOMER_REGISTERED',
        newUser.id,
        `Verified customer account created for ${newUser.fullName} (OTP verified).`,
        newUser.fullName,
        'CUSTOMER'
      ),
    }));
    this.authOpen.set(false);
    if (this.resumeCartAfterAuth()) {
      this.resumeCartAfterAuth.set(false);
      this.cartOpen.set(true);
    }
    this.showToast(
      this.langSvc.lang() === 'bn'
        ? `স্বাগতম, ${newUser.fullName}! ${tt.welcomeReady}`
        : `Welcome, ${newUser.fullName}! Your customer account is ready.`
    );
  }

  resetPassword(identifier: string, newPassword: string): void {
    this.updateState((prev) => ({
      ...prev,
      userPasswords: { ...prev.userPasswords, [identifier]: newPassword },
      auditLog: this.appendAudit(
        prev.auditLog,
        'PASSWORD_RESET',
        identifier,
        `Password reset completed using single-use recovery code (FR-004).`
      ),
    }));
    this.showToast(this.langSvc.t().toasts.passwordUpdated);
  }

  selectContext(m: Membership): void {
    const ctx: ActiveContext = {
      scopeType: m.scopeType,
      role: m.role,
      businessId: m.businessId,
      businessName: m.businessName,
      locationId: m.locationId,
      locationName: m.locationName,
      selectedAt: new Date().toISOString(),
    };
    this.updateState((prev) => ({
      ...prev,
      activeContext: ctx,
      auditLog: this.appendAudit(
        prev.auditLog,
        'CONTEXT_SELECTED',
        m.businessId || 'PLATFORM',
        `Explicit scope switch to ${m.role} at ${m.businessName || 'Platform'}${m.locationName ? ` (${m.locationName})` : ''} (FR-107).`,
        prev.user?.fullName || 'User',
        m.role
      ),
    }));
    this.authOpen.set(false);
    if (this.resumeCartAfterAuth()) {
      this.resumeCartAfterAuth.set(false);
      this.cartOpen.set(true);
    }
    this.showToast(
      `${this.langSvc.t().toasts.activeScope}: ${this.langSvc.locRole(m.role)} · ${this.langSvc.locBizName(m.businessName || 'Platform')}`
    );
  }

  signOut(): void {
    this.updateState((prev) => ({ ...prev, user: null, activeContext: null }));
    this.profileModalOpen.set(false);
    this.authOpen.set(false);
    void this.router.navigateByUrl('/');
    this.showToast(this.langSvc.t().toasts.signedOut);
  }

  submitApplication(data: {
    businessName: string;
    categoryScope: string;
    licenseNo: string;
    regulated: boolean;
  }): void {
    const st = this.stateSignal();
    if (!st.user) return;
    const isHighRisk =
      data.regulated || data.categoryScope.toLowerCase().includes('regulated');
    const newApp: BusinessApplication = {
      id: `APP-2612-${String(st.applications.length + 1).padStart(2, '0')}`,
      applicantUserId: st.user.id,
      applicantName: st.user.fullName,
      businessName: data.businessName,
      categoryScope: data.categoryScope,
      licenseNo: data.licenseNo,
      jurisdiction: 'Bangladesh',
      currency: 'BDT',
      riskLevel: isHighRisk ? 'HIGH_RISK' : 'NORMAL',
      riskReason: isHighRisk
        ? 'Flagged for regulated category review — requires SUPER_ADMIN countersign (PERM-3B).'
        : undefined,
      status: 'PENDING_ADMIN',
      submittedAt: new Date().toISOString(),
    };

    const userNotif: AppNotification = {
      id: `ntf_app_${Date.now()}`,
      userId: st.user.id,
      title: `Application ${newApp.id} Submitted`,
      message: `${newApp.businessName} is pending Admin review. Track progress in Profile → Business Applications.`,
      createdAt: new Date().toISOString(),
      read: false,
      targetView: 'profile',
    };
    const adminNotif: AppNotification = {
      id: `ntf_admin_app_${Date.now() + 1}`,
      userId: 'usr_admin',
      title: `New Vendor Application (${newApp.riskLevel})`,
      message: `${newApp.businessName} submitted by ${newApp.applicantName} awaits review.`,
      createdAt: new Date().toISOString(),
      read: false,
      targetView: 'workspace',
    };

    this.updateState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
      notifications: [userNotif, adminNotif, ...prev.notifications],
      auditLog: this.appendAudit(
        prev.auditLog,
        'BUSINESS_APPLICATION',
        newApp.id,
        `Application submitted for ${newApp.businessName} (${newApp.riskLevel}). No permissions granted yet.`
      ),
    }));
    this.showToast(
      `${this.langSvc.lang() === 'bn' ? 'আবেদন' : 'Application'} ${this.langSvc.fmtNum(newApp.id)} ${this.langSvc.t().toasts.appSubmitted}`
    );
  }

  reviewApplication(appId: string, decision: 'APPROVE' | 'REJECT', reason?: string): void {
    const st = this.stateSignal();
    const tt = this.langSvc.t().toasts;
    const app = st.applications.find((a) => a.id === appId);
    if (!app || !st.user) return;

    if (decision === 'REJECT') {
      const rejectNotif: AppNotification = {
        id: `ntf_rej_${Date.now()}`,
        userId: app.applicantUserId,
        title: `Application ${appId} Rejected`,
        message: `${app.businessName} was rejected: ${reason || 'Incomplete documents'}.`,
        createdAt: new Date().toISOString(),
        read: false,
        targetView: 'profile',
      };
      this.updateState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: 'REJECTED',
                rejectionReason: reason,
                adminReviewerId: prev.user?.id,
                adminReviewerName: prev.user?.fullName,
                adminReviewedAt: new Date().toISOString(),
              }
            : a
        ),
        notifications: [rejectNotif, ...prev.notifications],
        auditLog: this.appendAudit(
          prev.auditLog,
          'BUSINESS_REJECTED',
          appId,
          `Rejected ${app.businessName}: ${reason || 'Incomplete documents'}`
        ),
      }));
      this.showToast(
        `${this.langSvc.lang() === 'bn' ? 'আবেদন' : 'Application'} ${this.langSvc.fmtNum(appId)} ${tt.appRejected}`
      );
      return;
    }

    if (app.status === 'PENDING_ADMIN' && app.riskLevel === 'HIGH_RISK') {
      const routeNotif: AppNotification = {
        id: `ntf_sa_${Date.now()}`,
        userId: app.applicantUserId,
        title: `Application ${appId} Moved to Final Review`,
        message: `${app.businessName} passed Admin review and awaits Super Admin countersign.`,
        createdAt: new Date().toISOString(),
        read: false,
        targetView: 'profile',
      };
      this.updateState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: 'PENDING_SUPER_ADMIN',
                adminReviewerId: prev.user?.id,
                adminReviewerName: prev.user?.fullName,
                adminReviewedAt: new Date().toISOString(),
              }
            : a
        ),
        notifications: [routeNotif, ...prev.notifications],
        auditLog: this.appendAudit(
          prev.auditLog,
          'ADMIN_APPROVED_HIGH_RISK',
          appId,
          `${prev.user?.fullName} approved HIGH_RISK ${app.businessName}; awaiting separate SUPER_ADMIN countersign (PERM-3B).`
        ),
      }));
      this.showToast(`${app.businessName} ${tt.routedSuperAdmin}`);
      return;
    }

    const newBizId = `biz_${Date.now().toString().slice(-6)}`;
    const newBiz: Business = {
      id: newBizId,
      name: app.businessName,
      slug: app.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tagline: `${app.categoryScope} vendor on MarketNest`,
      categoryScope: app.categoryScope,
      jurisdiction: 'Bangladesh',
      currency: 'BDT',
      licenseNo: app.licenseNo,
      status: 'ACTIVE',
      marketplaceActive: true,
      minOrderBdt: 300,
      commissionPct: 1,
      district: 'Dhaka',
      serviceAreaIds: ['area_dhanmondi', 'area_banani', 'area_gulshan'],
      locations: [
        {
          id: `loc_${newBizId}`,
          businessId: newBizId,
          name: 'Main Branch',
          area: 'Dhaka',
          district: 'Dhaka',
          posEnabled: true,
          pickupEnabled: true,
          active: true,
        },
      ],
    };

    const actNotif: AppNotification = {
      id: `ntf_act_${Date.now()}`,
      userId: app.applicantUserId,
      title: `Business Approved: ${app.businessName}`,
      message: `${app.businessName} is now ACTIVE on MarketNest.`,
      createdAt: new Date().toISOString(),
      read: false,
      targetView: 'profile',
    };

    this.updateState((prev) => ({
      ...prev,
      businesses: [...prev.businesses, newBiz],
      applications: prev.applications.map((a) =>
        a.id === appId
          ? {
              ...a,
              status: 'ACTIVE',
              superAdminReviewerId:
                a.status === 'PENDING_SUPER_ADMIN' ? prev.user?.id : a.superAdminReviewerId,
              superAdminReviewerName:
                a.status === 'PENDING_SUPER_ADMIN' ? prev.user?.fullName : a.superAdminReviewerName,
              superAdminReviewedAt:
                a.status === 'PENDING_SUPER_ADMIN'
                  ? new Date().toISOString()
                  : a.superAdminReviewedAt,
              adminReviewerId: a.adminReviewerId || prev.user?.id,
              adminReviewerName: a.adminReviewerName || prev.user?.fullName,
              adminReviewedAt: a.adminReviewedAt || new Date().toISOString(),
            }
          : a
      ),
      notifications: [actNotif, ...prev.notifications],
      auditLog: this.appendAudit(
        prev.auditLog,
        'BUSINESS_ACTIVATED',
        appId,
        `${app.businessName} activated (${app.status === 'PENDING_SUPER_ADMIN' ? 'SUPER_ADMIN countersign complete' : 'ADMIN approval'}).`
      ),
    }));
    this.showToast(`${app.businessName} ${tt.nowActive}`);
  }

  openPosSession(openingFloatPaisa: number): void {
    const st = this.stateSignal();
    const newSession: PosSession = {
      id: `SES-${Date.now().toString().slice(-4)}`,
      businessId: st.activeContext?.businessId || 'biz_greenbasket',
      locationId: st.activeContext?.locationId || 'loc_gb_dhanmondi',
      locationName: st.activeContext?.locationName || 'Dhanmondi Flagship',
      cashierId: st.user?.id || 'usr_pos_preview',
      cashierName: st.user?.fullName || 'Preview Cashier',
      openingFloatPaisa,
      cashSalesPaisa: 0,
      cardSalesPaisa: 0,
      mobileSalesPaisa: 0,
      status: 'OPEN',
      openedAt: new Date().toISOString(),
    };
    this.updateState((prev) => ({
      ...prev,
      posSession: newSession,
      auditLog: this.appendAudit(
        prev.auditLog,
        'POS_SESSION_OPEN',
        newSession.id,
        `Opened cash session with float ${formatBdt(openingFloatPaisa)}.`
      ),
    }));
  }

  closePosSession(countedCashPaisa: number): void {
    const st = this.stateSignal();
    if (!st.posSession) return;
    const expected = st.posSession.openingFloatPaisa + st.posSession.cashSalesPaisa;
    const variance = countedCashPaisa - expected;
    const nextStatus = variance === 0 ? 'CLOSED' : 'CLOSED_VARIANCE_PENDING';
    this.updateState((prev) => ({
      ...prev,
      posSession: prev.posSession
        ? {
            ...prev.posSession,
            countedCashPaisa,
            variancePaisa: variance,
            status: nextStatus,
            closedAt: new Date().toISOString(),
          }
        : null,
      auditLog: this.appendAudit(
        prev.auditLog,
        'POS_SESSION_CLOSE',
        st.posSession?.id || 'SESSION',
        `Closed drawer. Expected ${formatBdt(expected)}, counted ${formatBdt(countedCashPaisa)}, variance ${formatBdt(variance)}.`
      ),
    }));
  }

  completePosSale(payload: {
    items: { productId: string; variantId: string; quantity: number }[];
    manualDiscountPaisa: number;
    cashPaisa: number;
    cardPaisa: number;
    mobilePaisa: number;
    isOffline: boolean;
    needsApproval: boolean;
  }): { ok: boolean; message: string } {
    const st = this.stateSignal();
    const totalPaisa = payload.cashPaisa + payload.cardPaisa + payload.mobilePaisa;
    if (payload.needsApproval) {
      const apr: ApprovalItem = {
        id: `APR-${Date.now().toString().slice(-3)}`,
        type: 'DISCOUNT_OVERRIDE',
        businessId: st.activeContext?.businessId || 'biz_greenbasket',
        locationName: st.activeContext?.locationName || 'Dhanmondi Flagship',
        requesterId: st.user?.id || 'usr_pos',
        requesterName: st.user?.fullName || 'Till Cashier',
        title: `POS manual discount ${formatBdt(payload.manualDiscountPaisa)} requires approval`,
        detail: `Exceeds ${st.activeContext?.role || 'CASHIER'} discount cap on GAP-4A base.`,
        amountPaisa: payload.manualDiscountPaisa,
        requiredTier: payload.manualDiscountPaisa > 500000 ? 'OWNER' : 'LOCATION_MANAGER',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      this.updateState((prev) => ({
        ...prev,
        approvals: [apr, ...prev.approvals],
        auditLog: this.appendAudit(
          prev.auditLog,
          'DISCOUNT_APPROVAL_REQ',
          apr.id,
          `POS discount ${formatBdt(payload.manualDiscountPaisa)} routed to approval inbox.`
        ),
      }));
      return { ok: true, message: `Discount routed to Approval Inbox as ${apr.id} (FR-036).` };
    }

    if (payload.isOffline) {
      const queued: OfflineQueuedSale = {
        id: `OFF-${Date.now().toString().slice(-4)}`,
        idempotencyKey: `idem-off-${Date.now()}`,
        sequence: st.offlineQueue.length + 1,
        totalPaisa,
        itemCount: payload.items.reduce((s, i) => s + i.quantity, 0),
        createdAt: new Date().toISOString(),
        synced: false,
      };
      this.updateState((prev) => ({
        ...prev,
        offlineQueue: [queued, ...prev.offlineQueue],
        auditLog: this.appendAudit(
          prev.auditLog,
          'OFFLINE_SALE_QUEUED',
          queued.id,
          `Queued offline POS sale (${formatBdt(totalPaisa)}) with idempotency key ${queued.idempotencyKey}.`
        ),
      }));
      return { ok: true, message: `Sale queued offline (${queued.id}). Sync when online.` };
    }

    const posId = `POS-2612-${Math.floor(3000 + Math.random() * 6999)}`;
    const bizId = st.activeContext?.businessId || 'biz_greenbasket';
    const bizName = st.activeContext?.businessName || 'GreenBasket Agro';

    const order: CustomerOrder = {
      id: posId,
      idempotencyKey: `idem-${posId}`,
      customerUserId: 'walk_in',
      customerName: 'Walk-in Customer',
      businessId: bizId,
      businessName: bizName,
      channel: 'POS',
      status: 'DELIVERED',
      fulfilmentType: 'PICKUP',
      deliveryArea: 'In-branch',
      deliveryAddress: st.activeContext?.locationName || 'Dhanmondi Flagship',
      paymentMethod: payload.cardPaisa > 0 && payload.cashPaisa === 0 ? 'CARD' : 'CASH',
      paymentStatus: 'PAID',
      listSubtotalPaisa: totalPaisa + payload.manualDiscountPaisa,
      itemPromoPaisa: 0,
      couponDiscountPaisa: 0,
      couponPlatformFundedPaisa: 0,
      couponBusinessFundedPaisa: 0,
      taxPaisa: 0,
      deliveryFeePaisa: 0,
      deliveryWaivedPaisa: 0,
      commissionPaisa: 0,
      totalPaisa,
      lines: payload.items.map((pi) => {
        const p = st.products.find((pr) => pr.id === pi.productId)!;
        const v = p.variants[0];
        return {
          productId: p.id,
          variantId: v.id,
          productName: p.name,
          variantLabel: v.label,
          sku: v.sku,
          quantity: pi.quantity,
          unitPricePaisa: v.posPricePaisa,
          promoDiscountPaisa: v.promoDiscountPaisa * pi.quantity,
          taxPaisa: 0,
          lineTotalPaisa: (v.posPricePaisa - v.promoDiscountPaisa) * pi.quantity,
          returnWindowDays: 7,
        };
      }),
      placedAt: new Date().toISOString(),
      deliveredAt: new Date().toISOString(),
    };

    this.updateState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      posSession: prev.posSession
        ? {
            ...prev.posSession,
            cashSalesPaisa: prev.posSession.cashSalesPaisa + payload.cashPaisa,
            cardSalesPaisa: prev.posSession.cardSalesPaisa + payload.cardPaisa,
            mobileSalesPaisa: prev.posSession.mobileSalesPaisa + payload.mobilePaisa,
          }
        : null,
      auditLog: this.appendAudit(
        prev.auditLog,
        'POS_SALE_COMPLETED',
        posId,
        `In-branch POS sale ${posId}: ${formatBdt(totalPaisa, true)} (0% marketplace commission).`
      ),
    }));

    return {
      ok: true,
      message: `POS receipt ${posId} issued · ${formatBdt(totalPaisa, true)} (0% commission).`,
    };
  }

  syncOfflineQueue(): void {
    this.updateState((prev) => ({
      ...prev,
      offlineQueue: prev.offlineQueue.map((q) => ({ ...q, synced: true })),
      auditLog: this.appendAudit(
        prev.auditLog,
        'OFFLINE_QUEUE_SYNCED',
        'TERMINAL',
        `Idempotently synced ${prev.offlineQueue.filter((q) => !q.synced).length} queued offline sales.`
      ),
    }));
  }

  decideApproval(id: string, decision: 'APPROVED' | 'REJECTED'): void {
    this.updateState((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              status: decision,
              approverName: prev.user?.fullName || 'Reviewer',
              decidedAt: new Date().toISOString(),
            }
          : a
      ),
      auditLog: this.appendAudit(
        prev.auditLog,
        `APPROVAL_${decision}`,
        id,
        `${decision} sensitive action ${id}.`
      ),
    }));
    this.showToast(
      `${this.langSvc.lang() === 'bn' ? 'অনুমোদন' : 'Approval'} ${this.langSvc.fmtNum(id)} ${this.langSvc.t().toasts.approvalMarked} ${this.langSvc.locStatus(decision)}`
    );
  }

  createStockAdj(sku: string, qtyDelta: number, reason: string): void {
    const st = this.stateSignal();
    const tt = this.langSvc.t().toasts;
    const product = st.products.find((p) => p.variants.some((v) => v.sku === sku));
    const variant = product?.variants.find((v) => v.sku === sku);
    if (!product || !variant || qtyDelta === 0) return;

    const absValPaisa = Math.abs(qtyDelta) * variant.wacPaisa;
    if (absValPaisa > MANAGER_STOCK_ADJ_MAX_PAISA && st.activeContext?.role !== 'OWNER') {
      const apr: ApprovalItem = {
        id: `APR-${Date.now().toString().slice(-3)}`,
        type: 'STOCK_ADJUSTMENT',
        businessId: product.businessId,
        locationName: st.activeContext?.locationName || 'Main Branch',
        requesterId: st.user?.id || 'usr_inv',
        requesterName: st.user?.fullName || 'Inventory Staff',
        title: `Stock adj ${qtyDelta} × ${sku} (${formatBdt(absValPaisa)})`,
        detail: `${reason}. Exceeds ৳10,000 manager ceiling (FR-040).`,
        amountPaisa: absValPaisa,
        requiredTier: 'OWNER',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      this.updateState((prev) => ({
        ...prev,
        approvals: [apr, ...prev.approvals],
        auditLog: this.appendAudit(
          prev.auditLog,
          'STOCK_ADJ_PENDING_OWNER',
          apr.id,
          `Stock adjustment ${sku} valued at ${formatBdt(absValPaisa)} routed to OWNER.`
        ),
      }));
      this.showToast(`${tt.adjRoutedOwner} (${this.langSvc.fmtNum(apr.id)})`);
      return;
    }

    const mov: StockMovement = {
      id: `MOV-${Date.now().toString().slice(-3)}`,
      businessId: product.businessId,
      locationName: st.activeContext?.locationName || 'Main Branch',
      sku,
      productName: product.name,
      lotCode: variant.lotCode,
      type: 'ADJUSTMENT',
      qtyDelta,
      valuePaisa: qtyDelta * variant.wacPaisa,
      actor: st.user?.fullName || 'Inventory Staff',
      createdAt: new Date().toISOString(),
    };
    this.updateState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === product.id
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.sku === sku ? { ...v, stockQty: Math.max(0, v.stockQty + qtyDelta) } : v
              ),
            }
          : p
      ),
      stockMovements: [mov, ...prev.stockMovements],
      auditLog: this.appendAudit(
        prev.auditLog,
        'STOCK_ADJUSTED',
        mov.id,
        `Adjusted ${sku} by ${qtyDelta} (${reason}).`
      ),
    }));
    this.showToast(`${tt.adjPosted} (${this.langSvc.fmtNum(mov.id)})`);
  }

  advanceCod(id: string, action: 'HANDOVER' | 'RECONCILE'): void {
    const tt = this.langSvc.t().toasts;
    this.updateState((prev) => ({
      ...prev,
      codRecords: prev.codRecords.map((c) => {
        if (c.id !== id) return c;
        if (action === 'HANDOVER') {
          return {
            ...c,
            status: 'HANDED_OVER',
            receiverName: prev.user?.fullName || 'Branch Cashier',
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...c,
          status: 'RECONCILED',
          reconcilerName: prev.user?.fullName || 'Accountant',
          updatedAt: new Date().toISOString(),
        };
      }),
      auditLog: this.appendAudit(
        prev.auditLog,
        action === 'HANDOVER' ? 'COD_HANDOVER' : 'COD_RECONCILED',
        id,
        `COD record ${id} moved to ${action === 'HANDOVER' ? 'HANDED_OVER' : 'RECONCILED'} (Finance 4A).`
      ),
    }));
    this.showToast(
      `${this.langSvc.lang() === 'bn' ? 'সিওডি' : 'COD'} ${this.langSvc.fmtNum(id)} ${action === 'HANDOVER' ? tt.codHandedOver : tt.codReconciled}`
    );
  }

  toggleSettlementDispute(id: string, reason?: string): void {
    const tt = this.langSvc.t().toasts;
    this.updateState((prev) => ({
      ...prev,
      settlements: prev.settlements.map((s) => {
        if (s.id !== id) return s;
        if (s.disputeStatus === 'HELD') {
          return { ...s, disputeStatus: 'RESOLVED', paidStatus: 'SCHEDULED' };
        }
        return {
          ...s,
          disputeStatus: 'HELD',
          disputeReason: reason,
          disputeRaisedAt: new Date().toISOString(),
          paidStatus: 'HELD',
        };
      }),
      auditLog: this.appendAudit(
        prev.auditLog,
        'SETTLEMENT_DISPUTE_UPDATE',
        id,
        reason
          ? `Held disputed settlement line ${id} only: ${reason} (FR-108).`
          : `Resolved dispute hold on line ${id}.`
      ),
    }));
    this.showToast(
      reason
        ? `${this.langSvc.lang() === 'bn' ? 'লাইন' : 'Disputed line'} ${this.langSvc.fmtNum(id)} ${tt.disputeHeld}`
        : `${tt.disputeCleared} ${this.langSvc.fmtNum(id)}`
    );
  }
}
