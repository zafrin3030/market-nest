import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { staffGuard } from './core/guards/staff.guard';
import { MainShellComponent } from './layouts/main-shell/main-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: MainShellComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/storefront/storefront.component').then(
            (m) => m.StorefrontComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories-page.component').then(
            (m) => m.CategoriesPageComponent
          ),
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./features/about/about-page.component').then(
            (m) => m.AboutPageComponent
          ),
      },
      {
        path: 'shop',
        data: { mode: 'shop' },
        loadComponent: () =>
          import('./features/catalog/shop-catalog.component').then(
            (m) => m.ShopCatalogComponent
          ),
      },
      {
        path: 'vendors',
        data: { mode: 'vendors' },
        loadComponent: () =>
          import('./features/catalog/shop-catalog.component').then(
            (m) => m.ShopCatalogComponent
          ),
      },
      {
        path: 'wishlist',
        loadComponent: () =>
          import('./features/wishlist/wishlist.component').then(
            (m) => m.WishlistComponent
          ),
      },
      {
        path: 'orders',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./features/orders/order-tracking.component').then(
            (m) => m.OrderTrackingComponent
          ),
      },
      {
        path: 'workspace',
        canActivate: [staffGuard],
        loadComponent: () =>
          import('./features/workspace/workspace.component').then(
            (m) => m.WorkspaceComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
