import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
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
  CategoryTreeNode,
  CodRecord,
  Coupon,
  CustomerOrder,
  DeliveryArea,
  Membership,
  OfflineQueuedSale,
  PosSession,
  Product,
  ProductCategory,
  SavedAddress,
  SettlementLine,
  StockMovement,
} from '../models/domain';
import { LangService } from './lang.service';
import { ApiClientService, type LoadStatus } from './api-client.service';

export type AuthModalMode = 'login' | 'register' | 'forgot' | 'context' | 'apply' | 'profile';

export interface MarketplaceState {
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
  selectedAreaId: string;
}

const EMPTY_STATE: MarketplaceState = {
  businesses: [],
  products: [],
  cart: [],
  wishlist: [],
  orders: [],
  applications: [],
  approvals: [],
  stockMovements: [],
  codRecords: [],
  settlements: [],
  auditLog: [],
  posSession: null,
  offlineQueue: [],
  user: null,
  activeContext: null,
  savedAddresses: [],
  notifications: [],
  selectedAreaId: 'all',
};

/**
 * Real API-backed marketplace state service.
 * - Zero demo/seed data and zero localStorage persistence of backend records.
 * - Aligned strictly to BusinessDto (key: name), ProductCategoryDto (key: slug),
 *   and ProductDto (key: slug).
 * - Auth JWT is held strictly in memory inside ApiClientService.
 * - Only UI language preference uses localStorage (via LangService).
 */
@Injectable({ providedIn: 'root' })
export class MarketStateService {
  private readonly router = inject(Router);
  private readonly langSvc = inject(LangService);
  readonly apiClient = inject(ApiClientService);

  private readonly stateSubject = new BehaviorSubject<MarketplaceState>({ ...EMPTY_STATE });
  readonly state$ = this.stateSubject.asObservable();
  private readonly stateSignal = signal<MarketplaceState>({ ...EMPTY_STATE });
  readonly state = this.stateSignal.asReadonly();

  // Backend resource signals (step-by-step backend rollout)
  readonly categories = signal<ProductCategory[]>([]);
  readonly categoryTree = signal<CategoryTreeNode[]>([]);
  readonly businessesStatus = signal<LoadStatus>('idle');
  readonly categoriesStatus = signal<LoadStatus>('idle');
  readonly categoryTreeStatus = signal<LoadStatus>('idle');
  readonly productsStatus = signal<LoadStatus>('idle');
  readonly businessesError = signal<string | null>(null);
  readonly categoriesError = signal<string | null>(null);
  readonly productsError = signal<string | null>(null);

  // Delivery areas come from backend later — kept empty until API exists
  readonly areas: DeliveryArea[] = [];

