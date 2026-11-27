import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminStats,
  Category,
  Dish,
  Order,
  OrderStatus,
  PaginatedResponse,
  PaymentMethod,
  Restaurant,
  RestaurateurStats,
  User,
  UserRole,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ── Restaurants ──
  getRestaurants(filters?: {
    search?: string;
    typeCuisine?: string;
    isOpen?: boolean;
    sort?: 'asc' | 'desc';
    page?: number;
    limit?: number;
    all?: boolean;
  }): Observable<PaginatedResponse<Restaurant>> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.typeCuisine && filters.typeCuisine !== 'Tous') {
      params = params.set('typeCuisine', filters.typeCuisine);
    }
    if (filters?.isOpen !== undefined) params = params.set('isOpen', String(filters.isOpen));
    if (filters?.sort) params = params.set('sort', filters.sort);
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    if (filters?.all) params = params.set('all', 'true');
    return this.http.get<PaginatedResponse<Restaurant>>(`${this.base}/restaurants`, { params });
  }

  getMyRestaurants(): Observable<{ data: Restaurant[] }> {
    return this.http.get<{ data: Restaurant[] }>(`${this.base}/restaurants/mine`);
  }

  getRestaurantById(
    id: string
  ): Observable<{ restaurant: Restaurant; categories: Category[]; dishes: Dish[] }> {
    return this.http.get<{ restaurant: Restaurant; categories: Category[]; dishes: Dish[] }>(
      `${this.base}/restaurants/${id}`
    );
  }

  createRestaurant(payload: Partial<Restaurant>): Observable<{ restaurant: Restaurant }> {
    return this.http.post<{ restaurant: Restaurant }>(`${this.base}/restaurants`, payload);
  }

  updateRestaurant(id: string, payload: Partial<Restaurant>): Observable<{ restaurant: Restaurant }> {
    return this.http.put<{ restaurant: Restaurant }>(`${this.base}/restaurants/${id}`, payload);
  }

  deleteRestaurant(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/restaurants/${id}`);
  }

  updateRestaurantStatus(
    id: string,
    payload: { isValidated?: boolean; isSuspended?: boolean }
  ): Observable<{ restaurant: Restaurant }> {
    return this.http.patch<{ restaurant: Restaurant }>(
      `${this.base}/restaurants/${id}/status`,
      payload
    );
  }

  // ── Categories ──
  getCategories(filters?: { type?: 'cuisine' | 'menu'; restaurant?: string }): Observable<{ data: Category[] }> {
    let params = new HttpParams();
    if (filters?.type) params = params.set('type', filters.type);
    if (filters?.restaurant) params = params.set('restaurant', filters.restaurant);
    return this.http.get<{ data: Category[] }>(`${this.base}/categories`, { params });
  }

  createCategory(payload: Partial<Category>): Observable<{ category: Category }> {
    return this.http.post<{ category: Category }>(`${this.base}/categories`, payload);
  }

  updateCategory(id: string, payload: Partial<Category>): Observable<{ category: Category }> {
    return this.http.put<{ category: Category }>(`${this.base}/categories/${id}`, payload);
  }

  deleteCategory(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/categories/${id}`);
  }

  // ── Dishes ──
  getDishes(filters?: {
    restaurant?: string;
    categorie?: string;
    disponible?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Dish>> {
    let params = new HttpParams();
    if (filters?.restaurant) params = params.set('restaurant', filters.restaurant);
    if (filters?.categorie) params = params.set('categorie', filters.categorie);
    if (filters?.disponible !== undefined) params = params.set('disponible', String(filters.disponible));
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.page) params = params.set('page', String(filters.page));
    if (filters?.limit) params = params.set('limit', String(filters.limit));
    return this.http.get<PaginatedResponse<Dish>>(`${this.base}/dishes`, { params });
  }

  createDish(payload: Partial<Dish>): Observable<{ dish: Dish }> {
    return this.http.post<{ dish: Dish }>(`${this.base}/dishes`, payload);
  }

  updateDish(id: string, payload: Partial<Dish>): Observable<{ dish: Dish }> {
    return this.http.put<{ dish: Dish }>(`${this.base}/dishes/${id}`, payload);
  }

  deleteDish(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/dishes/${id}`);
  }

  // ── Orders ──
  createOrder(payload: {
    restaurant: string;
    articles: { plat: string; quantite: number }[];
    adresseLivraison: string;
    modePaiement: PaymentMethod;
    remarque?: string;
  }): Observable<{ order: Order; message: string }> {
    return this.http.post<{ order: Order; message: string }>(`${this.base}/orders`, payload);
  }

  getMyOrders(): Observable<{ data: Order[] }> {
    return this.http.get<{ data: Order[] }>(`${this.base}/orders/my-orders`);
  }

  getRestaurantOrders(statut?: string): Observable<{ data: Order[] }> {
    let params = new HttpParams();
    if (statut && statut !== 'all') params = params.set('statut', statut);
    return this.http.get<{ data: Order[] }>(`${this.base}/orders/restaurant`, { params });
  }

  getRestaurantStats(): Observable<RestaurateurStats> {
    return this.http.get<RestaurateurStats>(`${this.base}/orders/restaurant/stats`);
  }

  updateOrderStatus(id: string, statut: OrderStatus): Observable<{ order: Order; message: string }> {
    return this.http.put<{ order: Order; message: string }>(`${this.base}/orders/${id}/status`, {
      statut,
    });
  }

  // ── Admin ──
  getUsers(search?: string): Observable<{ data: User[] }> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<{ data: User[] }>(`${this.base}/users`, { params });
  }

  toggleUserActive(id: string): Observable<{ user: User; message: string }> {
    return this.http.patch<{ user: User; message: string }>(`${this.base}/users/${id}/toggle`, {});
  }

  updateUserRole(id: string, role: UserRole): Observable<{ user: User; message: string }> {
    return this.http.patch<{ user: User; message: string }>(`${this.base}/users/${id}/role`, {
      role,
    });
  }

  reviewRestaurateurRequest(
    id: string,
    action: 'approve' | 'reject'
  ): Observable<{ user: User; message: string }> {
    return this.http.patch<{ user: User; message: string }>(
      `${this.base}/users/${id}/restaurateur-request`,
      { action }
    );
  }

  // ── Media Upload ──
  uploadImage(dataUrl: string, filename: string): Observable<{ url: string; path: string }> {
    return this.http.post<{ url: string; path: string }>(`${this.base}/upload`, {
      dataUrl,
      filename,
    });
  }

  getAdminStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.base}/admin/stats`);
  }
}
