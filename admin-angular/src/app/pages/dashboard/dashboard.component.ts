import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import axios from 'axios';
import { FoodService } from '../../services/food.service';

interface FoodItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  createdAt?: string;
}

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalUsers: number;
  totalFoods: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <!-- Statistics Cards - Full Width Horizontal -->
      <div class="stats-container">
        <div class="stat-card orders-card">
          <div class="stat-icon">
            <img src="assets/order_icon.png" alt="Orders" />
          </div>
          <div class="stat-info">
            <h3>{{ displayOrders }}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        
        <div class="stat-card revenue-card">
          <div class="stat-icon">
            <img src="assets/revenue.png" alt="Revenue" />
          </div>
          <div class="stat-info">
            <h3>\${{ formattedRevenue }}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        
        <div class="stat-card users-card">
          <div class="stat-icon">
            <img src="assets/group.png" alt="Users" />
          </div>
          <div class="stat-info">
            <h3>{{ displayUsers }}</h3>
            <p>Total Users</p>
          </div>
        </div>
        
        <div class="stat-card foods-card">
          <div class="stat-icon">
            <img src="assets/fast-food (1).png" alt="Foods" />
          </div>
          <div class="stat-info">
            <h3>{{ displayFoods }}</h3>
            <p>Total Foods</p>
          </div>
        </div>
      </div>
      
      <!-- Food List Section - Card Grid Layout -->
      <div class="food-list-section">
        <h2>All Foods</h2>
        <div class="food-grid">
          @for (item of getDisplayedFoods(); track item._id; let i = $index) {
            <div class="food-card" [style.animation-delay]="(i * 0.05) + 's'">
              <div class="food-card-image">
                <img [src]="getImageUrl(item.image)" alt="" />
                <button class="edit-btn" (click)="editFood(item)" title="Edit Food">
                  <img src="assets/edit.png" alt="Edit" />
                </button>
              </div>
              <div class="food-card-info">
                <p class="food-name">{{ item.name }}</p>
                <p class="food-category">{{ item.category }}</p>
                <p class="food-price">\${{ item.price }}</p>
              </div>
            </div>
          }
          @if (foodList.length === 0) {
            <p class="no-data">No foods found</p>
          }
        </div>
        @if (foodList.length > 12 && !showAll) {
          <div class="view-all-container">
            <button class="view-all-btn" (click)="showAll = true">View All →</button>
          </div>
        }
        @if (showAll && foodList.length > 12) {
          <div class="view-all-container">
            <button class="view-all-btn" (click)="showAll = false">Show Less ←</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 30px 50px;
      flex: 1;
      width: 1720px;
      box-sizing: border-box;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: calc(100vh - 70px);
      position: relative;
      overflow: hidden;
    }
    
    /* Animated background pattern */
    .dashboard::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px);
      background-size: 30px 30px;
      animation: backgroundMove 20s linear infinite;
    }
    
    @keyframes backgroundMove {
      0% { transform: translate(0, 0); }
      100% { transform: translate(30px, 30px); }
    }
    
    /* Statistics Cards - Full Width Horizontal */
    .stats-container {
      display: flex;
      gap: 25px;
      margin-bottom: 40px;
      width: 100%;
      position: relative;
      z-index: 1;
    }
    
    .stat-card {
      flex: 1;
      display: flex;
      align-items: center;
      padding: 28px;
      border-radius: 20px;
      background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
      backdrop-filter: blur(20px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
      transform: translateY(30px);
      animation: fadeInUp 0.6s ease forwards;
      position: relative;
      overflow: hidden;
    }
    
    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      transition: left 0.5s;
    }
    
    .stat-card:hover::before {
      left: 100%;
    }
    
    .stat-card:nth-child(1), 
    .stat-card:nth-child(2),
    .stat-card:nth-child(3),
    .stat-card:nth-child(4) {
      animation-delay: 0.1s;
    }
    
    .stat-card:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
    }
    
    .orders-card {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
    }
    
    .revenue-card {
      background: linear-gradient(135deg, rgba(240, 147, 251, 0.8) 0%, rgba(245, 87, 108, 0.8) 100%);
    }
    
    .users-card {
      background: linear-gradient(135deg, rgba(79, 172, 254, 0.8) 0%, rgba(0, 242, 254, 0.8) 100%);
    }
    
    .foods-card {
      background: linear-gradient(135deg, rgba(250, 112, 154, 0.8) 0%, rgba(254, 225, 64, 0.8) 100%);
    }
    
    .stat-icon {
      width: 65px;
      height: 65px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 22px;
      transition: transform 0.3s ease;
    }
    
    .stat-card:hover .stat-icon {
      transform: scale(1.1) rotate(5deg);
    }
    
    .stat-icon img {
      width: 32px;
      height: 32px;
      filter: brightness(0) invert(1);
    }
    
    .stat-info h3 {
      font-size: 32px;
      font-weight: 700;
      margin: 0 0 5px 0;
      color: #ffffff;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
      transition: transform 0.3s ease;
    }
    
    .stat-card:hover .stat-info h3 {
      transform: scale(1.05);
    }
    
    .stat-info p {
      font-size: 15px;
      margin: 0;
      opacity: 0.95;
      font-weight: 500;
      color:rgb(243, 246, 249);
    }
    
    /* Food List Section - Card Grid Layout */
    .food-list-section {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.1);
      width: 100%;
      box-sizing: border-box;
      opacity: 0;
      transform: translateY(30px);
      animation: fadeInUp 0.6s ease 0.1s forwards;
      position: relative;
      z-index: 1;
    }
    
    .food-list-section h2 {
      font-size: 26px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 25px;
      padding-bottom: 15px;
      border-bottom: 2px solid rgba(255, 255, 255, 0.1);
    }
    
    .view-all-container {
      display: flex;
      justify-content: center;
      margin-top: 30px;
    }
    
    .view-all-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 14px 35px;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      text-transform: uppercase;
      letter-spacing: 1px;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      position: relative;
      overflow: hidden;
    }
    
    .view-all-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      transition: left 0.5s;
    }
    
    .view-all-btn:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
    }
    
    .view-all-btn:hover::before {
      left: 100%;
    }
    
    .food-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30px;
    }
    
    .food-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%);
      backdrop-filter: blur(10px);
      border-radius: 18px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.1);
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
      transform: translateY(20px);
      animation: fadeInUp 0.5s ease forwards;
    }
    
    .food-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 15px 40px rgba(102, 126, 234, 0.3);
    }
    
    .food-card-image {
      position: relative;
      overflow: hidden;
    }
    
    .food-card-image img {
      width: 100%;
      height: 200px;
      object-fit: cover;
      transition: transform 0.4s ease;
    }
    
    .food-card:hover .food-card-image img {
      transform: scale(1.1);
    }
    
    .edit-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(255, 255, 255, 0.9);
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      opacity: 0;
      transform: scale(0.8);
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    .edit-btn img {
      width: 20px;
      height: 20px;
      object-fit: contain;
    }
    
    .food-card:hover .edit-btn {
      opacity: 1;
      transform: scale(1);
    }
    
    .edit-btn:hover {
      background: #667eea;
      transform: scale(1.1) !important;
    }
    
    .edit-btn:hover img {
      filter: brightness(0) invert(1);
    }
    
    .food-card-info {
      padding: 18px;
    }
    
    .food-name {
      font-weight: 700;
      font-size: 17px;
      color: #ffffff;
      margin: 0 0 8px 0;
    }
    
    .food-category {
      color: #a0aec0;
      font-size: 13px;
      margin: 0 0 12px 0;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .food-price {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-weight: 800;
      font-size: 20px;
      margin: 0;
    }
    
    .no-data {
      grid-column: 1 / -1;
      text-align: center;
      padding: 40px;
      color: #a0aec0;
      font-size: 16px;
    }
    
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @keyframes scaleIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    
    @media (max-width: 1200px) {
      .food-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    
    @media (max-width: 900px) {
      .stats-container {
        flex-direction: column;
      }
      .food-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 600px) {
      .dashboard {
        padding: 20px;
      }
      .food-grid {
        grid-template-columns: 1fr;
      }
      .stat-card {
        padding: 20px;
      }
      .stat-info h3 {
        font-size: 26px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  foodList: FoodItem[] = [];
  stats: DashboardStats = {
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    totalFoods: 0
  };
  
  // Display values for animation
  displayOrders = 0;
  displayRevenue = 0;
  displayUsers = 0;
  displayFoods = 0;
  
  showAll = false;
  url = 'http://localhost:4000';

  constructor(
    private foodService: FoodService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchData();
  }

  // Animated counter function
  animateValue(start: number, end: number, duration: number, callback: (value: number) => void): void {
    const range = end - start;
    const startTime = performance.now();
    
    const update = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(start + (range * easeOutQuart));
      
      callback(current);
      
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };
    
    requestAnimationFrame(update);
  }

  // Update display values with animation
  updateDisplayValues(): void {
    // Animate orders count (1.5s duration)
    this.animateValue(0, this.stats.totalOrders, 1500, (val) => {
      this.displayOrders = val;
    });
    
    // Animate revenue count (1.5s duration)
    this.animateValue(0, this.stats.totalRevenue, 1500, (val) => {
      this.displayRevenue = val;
    });
    
    // Animate users count (1.5s duration)
    this.animateValue(0, this.stats.totalUsers, 1500, (val) => {
      this.displayUsers = val;
    });
    
    // Animate foods count (1.5s duration)
    this.animateValue(0, this.stats.totalFoods, 1500, (val) => {
      this.displayFoods = val;
    });
  }

  // Getter for formatted revenue
  get formattedRevenue(): string {
    return this.displayRevenue.toFixed(2);
  }

  getDisplayedFoods(): FoodItem[] {
    if (this.showAll) {
      return this.foodList;
    }
    return this.foodList.slice(0, 12);
  }

  async fetchData(): Promise<void> {
    await Promise.all([
      this.fetchOrderStats(),
      this.fetchUserCount(),
      this.fetchFoodList()
    ]);
    
    // Trigger the counting animation after all stats are loaded
    this.updateDisplayValues();
  }

  async fetchOrderStats(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/order/statistics`);
      if (response.data.success) {
        this.stats.totalOrders = response.data.totalOrders || 0;
        this.stats.totalRevenue = response.data.totalRevenue || 0;
      }
    } catch (error) {
      console.error('Error fetching order stats:', error);
    }
  }

  async fetchUserCount(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/user/count`);
      if (response.data.success) {
        this.stats.totalUsers = response.data.count || 0;
      }
    } catch (error) {
      console.error('Error fetching user count:', error);
    }
  }

  async fetchFoodList(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/food/list`);
      if (response.data.success) {
        // Backend now returns foods sorted by newest first
        this.foodList = response.data.data;
        this.stats.totalFoods = this.foodList.length;
      }
    } catch (error) {
      console.error('Error fetching food list:', error);
    }
  }

  getImageUrl(image: string): string {
    if (image.startsWith('http')) {
      return image;
    }
    return `${this.url}/images/${image}`;
  }

  editFood(item: FoodItem): void {
    this.foodService.setEditingFood(item);
    this.router.navigate(['/add']);
  }
}