  // UI / modal state signals
  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<CategoryId | string>('all');
  readonly selectedCategoryId = signal<number | null>(null);
  readonly activeCategoryNodeId = signal<number | null>(null);
  readonly categoryViewMode = signal<'all' | 'subcategories' | 'products'>('all');
  readonly categoryProducts = signal<Product[]>([]);
  readonly categoryProductsStatus = signal<LoadStatus>('idle');
  readonly categoryProductsError = signal<string | null>(null);
  private categoryProductsReqId = 0;
  readonly selectedBusinessId = signal<string | 'all'>('all');
  readonly detailProduct = signal<Product | null>(null);
  readonly detailProductNotFound = signal<boolean>(false);
  readonly detailProductError = signal<string | null>(null);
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
    return Boolean(u && u.memberships?.some((m) => m.role !== 'CUSTOMER'));
  });

  readonly selectedArea = computed<DeliveryArea | undefined>(() =>
    this.areas.find((a) => a.id === this.stateSignal().selectedAreaId)
  );

  readonly areaBusinesses = computed<Business[]>(() => this.stateSignal().businesses);

  /** BusinessDto has no promoted flag yet — renders businesses returned from `/businesses`. */
  readonly promotedBusinesses = computed<Business[]>(() => this.stateSignal().businesses);

  /** ProductDto hides records where `visible === false`. */
  readonly visibleProducts = computed<Product[]>(() =>
    this.stateSignal().products.filter((p) => p.visible !== false)
  );

  /** ProductDto has no price/sales-count/best-seller flag yet — renders visible products honestly. */
  readonly bestSellingProducts = computed<Product[]>(() => this.visibleProducts());

  readonly storefrontProducts = computed<Product[]>(() => this.visibleProducts());

  readonly cartCount = computed<number>(() =>
    this.stateSignal().cart.reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly myOrders = computed<CustomerOrder[]>(() => {
    const st = this.stateSignal();
    if (!st.user) return [];
    return st.orders.filter((o) => o.customerUserId === st.user?.id);
  });

  /** ProductDto does not include a business FK detail endpoint yet — map from loaded `/businesses`. */
  readonly businessById = computed<Map<number, Business>>(() => {
    const map = new Map<number, Business>();
    for (const biz of this.stateSignal().businesses) {
      map.set(biz.id, biz);
    }
    return map;
  });

  readonly categoryById = computed<Map<number, ProductCategory>>(() => {
    const map = new Map<number, ProductCategory>();
    for (const cat of this.categories()) {
      map.set(cat.id, cat);
    }
    return map;
  });

  readonly detailBusiness = computed<Business | undefined>(() => {
    const p = this.detailProduct();
    if (!p) return undefined;
    return this.businessById().get(p.businessId);
  });

  getBusinessName(businessId: number | undefined | null): string | undefined {
    if (businessId == null) return undefined;
    return this.businessById().get(businessId)?.name;
  }

  getCategoryName(categoryId: number | undefined | null): string | undefined {
    if (categoryId == null) return undefined;
    return this.categoryById().get(categoryId)?.name;
  }

  countVisibleProductsForBusiness(businessId: number): number {
    return this.visibleProducts().filter((p) => p.businessId === businessId).length;
  }

  countVisibleProductsForCategory(categoryId: number): number {
    const allowed = this.descendantCategoryIds(categoryId);
    return this.visibleProducts().filter(
      (p) => allowed.has(p.categoryId) || (p.subcategoryId != null && allowed.has(p.subcategoryId))
    ).length;
  }

  constructor() {
    this.refreshMarketplace();
  }

  private updateState(updater: (prev: MarketplaceState) => MarketplaceState): void {
    const next = updater(this.stateSignal());
    this.stateSignal.set(next);
    this.stateSubject.next(next);
  }

  formatApiError(err: unknown, endpointPath: string): string {
    if (err instanceof HttpErrorResponse && err.status === 0) {
      console.warn(`[MarketNest] Service unreachable on ${endpointPath} (status 0)`);
    } else if (err) {
      console.error(`[MarketNest] Request failed on ${endpointPath}`, err);
    }
    return this.langSvc.t().states.errorDesc;
  }

  refreshMarketplace(): void {
    this.loadBusinesses();
    this.loadCategories();
    this.loadCategoryTree();
    this.loadProducts();
  }

  loadBusinesses(): void {
    this.businessesStatus.set('loading');
    this.businessesError.set(null);
    this.apiClient.getBusinesses().subscribe({
      next: (list) => {
        const items = Array.isArray(list) ? list : [];
        this.updateState((prev) => ({ ...prev, businesses: items }));
        this.businessesStatus.set(items.length > 0 ? 'loaded' : 'empty');
      },
      error: (err) => {
        this.updateState((prev) => ({ ...prev, businesses: [] }));
        this.businessesError.set(this.formatApiError(err, API_CONFIG.endpoints.businesses));
        this.businessesStatus.set('error');
      },
    });
  }

  loadCategories(): void {
    this.categoriesStatus.set('loading');
    this.categoriesError.set(null);
    this.apiClient.getCategories().subscribe({
      next: (list) => {
        const items = (Array.isArray(list) ? list : [])
          .filter((c) => c.active !== false)
          .sort(
            (a, b) =>
              (a.sortOrder ?? Number.MAX_SAFE_INTEGER) -
              (b.sortOrder ?? Number.MAX_SAFE_INTEGER)
          );
        this.categories.set(items);
        this.categoriesStatus.set(items.length > 0 ? 'loaded' : 'empty');
      },
      error: (err) => {
        this.categories.set([]);
        this.categoriesError.set(this.formatApiError(err, API_CONFIG.endpoints.categories));
        this.categoriesStatus.set('error');
      },
    });
  }

  loadCategoryTree(): void {
    this.categoryTreeStatus.set('loading');
    this.apiClient.getCategoryTree().subscribe({
      next: (list) => {
        const items = Array.isArray(list) ? list : [];
        this.categoryTree.set(items);
        this.categoryTreeStatus.set(items.length > 0 ? 'loaded' : 'empty');
      },
      error: (err) => {
        this.categoryTree.set([]);
        this.formatApiError(err, `${API_CONFIG.endpoints.categories}/tree`);
        this.categoryTreeStatus.set('error');
      },
    });
  }

  loadProducts(): void {
    this.productsStatus.set('loading');
    this.productsError.set(null);
    this.apiClient.getProducts().subscribe({
      next: (list) => {
        const items = Array.isArray(list) ? list : [];
        this.updateState((prev) => ({ ...prev, products: items }));
        const hasVisible = items.some((p) => p.visible !== false);
        this.productsStatus.set(hasVisible ? 'loaded' : 'empty');
      },
      error: (err) => {
        this.updateState((prev) => ({ ...prev, products: [] }));
        this.productsError.set(this.formatApiError(err, API_CONFIG.endpoints.products));
        this.productsStatus.set('error');
      },
    });
  }

  loadProductDetail(id: number): void {
    this.detailProductNotFound.set(false);
    this.detailProductError.set(null);
    this.apiClient.getProductDetail(id).subscribe({
      next: (product) => {
        this.detailProduct.set(product);
      },
      error: (err) => {
        if (err instanceof HttpErrorResponse && err.status === 404) {
          this.detailProductNotFound.set(true);
          this.detailProductError.set(
            this.langSvc.lang() === 'bn'
              ? 'পণ্যটি পাওয়া যায়নি। এটি মুছে ফেলা হয়েছে অথবা এর দোকান আর সক্রিয় নেই।'
              : 'Product not found. It may have been removed or its shop is no longer active.'
          );
        } else {
          this.detailProductError.set(this.formatApiError(err, API_CONFIG.endpoints.products));
        }
      },
    });
  }

  showToast(msg: string): void {
    this.toast.set(msg);
    if (this.toastTimer) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => this.toast.set(null), 3200);
  }

  private backendPendingToast(_endpoint: string): void {
    const s = this.langSvc.t().states;
    this.showToast(`${s.comingSoonTitle} — ${s.comingSoonDesc}`);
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

  selectCategoryAndOpenShop(cat: CategoryId | string): void {
    this.selectedCategory.set(cat);
    if (!cat || cat === 'all') {
      this.selectedCategoryId.set(null);
    } else {
      const matched = this.categories().find((c) => c.slug === cat);
      this.selectedCategoryId.set(matched ? matched.id : null);
    }
    void this.router.navigateByUrl('/shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openAllCategories(): void {
    this.activeCategoryNodeId.set(null);
    this.categoryViewMode.set('all');
    this.categoryProducts.set([]);
    this.categoryProductsStatus.set('idle');
    this.categoryProductsError.set(null);
    void this.router.navigateByUrl('/categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openCategoryInCategories(target: { id: number; slug: string; name?: string } | CategoryTreeNode): void {
    const resolved = this.findCategoryNodeById(target.id);
    const hasChildren = resolved ? resolved.children.length > 0 : this.hasFlatChildren(target.id);
    this.selectedCategory.set(resolved?.slug ?? target.slug);
    this.selectedCategoryId.set(resolved?.id ?? target.id);
    this.activeCategoryNodeId.set(resolved?.id ?? target.id);
    if (hasChildren) {
      this.categoryViewMode.set('subcategories');
    } else {
      this.categoryViewMode.set('products');
      this.loadCategoryProducts(resolved?.id ?? target.id);
    }
    void this.router.navigateByUrl('/categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openCategoryProducts(target: { id: number; slug: string }): void {
    const resolved = this.findCategoryNodeById(target.id);
    this.selectedCategory.set(resolved?.slug ?? target.slug);
    this.selectedCategoryId.set(resolved?.id ?? target.id);
    this.activeCategoryNodeId.set(resolved?.id ?? target.id);
    this.categoryViewMode.set('products');
    this.loadCategoryProducts(resolved?.id ?? target.id);
    void this.router.navigateByUrl('/categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  loadCategoryProducts(categoryId: number): void {
    const reqId = ++this.categoryProductsReqId;
    this.categoryProductsStatus.set('loading');
    this.categoryProductsError.set(null);
    this.apiClient.getProducts({ categoryId }).subscribe({
      next: (list) => {
        if (reqId !== this.categoryProductsReqId) return;
        const items = Array.isArray(list) ? list : [];
        this.categoryProducts.set(items);
        const hasVisible = items.some((p) => p.visible !== false);
        this.categoryProductsStatus.set(hasVisible ? 'loaded' : 'empty');
      },
      error: (err) => {
        if (reqId !== this.categoryProductsReqId) return;
        this.categoryProducts.set([]);
        this.categoryProductsError.set(this.formatApiError(err, API_CONFIG.endpoints.products));
        this.categoryProductsStatus.set('error');
      },
    });
  }

  findCategoryNodeById(targetId: number): CategoryTreeNode | null {
    return this.findCategoryNode(this.categoryTree(), targetId);
  }

  findCategoryPath(targetId: number): CategoryTreeNode[] {
    const treePath: CategoryTreeNode[] = [];
    if (this.collectCategoryPath(this.categoryTree(), targetId, treePath)) {
      return treePath;
    }
    const flat = this.categories().filter((c) => c.active !== false);
    const byId = new Map(flat.map((c) => [c.id, c]));
    const chain: CategoryTreeNode[] = [];
    const seen = new Set<number>();
    let cursor = byId.get(targetId);
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      chain.unshift({
        id: cursor.id,
        name: cursor.name,
        slug: cursor.slug,
        parentId: cursor.parentId ?? null,
        sortOrder: cursor.sortOrder ?? null,
        active: cursor.active ?? null,
        children: [],
      });
      cursor = cursor.parentId != null ? byId.get(cursor.parentId) : undefined;
    }
    return chain;
  }

  selectCategoryNodeAndOpenShop(node: CategoryTreeNode): void {
    this.selectedCategory.set(node.slug);
    this.selectedCategoryId.set(node.id);
    this.productsStatus.set('loading');
    this.productsError.set(null);
    this.apiClient.getProducts({ categoryId: node.id }).subscribe({
      next: (list) => {
        const items = Array.isArray(list) ? list : [];
        this.updateState((prev) => ({ ...prev, products: items }));
        const hasVisible = items.some((p) => p.visible !== false);
        this.productsStatus.set(hasVisible ? 'loaded' : 'empty');
      },
      error: (err) => {
        this.updateState((prev) => ({ ...prev, products: [] }));
        this.productsError.set(this.formatApiError(err, API_CONFIG.endpoints.products));
        this.productsStatus.set('error');
      },
    });
    void this.router.navigateByUrl('/shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  descendantCategoryIds(rootId: number): Set<number> {
    const ids = new Set<number>();
    const root = this.findCategoryNode(this.categoryTree(), rootId);
    if (root) {
      this.collectCategoryNodeIds(root, ids);
      return ids;
    }
    // Fallback to flat categories list if tree is empty or node is missing
    const active = this.categories().filter((c) => c.active !== false);
    const byParent = new Map<number, number[]>();
    for (const cat of active) {
      if (cat.parentId != null && cat.parentId !== cat.id) {
        const list = byParent.get(cat.parentId) ?? [];
        list.push(cat.id);
        byParent.set(cat.parentId, list);
      }
    }
    const collectFlat = (id: number): void => {
      if (ids.has(id)) return;
      ids.add(id);
      for (const childId of byParent.get(id) ?? []) {
        collectFlat(childId);
      }
    };
    collectFlat(rootId);
    return ids;
  }

  private hasFlatChildren(parentId: number): boolean {
    return this.categories().some(
      (c) => c.active !== false && c.parentId === parentId && c.id !== parentId
    );
  }

  private collectCategoryPath(
    nodes: CategoryTreeNode[],
    targetId: number,
    out: CategoryTreeNode[]
  ): boolean {
    for (const node of nodes) {
      out.push(node);
      if (node.id === targetId) return true;
      if (node.children.length > 0 && this.collectCategoryPath(node.children, targetId, out)) {
        return true;
      }
      out.pop();
    }
    return false;
  }

  private findCategoryNode(nodes: CategoryTreeNode[], targetId: number): CategoryTreeNode | null {
    for (const node of nodes) {
      if (node.id === targetId) return node;
      if (node.children.length > 0) {
        const found = this.findCategoryNode(node.children, targetId);
        if (found) return found;
      }
    }
    return null;
  }

  private collectCategoryNodeIds(node: CategoryTreeNode, out: Set<number>): void {
    if (out.has(node.id)) return;
    out.add(node.id);
    for (const child of node.children) {
      this.collectCategoryNodeIds(child, out);
    }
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

  // --- Guest Cart (ProductDto currently has no price/variant FK yet) ---

  addToCart(product: Product, qty = 1): void {
    if (!product.slug) {
      this.backendPendingToast(API_CONFIG.endpoints.cart);
      return;
    }
    this.updateState((prev) => {
      const idx = prev.cart.findIndex((ci) => ci.productSlug === product.slug);
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        nextCart[idx] = { ...nextCart[idx], quantity: nextCart[idx].quantity + qty };
      } else {
        nextCart.push({
          productSlug: product.slug,
          productName: product.name,
          quantity: qty,
        });
      }
      return { ...prev, cart: nextCart };
    });

    const tt = this.langSvc.t().toasts;
    const msg =
      this.langSvc.lang() === 'bn'
        ? `${this.langSvc.fmtNum(qty)} × ${product.name} ${tt.addedToCart}`
        : `Added ${qty} × ${product.name} to cart`;
    this.showToast(msg);
  }

  updateCartQty(productSlug: string, delta: number): void {
    this.updateState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((ci) =>
          ci.productSlug === productSlug ? { ...ci, quantity: ci.quantity + delta } : ci
        )
        .filter((ci) => ci.quantity > 0),
    }));
  }

  removeCartItem(productSlug: string): void {
    this.updateState((prev) => ({
      ...prev,
      cart: prev.cart.filter((ci) => ci.productSlug !== productSlug),
    }));
  }

  toggleWish(slug: string): void {
    const st = this.stateSignal();
    if (!st.user) {
      this.openAuthModal('login');
      return;
    }
    const exists = st.wishlist.includes(slug);
    const req$ = exists
      ? this.apiClient.removeWishlistItem(slug)
      : this.apiClient.addWishlistItem(slug);

    req$.subscribe({
      next: () => {
        this.updateState((prev) => ({
          ...prev,
          wishlist: exists ? prev.wishlist.filter((x) => x !== slug) : [...prev.wishlist, slug],
        }));
      },
      error: (err) => {
        this.showToast(this.formatApiError(err, API_CONFIG.endpoints.wishlist));
      },
    });
  }

  setArea(areaId: string): void {
    this.updateState((prev) => ({ ...prev, selectedAreaId: areaId }));
    this.selectedBusinessId.set('all');
  }

  // --- Real Backend Auth APIs ---

  async loginWithBackend(identifier: string, password: string): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(this.apiClient.login({ identifier, password }));
      if (!res?.accessToken || !res?.user) {
        return {
          ok: false,
          message: this.formatApiError(null, API_CONFIG.endpoints.authLogin),
        };
      }
      this.apiClient.setAccessToken(res.accessToken);
      this.applyAuthenticatedUser(res.user);
      return { ok: true, message: '' };
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        return {
          ok: false,
          message:
            this.langSvc.lang() === 'bn'
              ? 'ইমেইল/মোবাইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।'
              : 'Incorrect email/mobile or password. Please try again.',
        };
      }
      return {
        ok: false,
        message: this.formatApiError(err, API_CONFIG.endpoints.authLogin),
      };
    }
  }

  async registerCustomerWithBackend(payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(this.apiClient.registerCustomer(payload));
      if (res?.accessToken && res?.user) {
        this.apiClient.setAccessToken(res.accessToken);
        this.applyAuthenticatedUser(res.user);
        return { ok: true, message: '' };
      }
      return {
        ok: false,
        message: this.formatApiError(null, API_CONFIG.endpoints.authRegister),
      };
    } catch (err) {
      return {
        ok: false,
        message: this.formatApiError(err, API_CONFIG.endpoints.authRegister),
      };
    }
  }

  async requestOtpWithBackend(
    identifier: string,
    purpose: 'REGISTER_VERIFY' | 'LOGIN_2FA' | 'PASSWORD_RESET'
  ): Promise<{ ok: boolean; message: string }> {
    try {
      await firstValueFrom(this.apiClient.requestOtp({ identifier, purpose }));
      return { ok: true, message: '' };
    } catch (err) {
      return {
        ok: false,
        message: this.formatApiError(err, API_CONFIG.endpoints.authOtpRequest),
      };
    }
  }

  async verifyOtpWithBackend(
    identifier: string,
    purpose: 'REGISTER_VERIFY' | 'LOGIN_2FA' | 'PASSWORD_RESET',
    code: string
  ): Promise<{ ok: boolean; message: string }> {
    try {
      await firstValueFrom(this.apiClient.verifyOtp({ identifier, purpose, code }));
      return { ok: true, message: '' };
    } catch (err) {
      return {
        ok: false,
        message: this.formatApiError(err, API_CONFIG.endpoints.authOtpVerify),
      };
    }
  }

  async submitApplicationWithBackend(data: {
    businessName: string;
    categoryScope: string;
    licenseNo: string;
    regulated: boolean;
  }): Promise<{ ok: boolean; message: string }> {
    if (!this.stateSignal().user) {
      return {
        ok: false,
        message: this.langSvc.t().auth.errors.loginFirst,
      };
    }
    try {
      const created = await firstValueFrom(this.apiClient.submitBusinessApplication(data));
      if (created) {
        this.updateState((prev) => ({
          ...prev,
          applications: [created, ...prev.applications],
        }));
      }
      return { ok: true, message: '' };
    } catch (err) {
      return {
        ok: false,
        message: this.formatApiError(err, API_CONFIG.endpoints.businessApplications),
      };
    }
  }

  private applyAuthenticatedUser(user: AuthUser): void {
    const tt = this.langSvc.t().toasts;
    const memberships = user.memberships ?? [];
    if (memberships.length === 1) {
      const m = memberships[0];
      const ctx: ActiveContext = {
        scopeType: m.scopeType,
        role: m.role,
        businessId: m.businessId,
        businessName: m.businessName,
        locationId: m.locationId,
        locationName: m.locationName,
        selectedAt: new Date().toISOString(),
      };
      this.updateState((prev) => ({ ...prev, user, activeContext: ctx }));
      this.authOpen.set(false);
      if (this.resumeCartAfterAuth()) {
        this.resumeCartAfterAuth.set(false);
        this.cartOpen.set(true);
      }
      this.showToast(`${tt.signedInAs} ${user.fullName} (${this.langSvc.locRole(m.role)})`);
    } else if (memberships.length > 1) {
      this.updateState((prev) => ({ ...prev, user, activeContext: null }));
      this.authMode.set('context');
      this.showToast(`${tt.selectContextFor} ${user.fullName}`);
    } else {
      const ctx: ActiveContext = {
        scopeType: 'PLATFORM',
        role: 'CUSTOMER',
        selectedAt: new Date().toISOString(),
      };
      this.updateState((prev) => ({ ...prev, user, activeContext: ctx }));
      this.authOpen.set(false);
      this.showToast(`${tt.signedInAs} ${user.fullName}`);
    }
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
    this.updateState((prev) => ({ ...prev, activeContext: ctx }));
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
    this.apiClient.setAccessToken(null);
    this.updateState((prev) => ({
      ...prev,
      user: null,
      activeContext: null,
      wishlist: [],
      orders: [],
      applications: [],
      savedAddresses: [],
      notifications: [],
    }));
    this.profileModalOpen.set(false);
    this.authOpen.set(false);
    this.detailProductNotFound.set(false);
    this.detailProductError.set(null);
    void this.router.navigateByUrl('/');
    this.showToast(this.langSvc.t().toasts.signedOut);
  }

  // --- Backend-pending mutation stubs (NEVER fake persistence or success) ---

  saveAddress(_addr: Omit<SavedAddress, 'id' | 'userId'> & { id?: string }): SavedAddress | null {
    this.backendPendingToast('/addresses');
    return null;
  }

  deleteAddress(_id: string): void {
    this.backendPendingToast('/addresses');
  }

  setDefaultAddress(_id: string): void {
    this.backendPendingToast('/addresses');
  }

  updateProfile(_data: { fullName: string; mobile: string; email: string }): void {
    this.backendPendingToast('/auth/me');
  }

  markNotificationRead(_id: string): void {
    this.backendPendingToast('/notifications');
  }

  markAllNotificationsRead(): void {
    this.backendPendingToast('/notifications');
  }

  placeMultipleOrders(
    _targets: { businessName?: string; coupon?: Coupon }[],
    _shared: {
      area?: DeliveryArea;
      address: string;
      fulfilmentType: 'DELIVERY' | 'PICKUP';
      paymentMethod: 'COD' | 'ONLINE';
    }
  ): CustomerOrder[] {
    if (!this.stateSignal().user) {
      this.requireAuthFromCart('login');
      return [];
    }
    this.backendPendingToast('/orders');
    return [];
  }

  placeShopOrder(payload: {
    businessName?: string;
    area?: DeliveryArea;
    address: string;
    fulfilmentType: 'DELIVERY' | 'PICKUP';
    paymentMethod: 'COD' | 'ONLINE';
    coupon?: Coupon;
  }): CustomerOrder | null {
    const res = this.placeMultipleOrders(
      [{ businessName: payload.businessName, coupon: payload.coupon }],
      {
        area: payload.area,
        address: payload.address,
        fulfilmentType: payload.fulfilmentType,
        paymentMethod: payload.paymentMethod,
      }
    );
    return res[0] || null;
  }

  requestReturn(_orderId: string): void {
    this.backendPendingToast('/orders/returns');
  }

  signIn(_user: AuthUser): void {
    this.backendPendingToast(API_CONFIG.endpoints.authLogin);
  }

  registerCustomer(_newUser: AuthUser, _password: string): void {
    this.backendPendingToast(API_CONFIG.endpoints.authRegister);
  }

  resetPassword(_identifier: string, _newPassword: string): void {
    this.backendPendingToast(API_CONFIG.endpoints.authOtpVerify);
  }

  submitApplication(_data: {
    businessName: string;
    categoryScope: string;
    licenseNo: string;
    regulated: boolean;
  }): void {
    this.backendPendingToast(API_CONFIG.endpoints.businessApplications);
  }

  reviewApplication(_appId: string, _decision: 'APPROVE' | 'REJECT', _reason?: string): void {
    this.backendPendingToast(API_CONFIG.endpoints.businessApplications);
  }

  openPosSession(_openingFloatPaisa: number): void {
    this.backendPendingToast('/pos/sessions');
  }

  closePosSession(_countedCashPaisa: number): void {
    this.backendPendingToast('/pos/sessions');
  }

  completePosSale(_payload: {
    items: { productSlug: string; quantity: number }[];
    manualDiscountPaisa: number;
    cashPaisa: number;
    cardPaisa: number;
    mobilePaisa: number;
    isOffline: boolean;
    needsApproval: boolean;
  }): { ok: boolean; message: string } {
    const s = this.langSvc.t().states;
    return {
      ok: false,
      message: `${s.comingSoonTitle} — ${s.comingSoonDesc}`,
    };
  }

  syncOfflineQueue(): void {
    this.backendPendingToast('/pos/offline-sync');
  }

  decideApproval(_id: string, _decision: 'APPROVED' | 'REJECTED'): void {
    this.backendPendingToast('/approvals');
  }

  createStockAdj(_sku: string, _qtyDelta: number, _reason: string): void {
    this.backendPendingToast('/inventory/adjustments');
  }

  advanceCod(_id: string, _action: 'HANDOVER' | 'RECONCILE'): void {
    this.backendPendingToast('/delivery/cod');
  }

  toggleSettlementDispute(_id: string, _reason?: string): void {
    this.backendPendingToast('/finance/settlements');
  }
}
