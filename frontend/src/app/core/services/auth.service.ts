import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, RegisterPayload, User, UserRole } from '../models';

const TOKEN_KEY = 'fx_token';
const USER_KEY = 'fx_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  private readonly _token = signal<string | null>(this.readStorage(TOKEN_KEY));
  private readonly _user = signal<User | null>(this.readUserStorage());

  readonly token = this._token.asReadonly();
  readonly currentUser = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token() && !!this._user());
  readonly userRole = computed<UserRole | null>(() => this._user()?.role ?? null);

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/register`, payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  getProfile(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/users/profile`).pipe(
      tap((res) => {
        if (res.user) {
          this._user.set(res.user);
          this.writeStorage(USER_KEY, JSON.stringify(res.user));
        }
      })
    );
  }

  updateProfile(data: { nom: string; prenom: string; telephone: string }): Observable<{ user: User; message: string }> {
    return this.http.put<{ user: User; message: string }>(`${this.apiUrl}/users/profile`, data).pipe(
      tap((res) => {
        if (res.user) {
          this._user.set(res.user);
          this.writeStorage(USER_KEY, JSON.stringify(res.user));
        }
      })
    );
  }

  changePassword(data: { currentPassword: string; newPassword: string; confirmation: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/users/password`, data);
  }

  logout(redirect = true): void {
    this._token.set(null);
    this._user.set(null);
    this.removeStorage(TOKEN_KEY);
    this.removeStorage(USER_KEY);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  defaultRouteForRole(role?: UserRole | null): string {
    switch (role ?? this.userRole()) {
      case 'admin':
        return '/admin-dashboard';
      case 'restaurateur':
        return '/restaurant-dashboard';
      default:
        return '/restaurants';
    }
  }

  private persistSession(res: AuthResponse): void {
    this._token.set(res.token);
    this._user.set(res.user);
    this.writeStorage(TOKEN_KEY, res.token);
    this.writeStorage(USER_KEY, JSON.stringify(res.user));
  }

  private readStorage(key: string): string | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private readUserStorage(): User | null {
    const raw = this.readStorage(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }

  private removeStorage(key: string): void {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }
}
