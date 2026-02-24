import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import axios from 'axios';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private url = 'http://localhost:4000';
  private isLoggedInKey = 'adminIsLoggedIn';
  private adminDataKey = 'adminData';

  // Observable for login state
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private router: Router) {
    // Initialize from localStorage
    this.checkLoginState();
  }

  // Check and update login state
  private checkLoginState(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      const loggedIn = localStorage.getItem(this.isLoggedInKey) === 'true';
      this.isLoggedInSubject.next(loggedIn);
    }
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return this.isLoggedInSubject.value;
  }

  // Get admin data
  getAdminData(): any {
    if (typeof window !== 'undefined' && window.localStorage) {
      const data = localStorage.getItem(this.adminDataKey);
      return data ? JSON.parse(data) : null;
    }
    return null;
  }

  // Login function
  async login(email: string, password: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await axios.post(`${this.url}/api/admin/login`, {
        email,
        password
      });

      if (response.data.success) {
        // Store login state in localStorage
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(this.isLoggedInKey, 'true');
          localStorage.setItem(this.adminDataKey, JSON.stringify(response.data.admin));
        }
        // Update the observable
        this.isLoggedInSubject.next(true);
        return { success: true, message: 'Login successful' };
      } else {
        return { success: false, message: response.data.message || 'Invalid credentials' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  }

  // Logout function
  logout(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(this.isLoggedInKey);
      localStorage.removeItem(this.adminDataKey);
    }
    // Update the observable
    this.isLoggedInSubject.next(false);
    // Navigate to login page
    this.router.navigate(['/login']);
  }
}

