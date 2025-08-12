import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  {
    path: 'signup',
    loadComponent: () => import('./features/signup/signup/signup.component').then(m => m.SignupComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'otp',
    loadComponent: () => import('./features/otp/otp/otp.component').then(m => m.OtpComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'set-password',
    loadComponent: () => import('./features/set-password/set-password/set-password.component').then(m => m.SetPasswordComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home/home.component').then(m => m.HomeComponent),
    canActivate: [authGuard]
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }
];
