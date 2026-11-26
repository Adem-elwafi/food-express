import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('persists token and user on login and computes role route', () => {
    let loggedUserRole = '';
    service.login('ahmed@foodexpress.tn', 'Password123!').subscribe((res) => {
      loggedUserRole = res.user.role;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      token: 'jwt-123',
      user: {
        _id: 'u1',
        nom: 'Ali',
        prenom: 'Ahmed',
        email: 'ahmed@foodexpress.tn',
        telephone: '22123456',
        role: 'client',
        isActive: true,
      },
    });

    expect(loggedUserRole).toBe('client');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.token()).toBe('jwt-123');
    expect(service.defaultRouteForRole('restaurateur')).toBe('/restaurant-dashboard');
    expect(service.defaultRouteForRole('admin')).toBe('/admin-dashboard');
    expect(service.defaultRouteForRole('client')).toBe('/restaurants');
  });

  it('clears session and navigates to /login on logout', () => {
    localStorage.setItem('fx_token', 'tok');
    const spy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    service.logout(true);
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('fx_token')).toBeNull();
    expect(spy).toHaveBeenCalledWith(['/login']);
  });
});
