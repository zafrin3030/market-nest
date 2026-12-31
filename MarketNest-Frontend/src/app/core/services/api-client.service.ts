import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import type {
  AuthUser,
  BusinessApplication,
  BusinessDto,
  CategoryTreeNode,
  CustomerOrder,
  ProductCategoryDto,
  ProductDto,
} from '../models/domain';

export type LoadStatus = 'idle' | 'loading' | 'loaded' | 'empty' | 'error';

export interface ApiEnvelope<T> {
  success?: boolean;
  code?: string;
  message?: string;
  data?: T;
}

export interface PageEnvelope<T> {
  items?: T[];
  content?: T[];
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
  hasNext?: boolean;
}

export type BackendCategory = ProductCategoryDto;

/** Auth response payload returned by `/api/v1/auth/login` or `/api/v1/auth/register`. */
export interface BackendAuthResponse {
  tokenType?: string;
  accessToken: string;
  expiresInSeconds?: number;
  user: AuthUser;
}

/**
 * Real HTTP client for the MarketNest Spring Boot backend (`http://localhost:8080/api/v1`).
 * Maps strictly to real backend DTOs (`BusinessDto`, `ProductCategoryDto`, `ProductDto`).
 * Never returns or fabricates fake/demo records — errors propagate honestly to callers.
 *
 * Auth JWT is kept strictly in memory (never stored in localStorage/sessionStorage).
 */
