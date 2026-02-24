import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <!-- Admin Profile Section -->
      <div class="admin-profile">
        <div class="profile-image">
          <img src="assets/manager.png" alt="Manager" />
        </div>
        <div class="profile-info">
          <h3>Admin</h3>
          <p>Administrator</p>
        </div>
      </div>
      
      <div class="sidebar-options">
        <a routerLink="/dashboard" routerLinkActive="active" class="sidebar-option">
          <img src="assets/dashboard.png" alt="" />
          <p>Dashboard</p>
        </a>
        <a routerLink="/add" routerLinkActive="active" class="sidebar-option">
          <img src="assets/add.png" alt="" />
          <p>Add Items</p>
        </a>
        <a routerLink="/list" routerLinkActive="active" class="sidebar-option">
          <img src="assets/menu copy.png" alt="" />
          <p>Listed Items</p>
        </a>
        <a routerLink="/orders" routerLinkActive="active" class="sidebar-option">
          <img src="assets/shopping-cart copy.png" alt="" />
          <p>Orders</p>
        </a>
        <a routerLink="/list-orders" routerLinkActive="active" class="sidebar-option">
          <img src="assets/users.png" alt="" />
          <p>List Users</p>
        </a>
        
        <!-- Logout Button -->
        <button class="sidebar-option logout-btn" (click)="logout()">
          <img src="assets/logout copy.png" alt="" />
          <p>Logout</p>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      min-height: calc(100vh - 70px);
      background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
      padding: 25px 20px;
      display: flex;
      flex-direction: column;
      box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
    }
    
    /* Admin Profile Section */
    .admin-profile {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 20px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      margin-bottom: 30px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }
    
    .admin-profile:hover {
      background: rgba(255, 255, 255, 0.12);
      transform: translateY(-2px);
    }
    
    .profile-image {
      width: 55px;
      height: 55px;
      border-radius: 50%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #ff6b6b, #ffa502);
      border: 3px solid rgba(255, 255, 255, 0.2);
    }
    
    .profile-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .profile-info h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: #fff;
      letter-spacing: 0.5px;
    }
    
    .profile-info p {
      margin: 5px 0 0;
      font-size: 12px;
      color: #a0a0a0;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .sidebar-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    
    .sidebar-option {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      background: transparent;
      border-radius: 12px;
      cursor: pointer;
      text-decoration: none;
      color: #b0b0b0;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
      width: 100%;
      font-size: 14px;
      font-weight: 500;
      position: relative;
      overflow: hidden;
    }
    
    .sidebar-option::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      height: 100%;
      width: 4px;
      background: #ff6b6b;
      border-radius: 0 4px 4px 0;
      transform: scaleY(0);
      transition: transform 0.3s ease;
    }
    
    .sidebar-option:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      padding-left: 22px;
    }
    
    .sidebar-option:hover::before {
      transform: scaleY(1);
    }
    
    .sidebar-option.active {
      background: linear-gradient(135deg, #ff6b6b 0%, #ffa502 100%);
      color: white;
      font-weight: 600;
      box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
    }
    
    .sidebar-option.active::before {
      transform: scaleY(0);
    }
    
    .sidebar-option img {
      width: 24px;
      height: 24px;
      object-fit: contain;
      filter: brightness(0) invert(1);
      opacity: 0.8;
      transition: all 0.3s ease;
    }
    
    .sidebar-option:hover img,
    .sidebar-option.active img {
      opacity: 1;
      transform: scale(1.1);
    }
    
    .sidebar-option p {
      font-size: 14px;
      font-weight: 500;
      margin: 0;
      white-space: nowrap;
    }
    
    .logout-btn {
      margin-top: 15px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .logout-btn:hover {
      background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%) !important;
      color: white !important;
      box-shadow: 0 4px 15px rgba(255, 71, 87, 0.4);
      border-color: transparent;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .sidebar {
        width: 70px;
        padding: 20px 10px;
      }
      
      .admin-profile {
        padding: 10px;
        justify-content: center;
      }
      
      .profile-info {
        display: none;
      }
      
      .sidebar-option {
        justify-content: center;
        padding: 12px;
      }
      
      .sidebar-option p {
        display: none;
      }
      
      .sidebar-option:hover,
      .sidebar-option.active {
        padding: 12px;
      }
    }
  `]
})
export class SidebarComponent {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  logout(): void {
    this.authService.logout();
  }
}

