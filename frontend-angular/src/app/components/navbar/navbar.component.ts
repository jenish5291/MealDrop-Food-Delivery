import { Component, EventEmitter, Output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StoreService } from '../../services/store.service';
import { LoginPopupComponent } from '../login-popup/login-popup.component';
import { getImageUrl } from '../../services/store.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LoginPopupComponent],
  template: `
    <div class="navbar">
      <a routerLink="/" class="logo-link">
        <img src="assets/MealDrop.png" alt="" class="logo" />
      </a>
      
      <!-- Main Menu - visible on desktop -->
      <ul class="navbar-menu">
        <a routerLink="/" [class.active]="menu === 'Home'" (click)="setMenu('Home')">Home</a>
        <a routerLink="/menu" [class.active]="menu === 'Menu'" (click)="setMenu('Menu')">Menu</a>
        <a routerLink="/contact" [class.active]="menu === 'Contact'" (click)="setMenu('Contact')">Contact us</a>
        <a (click)="scrollToFooter()" [class.active]="menu === 'About'" class="about-link">About us</a>
      </ul>
      
      <!-- Right side icons - visible on larger screens -->
      <div class="navbar-right">
        <div class="navbar-icons desktop-icons">
          <div class="navbar-heart-icon" (click)="navigateTo('/favourite')">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ff4757" stroke="#ff4757" stroke-width="2"/>
            </svg>
            @if (favouriteCount > 0) {
              <div class="heart-dot">{{ favouriteCount }}</div>
            }
          </div>

          <div class="navbar-cart-icon">
            <a routerLink="/cart">
              <img src="assets/basket_icon.png" alt="" />
            </a>
            <div class="dot" [class.hidden]="getTotalCartAmount() === 0"></div>
          </div>
        
        @if (!token) {
          <button (click)="onLoginClick()" class="sign-in-btn">SIGN IN</button>
        } @else {
        <div class="navbar-profile desktop-profile">
            <img [src]="getProfileImageUrl(userImage)" alt="" (click)="toggleProfileDropdown()" />
            <ul class="nav-profile-dropdown" [class.show]="showProfileDropdown">
              <li class="profile-section" (click)="navigateTo('/profile')">
                <div class="profile-info">
                  <p class="profile-name">{{ userName || 'User' }}</p>
                  <p class="profile-email">{{ userEmail || '' }}</p>
                </div>
              </li>
              <hr />
              <li (click)="navigateTo('/myorders')">
                <img src="assets/bag_icon.png" alt="" /><p>Orders</p>
              </li>
              <hr />
              <li (click)="logout()">
                <img src="assets/logout_icon.png" alt="" /><p>Logout</p>
              </li>
            </ul>
          </div>
        }
        
        <!-- Hamburger menu button -->
        <button class="mobile-menu-btn" (click)="toggleMobileMenu()">
          <span class="hamburger" [class.open]="showMobileMenu"></span>
        </button>
      </div>
    
    <!-- Mobile Menu / Hamburger content -->
    @if (showMobileMenu) {
      <div class="mobile-overlay" (click)="closeMobileMenu()"></div>
      <div class="mobile-menu" [class.mobile-open]="showMobileMenu">
        <div class="mobile-icons-section">
          <div class="mobile-icon-item" (click)="navigateTo('/favourite'); closeMobileMenu()">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ff4757" stroke="#ff4757" stroke-width="2"/>
            </svg>
            <span>Favourites</span>
            @if (favouriteCount > 0) {
              <span class="mobile-badge">{{ favouriteCount }}</span>
            }
          </div>
          <div class="mobile-icon-item" (click)="navigateTo('/cart'); closeMobileMenu()">
            <img src="assets/basket_icon.png" alt="" />
            <span>Cart</span>
            @if (getTotalCartAmount() > 0) {
              <span class="mobile-badge">!</span>
            }
          </div>
        <hr class="mobile-divider" />
        @if (token) {
          <div class="mobile-profile-section" (click)="navigateTo('/profile'); closeMobileMenu()">
            <img [src]="getProfileImageUrl(userImage)" alt="" class="mobile-profile-img" />
            <div class="mobile-profile-info">
              <p class="mobile-profile-name">{{ userName || 'User' }}</p>
              <p class="mobile-profile-email">{{ userEmail || '' }}</p>
            </div>
          </div>
          <div class="mobile-menu-item" (click)="navigateTo('/myorders'); closeMobileMenu()">
            <img src="assets/bag_icon.png" alt="" /><span>My Orders</span>
          </div>
          <div class="mobile-menu-item" (click)="logout(); closeMobileMenu()">
            <img src="assets/logout_icon.png" alt="" /><span>Logout</span>
          </div>
        } @else {
          <button (click)="onLoginClick(); closeMobileMenu()" class="mobile-signin-btn">SIGN IN</button>
        }
        </div>
      </div>
    }
    
    @if (showLogin) {
      <app-login-popup (close)="closeLoginPopup()"></app-login-popup>
    }
  `,
  styles: [`
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 40px; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,0.1); position: relative; z-index: 1000; overflow: visible; }
    .logo-link { display: flex; align-items: center; flex-shrink: 0; }
    .logo { width: 170px; height: auto; }
    .navbar-menu { display: flex; align-items: center; gap: 70px; list-style: none; margin: 0; padding: 0; min-width: 0; }
    .navbar-menu a { text-decoration: none; color: #666; font-weight: 600; font-size: 15px; cursor: pointer; transition: color 0.3s; padding: 8px 0; position: relative; white-space: nowrap; }
    .navbar-menu a::after { content: ''; position: absolute; bottom: 0; left: 0; width: 0; height: 2px; background: #ff6347; transition: width 0.3s; }
    .navbar-menu a:hover::after, .navbar-menu a.active::after { width: 100%; }
    .navbar-menu a:hover, .navbar-menu a.active { color: #ff6347; }
    .navbar-right { display: flex; align-items: center; gap: 15px; overflow: visible; min-width: auto; width: auto; flex-shrink: 0; }
    .navbar-search-container { position: relative; display: flex; align-items: center; }
    .navbar-search-input { padding: 8px 35px 8px 15px; border: 1px solid #ddd; border-radius: 20px; font-size: 13px; outline: none; width: 180px; transition: all 0.3s; }
    .navbar-search-input:focus { border-color: #ff6347; width: 220px; }
    .navbar-search-input::placeholder { color: #999; }
    .navbar-search-icon { position: absolute; right: 10px; width: 16px; cursor: pointer; opacity: 0.7; transition: opacity 0.3s; }
    .navbar-search-icon:hover { opacity: 1; }
    .navbar-icons { display: flex; align-items: center; gap: 23px; }
    .navbar-cart-icon { position: relative; display: flex; align-items: center; }
    .navbar-cart-icon img { width: 22px; cursor: pointer; }
    .navbar-heart-icon { position: relative; cursor: pointer; display: flex; align-items: center; }
    .navbar-heart-icon svg { width: 24px; height: 24px; }
    .heart-dot { position: absolute; min-width: 16px; height: 16px; background: #ff4757; color: white; border-radius: 50%; top: -5px; right: -5px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; }
    .dot { position: absolute; min-width: 7px; height: 7px; background-color: #ff6347; border-radius: 50%; top: -3px; right: -3px; }
    .hidden { display: none; }
    button { background: #ff6347; color: white; padding: 8px 20px; border-radius: 20px; border: none; cursor: pointer; font-weight: 600; font-size: 13px; }
    .sign-in-btn { text-transform: uppercase; letter-spacing: 0.5px; }
    .navbar-profile { position: relative; cursor: pointer; }
    .navbar-profile > img { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
    .nav-profile-dropdown { position: absolute; right: 0; top: 100%; background: white; box-shadow: 0 5px 15px rgba(0,0,0,0.1); border-radius: 8px; padding: 10px; display: none; min-width: 150px; z-index: 100; margin-top: 10px; }
    .nav-profile-dropdown.show { display: block; }
    .nav-profile-dropdown li { display: flex; align-items: center; gap: 8px; padding: 8px; cursor: pointer; color: #666; border-radius: 5px; font-size: 13px; }
    .nav-profile-dropdown li:hover { background: #fff5f5; color: #ff6347; }
    .nav-profile-dropdown li img { width: 16px; }
    hr { border: none; border-top: 1px solid #eee; margin: 8px 0; }
    .profile-section { padding: 8px !important; }
    .profile-info { display: flex; flex-direction: column; }
    .profile-name { font-weight: 600; color: #333; font-size: 12px; }
    .profile-email { font-size: 10px; color: #888; }
    
    /* Hamburger button - always visible on mobile */
    .mobile-menu-btn { display: flex; background-color: #f0f0f0; padding: 8px; box-shadow: none; visibility: visible; opacity: 1; border: none; cursor: pointer; width: 36px; height: 36px; min-width: 36px; flex-shrink: 0; border-radius: 6px; align-items: center; justify-content: center; }
    
    /* Hide hamburger on desktop (above 750px) */
    @media (min-width: 751px) {
      .mobile-menu-btn {
        display: none !important;
      }
    }
    .mobile-menu-btn:hover { background-color: #e0e0e0; }
    .hamburger { display: block; width: 20px; height: 3px; background-color: #333; position: relative; transition: all 0.3s; border-radius: 2px; }
    .hamburger::before, .hamburger::after { content: ''; position: absolute; width: 20px; height: 3px; background-color: #333; transition: all 0.3s; border-radius: 2px; left: 0; }
    .hamburger::before { top: -7px; }
    .hamburger::after { top: 7px; }
    .hamburger.open { background-color: transparent; }
    .hamburger.open::before { top: 0; transform: rotate(45deg); }
    .hamburger.open::after { top: 0; transform: rotate(-45deg); }
    
    /* Mobile Menu */
    .mobile-overlay { display: none; }
    .mobile-menu { display: none; }
    
    /* Desktop icons and profile - hidden on mobile */
    .desktop-icons { display: flex; }
    .desktop-profile { display: block; }
    
    /* Large screens (1200px and above) - increase sizes */
    @media (min-width: 1200px) {
      .navbar { padding: 0px 50px; }
      .logo { width: 190px; }
      .navbar-menu { gap: 60px; }
      .navbar-menu a { font-size: 20px; }
      .navbar-search-input { font-size: 17px; width: 275px; padding: 0px 40px 10px 18px; margin-right: 17px; }
      .navbar-search-input:focus { width: 280px; }
      .navbar-search-icon { width: 18px; right: 12px; margin-right: 20px; }
      .navbar-icons { gap: 35px; }
      .navbar-cart-icon img { width: 35px; }
      .navbar-heart-icon svg { width: 35px; height: 35px; }
      .heart-dot { min-width: 18px; height: 18px; font-size: 11px; top: -6px; right: -6px; }
      .dot { min-width: 9px;  height: 9px; top: -4px; right: -4px; }
      button { font-size: 15px; padding: 10px 24px; }
      .navbar-profile > img { width: 45px; height: 45px; }
      .nav-profile-dropdown { min-width: 180px; padding: 12px; }
      .nav-profile-dropdown li { font-size: 14px; padding: 10px; }
      .profile-name { font-size: 14px; }
      .profile-email { font-size: 12px; }
    }
    
    @media (max-width: 992px) {
      .navbar { padding: 10px 30px; }
      .logo { width: 100px; }
      .navbar-menu { gap: 18px; }
      .navbar-menu a { font-size: 14px; }
      .navbar-search-input { width: 140px; }
      .navbar-search-input:focus { width: 180px; }
    }
    
    @media (max-width: 750px) and (min-width: 651px) {
      .navbar { padding: 10px 20px; }
      .logo { width: 90px; }
      
      /* Show navbar menu items */
      .navbar-menu { display: flex !important; gap: 40px; }
      .navbar-menu a { font-size: 12px; }
      
      /* Hide search bar on tablet */
      .navbar-search-container { display: none !important; }
      
      /* Hide desktop icons - they will be in hamburger */
      .desktop-icons { display: none !important; }
      .desktop-profile { display: none !important; }
      .sign-in-btn { display: none; }
      
      /* Navbar right container */
      .navbar-right { 
        display: flex !important; 
        align-items: center !important; 
        justify-content: flex-end !important; 
        overflow: visible !important; 
        flex-shrink: 0; 
        min-width: 50px !important;
      }
      
      /* Hamburger button */
      .mobile-menu-btn { 
        display: flex !important; 
        visibility: visible !important; 
        opacity: 1 !important; 
        background-color: #f0f0f0 !important;
        width: 36px !important;
        height: 36px !important;
        min-width: 36px !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 6px !important;
        margin-left: 15px;
        flex-shrink: 0;
      }
      .mobile-menu-btn .hamburger { background: #333 !important; width: 20px !important; height: 3px !important; }
      .mobile-menu-btn .hamburger::before, .mobile-menu-btn .hamburger::after { width: 20px !important; height: 3px !important; background: #333 !important; }
      
      /* Show mobile menu */
      .mobile-overlay { display: block; position: fixed; top: 50px; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 998; }
      .mobile-menu { display: block; position: fixed; top: 50px; right: 0; width: 280px; height: calc(100vh - 50px); background: white; z-index: 999; padding: 20px; box-shadow: -5px 0 15px rgba(0,0,0,0.1); transform: translateX(100%); transition: transform 0.3s ease; }
      .mobile-menu.mobile-open { transform: translateX(0); }
      
      /* Add search to mobile menu */
      .mobile-search-section { display: flex; flex-direction: column; padding: 0 0 15px 0; }
      .mobile-search-input { width: 100%; padding: 12px 15px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; outline: none; box-sizing: border-box; }
      .mobile-search-input:focus { border-color: #ff6347; }
      
      .mobile-icons-section { display: flex; flex-direction: column; gap: 15px; }
      .mobile-icon-item { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; border-radius: 8px; transition: background 0.2s; }
      .mobile-icon-item:hover { background: #f5f5f5; }
      .mobile-icon-item img { width: 24px; }
      .mobile-icon-item span { font-weight: 600; color: #333; font-size: 14px; }
      .mobile-badge { background: #ff6347; color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; margin-left: auto; }
      .mobile-divider { border: none; border-top: 1px solid #eee; margin: 15px 0; }
      
      .mobile-profile-section { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; }
      .mobile-profile-img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
      .mobile-profile-name { font-weight: 600; color: #333; font-size: 14px; }
      .mobile-profile-email { font-size: 12px; color: #888; }
      
      .mobile-menu-item { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; border-radius: 8px; }
      .mobile-menu-item:hover { background: #f5f5f5; }
      .mobile-menu-item img { width: 20px; }
      .mobile-menu-item span { font-weight: 500; color: #333; font-size: 13px; }
      
      .mobile-signin-btn { width: 100%; padding: 12px; margin-top: 10px; }
    }
    
    @media (max-width: 650px) {
      .navbar { padding: 10px 20px; position: relative; overflow: visible; }
      .logo { width: 90px; }
      
      /* Hide navbar menu items on small screens */
      .navbar-menu { display: none !important; }
      
      /* Hide search bar on mobile */
      .navbar-search-container { display: none !important; }
      
      /* Hide desktop icons and show hamburger */
      .desktop-icons { display: none !important; }
      .desktop-profile { display: none !important; }
      .sign-in-btn { display: none; }
      
      /* Navbar right container - position absolutely to the right */
      .navbar-right { 
        position: absolute !important;
        right: 10px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        width: 50px !important;
        height: 40px !important;
        min-width: 50px !important;
        background: transparent !important;
        overflow: visible !important;
        z-index: 1002 !important;
      }
      
      /* Hamburger button - absolute position within navbar-right */
      .mobile-menu-btn { 
        display: flex !important; 
        visibility: visible !important; 
        opacity: 1 !important; 
        z-index: 1003 !important; 
        position: absolute !important;
        right: 0 !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        background-color: #f0f0f0 !important;
        width: 40px !important;
        height: 40px !important;
        min-width: 40px !important;
        flex-shrink: 0 !important;
        align-items: center !important;
        justify-content: center !important;
        border-radius: 6px !important;
        cursor: pointer !important;
        border: 2px solid #333 !important;
        padding: 0 !important;
      }
      
      /* Ensure hamburger lines are visible */
      .hamburger {
        display: block !important;
        width: 24px !important;
        height: 3px !important;
        background-color: #333 !important;
        position: absolute !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
      }
      .hamburger::before, .hamburger::after {
        content: '' !important;
        position: absolute !important;
        width: 24px !important;
        height: 3px !important;
        background-color: #333 !important;
        left: 0 !important;
      }
      .hamburger::before { top: -8px !important; }
      .hamburger::after { top: 8px !important; }
      
      /* Show mobile menu */
      .mobile-overlay { display: block; position: fixed; top: 50px; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 998; }
      .mobile-menu { display: block; position: fixed; top: 50px; right: 0; width: 280px; height: calc(100vh - 50px); background: white; z-index: 999; padding: 20px; box-shadow: -5px 0 15px rgba(0,0,0,0.1); transform: translateX(100%); transition: transform 0.3s ease; }
      .mobile-menu.mobile-open { transform: translateX(0); }
      
      /* Add search to mobile menu */
      .mobile-search-section { display: flex; flex-direction: column; padding: 0 0 15px 0; }
      .mobile-search-input { width: 100%; padding: 12px 15px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; outline: none; box-sizing: border-box; }
      .mobile-search-input:focus { border-color: #ff6347; }
      
      .mobile-icons-section { display: flex; flex-direction: column; gap: 15px; }
      .mobile-icon-item { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; border-radius: 8px; transition: background 0.2s; }
      .mobile-icon-item:hover { background: #f5f5f5; }
      .mobile-icon-item img { width: 24px; }
      .mobile-icon-item span { font-weight: 600; color: #333; font-size: 14px; }
      .mobile-badge { background: #ff6347; color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; margin-left: auto; }
      .mobile-divider { border: none; border-top: 1px solid #eee; margin: 15px 0; }
      
      .mobile-profile-section { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; }
      .mobile-profile-img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
      .mobile-profile-name { font-weight: 600; color: #333; font-size: 14px; }
      .mobile-profile-email { font-size: 12px; color: #888; }
      
      .mobile-menu-item { display: flex; align-items: center; gap: 12px; padding: 12px; cursor: pointer; border-radius: 8px; }
      .mobile-menu-item:hover { background: #f5f5f5; }
      .mobile-menu-item img { width: 20px; }
      .mobile-menu-item span { font-weight: 500; color: #333; font-size: 13px; }
      
      .mobile-signin-btn { width: 100%; padding: 12px; margin-top: 10px; }
    }
    
    @media (max-width: 480px) {
      .navbar { padding: 8px 15px; }
      .logo { width: 75px; }
      .navbar-menu { gap: 8px; }
      .navbar-menu a { font-size: 12px; padding: 6px 0; }
      .mobile-menu { width: 100%; }
    }
  `]
})
export class NavbarComponent {
  @Output() loginClick = new EventEmitter<void>();
  menu = 'Home';
  token = '';
  searchTerm = '';
  showLogin = false;
  favouriteCount = 0;
  userName = '';
  userEmail = '';
  userImage = 'assets/profile_icon.png';
  showMobileMenu = false;
  showProfileDropdown = false;

