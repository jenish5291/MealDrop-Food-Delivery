
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import axios from 'axios';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-login-popup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-popup">
      <!-- Notification Container -->
      <div class="notification-container">
        @for (notification of notifications; track notification.id) {
          <div class="notification" [class]="'notification-' + notification.type">
            <span>{{ notification.message }}</span>
          </div>
        }
      </div>

      <form class="login-popup-container" (submit)="onLogin($event)">
        <div class="login-popup-title">
          <h2>{{ currentState }}</h2>
          <img src="assets/cross_icon.png" alt="" (click)="close.emit()" />
        </div>
        <div class="login-popup-inputs">
          @if (currentState === 'Sign Up') {
            <input name="name" [(ngModel)]="data.name" type="text" placeholder="Your name" required />
          }
          <input name="email" [(ngModel)]="data.email" type="email" placeholder="Your email" required />
          <div class="password-input-wrapper">
            <input 
              name="password" 
              [(ngModel)]="data.password" 
              [type]="showPassword ? 'text' : 'password'" 
              placeholder="Password" 
              required 
            />
            <span class="password-toggle" (click)="togglePassword()">
              @if (showPassword) {
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              }
            </span>
          </div>
        </div>
        <button type="submit">{{ currentState === 'Sign Up' ? 'Create account' : 'Login' }}</button>
        <div class="login-popup-condition">
          <input type="checkbox" required />
          <p>By continuing, I agree to the terms of use & privacy policy</p>
        </div>
        @if (currentState === 'Login') {
          <p>Create a new account? <span (click)="switchToSignUp()">Click here</span></p>
        } @else {
          <p>Already have an account? <span (click)="switchToLogin()">Login here</span></p>
        }
      </form>
    </div>
  `,
  styles: [`
    .login-popup {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 350px;
    }
    .notification {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 15px 25px;
      border-radius: 10px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease-out;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    .notification-success {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }
    .notification-error {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }
    .notification-info {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }
    .login-popup-container {
      background: white;
      padding: 50px;
      border-radius: 15px;
      width: 480px;
      max-width: 90%;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    .login-popup-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    .login-popup-title h2 {
      font-size: 32px;
      color: #333;
      font-weight: 600;
    }
    .login-popup-title img {
      cursor: pointer;
      width: 24px;
      transition: transform 0.2s;
    }
    .login-popup-title img:hover {
      transform: scale(1.1);
    }
    .login-popup-inputs {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .login-popup-inputs input {
      padding: 16px 20px;
      border: 2px solid #ddd;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.3s, box-shadow 0.3s;
    }
    .login-popup-inputs input:focus {
      outline: none;
      border-color: #ff6347;
      box-shadow: 0 0 0 3px rgba(255,99,71,0.1);
    }
    .password-input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .password-input-wrapper input {
      width: 100%;
      padding-right: 50px;
    }
    .password-toggle {
      position: absolute;
      right: 15px;
      cursor: pointer;
      width: 24px;
      height: 24px;
      opacity: 0.6;
      transition: opacity 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      background: none;
      border: none;
      padding: 0;
      color: #666;
    }
    .password-toggle:hover {
      opacity: 1;
    }
    .password-toggle svg {
      width: 20px;
      height: 20px;
    }
    button {
      width: 100%;
      padding: 18px;
      background: #ff6347;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 20px;
      font-weight: 600;
      margin-top: 25px;
      cursor: pointer;
      transition: background 0.3s, transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 15px rgba(255,99,71,0.3);
    }
    button:hover {
      background: #e5533d;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(255,99,71,0.4);
    }
    button:active {
      transform: translateY(0);
    }
    .login-popup-condition {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 18px;
      font-size: 14px;
      color: #666;
    }
    .login-popup-condition input {
      width: auto;
      width: 18px;
      height: 18px;
      cursor: pointer;
    }
    .login-popup-container > p {
      margin-top: 25px;
      font-size: 16px;
      color: #666;
      text-align: center;
    }
    .login-popup-container > p span {
      color: #ff6347;
      cursor: pointer;
      font-weight: 600;
      transition: color 0.2s;
    }
    .login-popup-container > p span:hover {
      color: #e5533d;
      text-decoration: underline;
    }
  `]
})
export class LoginPopupComponent {
  @Output() close = new EventEmitter<void>();
  currentState = 'Login';
  registrationSuccess = false;
  showPassword = false;
  notifications: Array<{id: number, message: string, type: 'success' | 'error' | 'info'}> = [];
  private notificationId = 0;
  data = {
    name: '',
    email: '',
    password: ''
  };

  constructor(private storeService: StoreService) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const id = ++this.notificationId;
    this.notifications.push({ id, message, type });
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      this.removeNotification(id);
    }, 4000);
  }

  removeNotification(id: number): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  switchToSignUp(): void {
    this.currentState = 'Sign Up';
    this.registrationSuccess = false;
  }

  switchToLogin(): void {
    this.currentState = 'Login';
    this.registrationSuccess = false;
  }

  async onLogin(event: Event): Promise<void> {
    event.preventDefault();
    let newUrl = this.storeService['url'];
    if (this.currentState === 'Login') {
      newUrl += '/api/user/login';
    } else {
      newUrl += '/api/user/register';
    }

    try {
      const response = await axios.post(newUrl, this.data);
      console.log('Response:', response.data);
      
      if (response.data.success) {
        if (this.currentState === 'Sign Up') {
          // Registration successful - switch to login mode
          console.log('Registration successful! Switching to login...');
          this.showNotification('Account created successfully! Please login.', 'success');
          this.currentState = 'Login';
          this.data.password = ''; // Clear password but keep email
        } else {
          // Login successful
          console.log('Login successful! Setting token and closing...');
          this.showNotification('Login successful!', 'success');
          this.storeService.setToken(response.data.token);
          localStorage.setItem('token', response.data.token);
          this.data.password = ''; // Clear sensitive data
          setTimeout(() => {
            this.close.emit();
          }, 1000);
        }
      } else {
        console.log('Server returned error:', response.data.message);
        // Check if user doesn't exist, redirect to register
        if (response.data.message === 'User does not exist') {
          this.showNotification("User doesn't exist. Please register first.", 'error');
          setTimeout(() => {
            this.currentState = 'Sign Up';
            this.registrationSuccess = false;
          }, 2000);
        } 
        // Check if user already exists during registration
        else if (response.data.message && response.data.message.includes('already exists')) {
          this.showNotification('User already exists with this email. Please login.', 'error');
          setTimeout(() => {
            this.currentState = 'Login';
            this.registrationSuccess = false;
            this.data.name = ''; // Clear name field
            this.data.password = ''; // Clear password
          }, 2000);
        }
        else {
          this.showNotification(response.data.message, 'error');
        }
      }
    } catch (error: any) {
      console.error('Axios error:', error.response?.data || error.message);
      this.showNotification(error.response?.data?.message || 'An error occurred. Please try again.', 'error');
    }
  }
}

