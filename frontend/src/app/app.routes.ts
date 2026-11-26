import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'restaurants',
    loadComponent: () =>
      import('./pages/restaurants/restaurants.component').then((m) => m.RestaurantsComponent),
  },
  {
    path: 'restaurants/:id',
    loadComponent: () =>
      import('./pages/restaurant-details/restaurant-details.component').then(
        (m) => m.RestaurantDetailsComponent
      ),
  },
  {
    path: 'cart',
    loadComponent: () => import('./pages/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'my-orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/my-orders/my-orders.component').then((m) => m.MyOrdersComponent),
  },
  {
    path: 'restaurant-dashboard',
    canActivate: [authGuard, roleGuard(['restaurateur', 'admin'])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./restaurant-dashboard/dashboard/restaurant-dashboard.component').then(
            (m) => m.RestaurantDashboardComponent
          ),
      },
      {
        path: 'manage-dishes',
        loadComponent: () =>
          import('./restaurant-dashboard/manage-dishes/manage-dishes.component').then(
            (m) => m.ManageDishesComponent
          ),
      },
      {
        path: 'manage-orders',
        loadComponent: () =>
          import('./restaurant-dashboard/manage-orders/manage-orders.component').then(
            (m) => m.ManageOrdersComponent
          ),
      },
    ],
  },
  {
    path: 'admin-dashboard',
    canActivate: [authGuard, roleGuard(['admin'])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./admin-dashboard/statistics/admin-statistics.component').then(
            (m) => m.AdminStatisticsComponent
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./admin-dashboard/users/admin-users.component').then(
            (m) => m.AdminUsersComponent
          ),
      },
      {
        path: 'restaurants',
        loadComponent: () =>
          import('./admin-dashboard/restaurants/admin-restaurants.component').then(
            (m) => m.AdminRestaurantsComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./admin-dashboard/categories/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
