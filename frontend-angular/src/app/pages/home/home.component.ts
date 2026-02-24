import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { FoodDisplayComponent } from '../../components/food-display/food-display.component';
// import { AppDownloadComponent } from '../../components/app-download/app-download.component';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, HeaderComponent, FoodDisplayComponent, RouterLink],
  template: `
    <div>
      <!-- Header with Overlay -->
      <app-header></app-header>
      
      <!-- Innovative Promo Banner Section (Below Header) -->
      <div class="promo-banner">
        <div class="promo-content">
          <div class="promo-badge">🔥 Limited Time Offer</div>
          <h2>Get <span class="discount">20% OFF</span> on Your First Order</h2>
          <p>Use code: <strong>SAVE20</strong> - Fresh food delivered to your doorstep!</p>
          <a routerLink="/menu" class="promo-btn">Order Now →</a>
        </div>
        <div class="promo-decoration">
          <div class="food-icon icon-1">🍕</div>
          <div class="food-icon icon-2">🍔</div>
          <div class="food-icon icon-3">🥗</div>
        </div>
      </div>
      
      <!-- Trust Stats Section (Below Header) -->
      <div class="stats-section">
        <div class="stat-item">
          <span class="stat-number">30+</span>
          <span class="stat-label">Restaurants</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-number">10k+</span>
          <span class="stat-label">Happy Customers</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-number">30min</span>
          <span class="stat-label">Fast Delivery</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-number">4.8★</span>
          <span class="stat-label">Customer Rating</span>
        </div>
      </div>
      
      <app-food-display [category]="category"></app-food-display>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    /* Innovative Promo Banner */
    .promo-banner {
      background: linear-gradient(135deg, #ff6b6b 0%, #ffa502 50%, #ff6348 100%);
      padding: 35px 40px;
      margin: 30px 20px 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      overflow: hidden;
      border-radius: 20px;
    }
    
    .promo-banner::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      animation: shimmer 3s infinite linear;
    }
    
    @keyframes shimmer {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .promo-content {
      position: relative;
      z-index: 2;
      max-width: 500px;
    }
    
    .promo-badge {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      padding: 6px 12px;
      border-radius: 15px;
      color: white;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 10px;
      backdrop-filter: blur(5px);
    }
    
    .promo-content h2 {
      font-size: 32px;
      color: white;
      margin-bottom: 10px;
      font-weight: 700;
      line-height: 1.2;
    }
    
    .discount {
      background: #fff;
      color: #ff6347;
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 28px;
    }
    
    .promo-content p {
      color: rgba(255,255,255,0.95);
      font-size: 15px;
      margin-bottom: 18px;
      line-height: 1.5;
    }
    
    .promo-content strong {
      background: rgba(0,0,0,0.2);
      padding: 4px 10px;
      border-radius: 4px;
      letter-spacing: 1px;
    }
    
    .promo-btn {
      display: inline-block;
      background: white;
      color: #ff6347;
      padding: 12px 28px;
      border-radius: 25px;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    }
    
    .promo-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.25);
    }
    
    .promo-decoration {
      position: relative;
      width: 220px;
      height: 150px;
    }
    
    .food-icon {
      position: absolute;
      font-size: 45px;
      animation: float 3s ease-in-out infinite;
      filter: drop-shadow(0 8px 15px rgba(0,0,0,0.2));
    }
    
    .icon-1 {
      top: 0;
      right: 15px;
      animation-delay: 0s;
    }
    
    .icon-2 {
      top: 45px;
      right: 75px;
      animation-delay: 0.5s;
    }
    
    .icon-3 {
      top: 75px;
      right: 0;
      animation-delay: 1s;
    }
    
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-12px); }
    }
    
    /* Trust Stats Section */
    .stats-section {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 25px 40px;
      background: white;
      box-shadow: 0 -5px 20px rgba(0,0,0,0.05);
      margin: 0 20px;
      border-radius: 0 0 20px 20px;
    }
    
    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 25px;
    }
    
    .stat-number {
      font-size: 26px;
      font-weight: 700;
      color: #ff6347;
      margin-bottom: 4px;
    }
    
    .stat-label {
      font-size: 12px;
      color: #666;
      font-weight: 500;
    }
    
    .stat-divider {
      width: 1px;
      height: 40px;
      background: #e0e0e0;
    }
    
    /* Responsive */
    @media (max-width: 1024px) {
      .promo-banner {
        padding: 30px 30px;
      }
      .promo-content h2 {
        font-size: 26px;
      }
      .discount {
        font-size: 22px;
      }
      .promo-decoration {
        width: 160px;
        height: 120px;
      }
      .food-icon {
        font-size: 35px;
      }
    }
    
    @media (max-width: 768px) {
      .promo-banner {
        flex-direction: column;
        text-align: center;
        padding: 30px 20px;
        margin: 20px 15px 0 15px;
      }
      .promo-content {
        max-width: 100%;
      }
      .promo-content h2 {
        font-size: 22px;
      }
      .discount {
        font-size: 20px;
      }
      .promo-content p {
        font-size: 14px;
      }
      .promo-decoration {
        display: none;
      }
      .stats-section {
        flex-wrap: wrap;
        padding: 20px 15px;
        margin: 0 15px;
        gap: 15px;
      }
      .stat-divider {
        display: none;
      }
      .stat-item {
        padding: 0 12px;
      }
      .stat-number {
        font-size: 20px;
      }
      .stat-label {
        font-size: 11px;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  category = 'All';

  constructor(
    private storeService: StoreService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Refresh food list from backend to get latest updates
    this.storeService.refreshFoodList();
    
    // Handle search query parameter from URL
    this.route.queryParams.subscribe(params => {
      const searchTerm = params['search'];
      if (searchTerm) {
        this.storeService.setSearchTerm(searchTerm);
      } else {
        // Clear search when no search param
        this.storeService.setSearchTerm('');
      }
    });
  }

  setCategory = (cat: string): void => {
    this.category = cat === this.category ? 'All' : cat;
  };
}