@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.baseUrl;
  private accessToken: string | null = null;

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  private authHeaders(): HttpHeaders {
    return this.accessToken
      ? new HttpHeaders({ Authorization: `Bearer ${this.accessToken}` })
      : new HttpHeaders();
  }

  private unwrapData<T>(res: ApiEnvelope<T> | T): T {
    if (res && typeof res === 'object' && 'data' in res && (res as ApiEnvelope<T>).data !== undefined) {
      return (res as ApiEnvelope<T>).data as T;
    }
    return res as T;
  }

  private unwrapList<T>(res: ApiEnvelope<PageEnvelope<T> | T[]> | PageEnvelope<T> | T[]): T[] {
    const payload = this.unwrapData<PageEnvelope<T> | T[]>(res);
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.items)) return payload.items;
    if (payload && Array.isArray(payload.content)) return payload.content;
    return [];
  }

  private mapBusiness(raw: Partial<BusinessDto>): BusinessDto {
    return {
      id: raw.id ?? 0,
      name: raw.name ?? '',
      description: raw.description ?? null,
      logoUrl: raw.logoUrl ?? null,
      approvalStatus: raw.approvalStatus ?? null,
      businessStatus: raw.businessStatus ?? null,
      currencyCode: raw.currencyCode ?? null,
      approvedByUserId: raw.approvedByUserId ?? null,
      jurisdictionId: raw.jurisdictionId ?? null,
      createdAt: raw.createdAt ?? null,
      updatedAt: raw.updatedAt ?? null,
      deletedAt: raw.deletedAt ?? null,
    };
  }

  private mapCategory(raw: Partial<ProductCategoryDto> | null | undefined): ProductCategoryDto {
    const r = raw ?? {};
    return {
      id: r.id ?? 0,
      parentId: r.parentId ?? null,
      name: r.name ?? '',
      slug: r.slug ?? '',
      sortOrder: typeof r.sortOrder === 'number' ? r.sortOrder : null,
      active: typeof r.active === 'boolean' ? r.active : null,
      imageUrl: r.imageUrl ?? null,
      deletedAt: r.deletedAt ?? null,
    };
  }

  private mapCategoryTreeNode(raw: Partial<CategoryTreeNode> | null | undefined): CategoryTreeNode {
    const r = raw ?? {};
    const rawChildren = Array.isArray(r.children) ? r.children : [];
    return {
      id: r.id ?? 0,
      name: r.name ?? '',
      slug: r.slug ?? '',
      parentId: r.parentId ?? null,
      sortOrder: typeof r.sortOrder === 'number' ? r.sortOrder : null,
      active: typeof r.active === 'boolean' ? r.active : null,
      children: rawChildren.map((child) => this.mapCategoryTreeNode(child)),
    };
  }

  private mapProduct(raw: Partial<ProductDto>): ProductDto {
    return {
      id: raw.id ?? 0,
      businessId: raw.businessId ?? 0,
      categoryId: raw.categoryId ?? 0,
      subcategoryId: raw.subcategoryId ?? null,
      brandId: raw.brandId ?? null,
      unitOfMeasureId: raw.unitOfMeasureId ?? null,
      productTypeId: raw.productTypeId ?? null,
      taxClassId: raw.taxClassId ?? null,
      name: raw.name ?? '',
      slug: raw.slug ?? '',
      description: raw.description ?? null,
      status: raw.status ?? null,
      visible: typeof raw.visible === 'boolean' ? raw.visible : null,
      inventoryTrackingMode: raw.inventoryTrackingMode ?? null,
      complianceStatus: raw.complianceStatus ?? null,
      createdAt: raw.createdAt ?? null,
      updatedAt: raw.updatedAt ?? null,
      deletedAt: raw.deletedAt ?? null,
    };
  }

  // --- Public Marketplace APIs (step-by-step backend rollout) ---

  getBusinesses(params?: {
    search?: string;
    promoted?: boolean;
    page?: number;
    size?: number;
    sortField?: string;
  }): Observable<BusinessDto[]> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.promoted !== undefined) httpParams = httpParams.set('promoted', String(params.promoted));
    if (params?.page !== undefined) httpParams = httpParams.set('page', String(params.page));
    if (params?.size !== undefined) httpParams = httpParams.set('size', String(params.size));
    if (params?.sortField) httpParams = httpParams.set('sortField', params.sortField);

    return this.http
      .get<ApiEnvelope<PageEnvelope<BusinessDto> | BusinessDto[]> | BusinessDto[]>(
        `${this.baseUrl}${API_CONFIG.endpoints.businesses}`,
        { params: httpParams }
      )
      .pipe(map((res) => this.unwrapList<BusinessDto>(res).map((item) => this.mapBusiness(item))));
  }

  getCategories(params?: {
    search?: string;
    page?: number;
    size?: number;
    sortField?: string;
  }): Observable<ProductCategoryDto[]> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.page !== undefined) httpParams = httpParams.set('page', String(params.page));
    if (params?.size !== undefined) httpParams = httpParams.set('size', String(params.size));
    if (params?.sortField) httpParams = httpParams.set('sortField', params.sortField);

    const options = httpParams.keys().length > 0 ? { params: httpParams } : {};

    return this.http
      .get<ProductCategoryDto[] | ApiEnvelope<PageEnvelope<ProductCategoryDto> | ProductCategoryDto[]> | PageEnvelope<ProductCategoryDto> | null>(
        `${this.baseUrl}${API_CONFIG.endpoints.categories}`,
        options
      )
      .pipe(
        map((res) => {
          if (!res) return [];
          const list = Array.isArray(res) ? res : this.unwrapList<ProductCategoryDto>(res);
          return list.map((item) => this.mapCategory(item));
        })
      );
  }

  getCategoryTree(): Observable<CategoryTreeNode[]> {
    return this.http
      .get<CategoryTreeNode[] | ApiEnvelope<CategoryTreeNode[]> | null>(
        `${this.baseUrl}${API_CONFIG.endpoints.categories}/tree`
      )
      .pipe(
        map((res) => {
          if (!res) return [];
          const list = Array.isArray(res) ? res : this.unwrapList<CategoryTreeNode>(res);
          return list.map((node) => this.mapCategoryTreeNode(node));
        })
      );
  }

  getProducts(params?: {
    search?: string;
    category?: string;
    categoryId?: number;
    businessId?: number;
    visible?: boolean;
    bestSelling?: boolean;
    bestDeal?: boolean;
    sortField?: string;
    page?: number;
    size?: number;
  }): Observable<ProductDto[]> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.category && params.category !== 'all') httpParams = httpParams.set('category', params.category);
    if (params?.categoryId !== undefined) httpParams = httpParams.set('categoryId', String(params.categoryId));
    if (params?.businessId !== undefined) httpParams = httpParams.set('businessId', String(params.businessId));
    if (params?.visible !== undefined) httpParams = httpParams.set('visible', String(params.visible));
    if (params?.bestSelling !== undefined) httpParams = httpParams.set('bestSelling', String(params.bestSelling));
    if (params?.bestDeal !== undefined) httpParams = httpParams.set('bestDeal', String(params.bestDeal));
    if (params?.sortField) httpParams = httpParams.set('sortField', params.sortField);
    if (params?.page !== undefined) httpParams = httpParams.set('page', String(params.page));
    if (params?.size !== undefined) httpParams = httpParams.set('size', String(params.size));

    return this.http
      .get<ApiEnvelope<PageEnvelope<ProductDto> | ProductDto[]> | ProductDto[]>(
        `${this.baseUrl}${API_CONFIG.endpoints.products}`,
        { params: httpParams }
      )
      .pipe(map((res) => this.unwrapList<ProductDto>(res).map((item) => this.mapProduct(item))));
  }

  getProductDetail(id: number): Observable<ProductDto> {
    return this.http
      .get<ApiEnvelope<ProductDto> | ProductDto>(
        `${this.baseUrl}${API_CONFIG.endpoints.products}/${id}`
      )
      .pipe(map((res) => this.mapProduct(this.unwrapData<ProductDto>(res))));
  }

  // --- Customer Auth APIs ---

  login(credentials: { identifier: string; password: string }): Observable<BackendAuthResponse> {
    return this.http
      .post<ApiEnvelope<BackendAuthResponse> | BackendAuthResponse>(
        `${this.baseUrl}${API_CONFIG.endpoints.authLogin}`,
        credentials
      )
      .pipe(map((res) => this.unwrapData<BackendAuthResponse>(res)));
  }

  registerCustomer(payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }): Observable<BackendAuthResponse> {
    return this.http
      .post<ApiEnvelope<BackendAuthResponse> | BackendAuthResponse>(
        `${this.baseUrl}${API_CONFIG.endpoints.authRegister}`,
        payload
      )
      .pipe(map((res) => this.unwrapData<BackendAuthResponse>(res)));
  }

  requestOtp(payload: { identifier: string; purpose: 'REGISTER_VERIFY' | 'LOGIN_2FA' | 'PASSWORD_RESET' }): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${API_CONFIG.endpoints.authOtpRequest}`, payload);
  }

  verifyOtp(payload: { identifier: string; purpose: 'REGISTER_VERIFY' | 'LOGIN_2FA' | 'PASSWORD_RESET'; code: string }): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${API_CONFIG.endpoints.authOtpVerify}`, payload);
  }

  getMe(): Observable<AuthUser> {
    return this.http
      .get<ApiEnvelope<AuthUser> | AuthUser>(
        `${this.baseUrl}${API_CONFIG.endpoints.authMe}`,
        { headers: this.authHeaders() }
      )
      .pipe(map((res) => this.unwrapData<AuthUser>(res)));
  }

  // --- Authenticated Customer Wishlist & Cart APIs ---

  getWishlist(): Observable<unknown[]> {
    return this.http
      .get<ApiEnvelope<unknown[]> | unknown[]>(
        `${this.baseUrl}${API_CONFIG.endpoints.wishlist}`,
        { headers: this.authHeaders() }
      )
      .pipe(map((res) => this.unwrapList<unknown>(res)));
  }

  addWishlistItem(productSlug: string): Observable<unknown> {
    return this.http.post(
      `${this.baseUrl}${API_CONFIG.endpoints.wishlist}/${encodeURIComponent(productSlug)}`,
      {},
      { headers: this.authHeaders() }
    );
  }

  removeWishlistItem(productSlug: string): Observable<unknown> {
    return this.http.delete(
      `${this.baseUrl}${API_CONFIG.endpoints.wishlist}/${encodeURIComponent(productSlug)}`,
      { headers: this.authHeaders() }
    );
  }

  // --- Apply for Business (Authenticated Customer Only) ---

  submitBusinessApplication(payload: {
    businessName: string;
    categoryScope: string;
    licenseNo: string;
    regulated: boolean;
  }): Observable<BusinessApplication> {
    return this.http
      .post<ApiEnvelope<BusinessApplication> | BusinessApplication>(
        `${this.baseUrl}${API_CONFIG.endpoints.businessApplications}`,
        payload,
        { headers: this.authHeaders() }
      )
      .pipe(map((res) => this.unwrapData<BusinessApplication>(res)));
  }

  // --- Future Order API ---

  createOrder(payload: Partial<CustomerOrder>): Observable<CustomerOrder> {
    return this.http
      .post<ApiEnvelope<CustomerOrder> | CustomerOrder>(
        `${this.baseUrl}/orders`,
        payload,
        { headers: this.authHeaders() }
      )
      .pipe(map((res) => this.unwrapData<CustomerOrder>(res)));
  }
}
