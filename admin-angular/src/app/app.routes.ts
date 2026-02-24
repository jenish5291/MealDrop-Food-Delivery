import { Routes } from '@angular/router';
import { AddComponent } from './pages/add/add.component';
import { ListComponent } from './pages/list/list.component';
import { OrdersComponent } from './pages/orders/orders.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LoginComponent } from './pages/login/login.component';
import { ListOrdersComponent } from './pages/list-orders/list-orders.component';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';

const authGuard = () => {
  const authService = inject(AuthService);
  if (authService.isLoggedIn()) {
    return true;
  }
  return '/login';
};

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'add', 
    component: AddComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'list', 
    component: ListComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'orders',
    component: OrdersComponent,
    canActivate: [authGuard]
  },
  { 
    path: 'list-orders',
    component: ListOrdersComponent,
    canActivate: [authGuard]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];