  constructor(private storeService: StoreService, private router: Router) {
    this.storeService.token$.subscribe((token: string) => {
      this.token = token;
      if (token) { this.storeService.fetchUserProfile(); }
    });
    this.storeService.showLoginPopup$.subscribe((show: boolean) => { this.showLogin = show; });
    this.storeService.favouriteItems$.subscribe((items: {[key: string]: number}) => { this.favouriteCount = Object.keys(items).length; });
    this.storeService.user$.subscribe((user) => {
      if (user) {
        this.userName = user.name;
        this.userEmail = user.email;
        this.userImage = user.image || 'assets/profile_icon.png';
      }
    });
    
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      const url = this.router.url;
      if (url === '/') { this.menu = 'Home'; }
      else if (url === '/menu') { this.menu = 'Menu'; }
      else if (url === '/contact') { this.menu = 'Contact'; }
      else { this.menu = ''; }
    });
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    if (window.innerWidth > 750 || window.innerWidth <= 650) { this.showMobileMenu = false; }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const profileElement = document.querySelector('.navbar-profile');
    if (profileElement && !profileElement.contains(target)) {
      this.showProfileDropdown = false;
    }
  }

  toggleMobileMenu(): void { this.showMobileMenu = !this.showMobileMenu; }
  closeMobileMenu(): void { this.showMobileMenu = false; }
  toggleProfileDropdown(): void { this.showProfileDropdown = !this.showProfileDropdown; }
  closeProfileDropdown(): void { this.showProfileDropdown = false; }
  setMenu(menu: string): void { this.menu = menu; }
  
  scrollToFooter(): void {
    this.menu = 'About';
    const footerElement = document.getElementById('footer');
    if (footerElement) { footerElement.scrollIntoView({ behavior: 'smooth' }); }
  }
  
  getTotalCartAmount(): number { return this.storeService.getTotalCartAmount(); }
  onLoginClick(): void { this.showLogin = true; }
  closeLoginPopup(): void { this.showLogin = false; }
  navigateTo(path: string): void { this.router.navigate([path]); }
  logout(): void { this.storeService.logout(); this.router.navigate(['/']); }
  onSearchInput(): void {
    this.storeService.setSearchTerm(this.searchTerm);
  }

  onSearch(): void {
    this.storeService.setSearchTerm(this.searchTerm);
    if (this.searchTerm) { this.router.navigate(['/'], { queryParams: { search: this.searchTerm } }); }
    else { this.router.navigate(['/']); }
  }

  getProfileImageUrl(image: string): string {
    if (!image) return 'assets/profile_icon.png';
    return getImageUrl(image);
  }
}
