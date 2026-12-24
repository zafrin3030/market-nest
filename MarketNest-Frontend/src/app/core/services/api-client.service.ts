import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import type {
  AuthUser,
  Business,
  BusinessApplication,
  CustomerOrder,
  Product,
} from '../models/domain';

/**
 * HttpClient-ready service structured for future Spring Boot backend integration.
 * Currently MarketStateService serves local demo data when API_CONFIG.useDemoData is true.
 */
@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.baseUrl;

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}/products`);
  }

  getBusinesses(): Observable<Business[]> {
    return this.http.get<Business[]>(`${this.baseUrl}/businesses`);
  }

  getOrders(): Observable<CustomerOrder[]> {
    return this.http.get<CustomerOrder[]>(`${this.baseUrl}/orders`);
  }

  createOrder(payload: Partial<CustomerOrder>): Observable<CustomerOrder> {
    return this.http.post<CustomerOrder>(`${this.baseUrl}/orders`, payload);
  }

  submitBusinessApplication(payload: {
    businessName: string;
    categoryScope: string;
    licenseNo: string;
    regulated: boolean;
  }): Observable<BusinessApplication> {
    return this.http.post<BusinessApplication>(`${this.baseUrl}/business-applications`, payload);
  }

  login(credentials: { identifier: string; password: string }): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.baseUrl}/auth/login`, credentials);
  }

  registerCustomer(payload: {
    fullName: string;
    email: string;
    mobile: string;
    password: string;
  }): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.baseUrl}/auth/register`, payload);
  }
}
