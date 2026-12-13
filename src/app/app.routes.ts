import { Routes } from '@angular/router';
import { HomeComponent as Home } from './pages/home/home';
import {  Admin } from './pages/admin/admin';
import { AdminOrder } from './pages/admin-order/admin-order';
import { AdminAnalytics } from './pages/admin-analytics/admin-analytics';
import { AdminLogin } from './pages/admin-login/admin-login';
import { AdminInventory } from './pages/admin-inventory/admin-inventory';
import { adminAuthGuard } from './auth/auth.guard';
import { adminGuestGuard } from './auth/guest.guard';

export const routes: Routes = [
   
    {path: '', component: Home},
    { path: 'admin/login', component: AdminLogin, canActivate: [adminGuestGuard] },
    { path: 'admin', component: Admin, canActivate: [adminAuthGuard] },
    { path: 'admin/order/:id', component: AdminOrder, canActivate: [adminAuthGuard] },
    { path: 'admin/analytics', component: AdminAnalytics, canActivate: [adminAuthGuard] },
    { path: 'admin/inventory', component: AdminInventory, canActivate: [adminAuthGuard] },
    {
  path: 'product/:id',
  loadComponent: () =>
    import('./pages/product-details/product-details')
      .then(m => m.ProductDetails)
}
];
