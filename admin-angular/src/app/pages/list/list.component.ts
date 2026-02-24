import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import axios from 'axios';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

interface FoodStats {
  _id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  totalBookings: number;
  totalEarning: number;
}

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, ConfirmDialogComponent],
  template: `
    <div class="list-container">
      <!-- Confirm Dialog -->
      <app-confirm-dialog
        [isVisible]="showConfirmDialog"
        [title]="confirmDialogTitle"
        [message]="confirmDialogMessage"
        [subtitle]="confirmDialogSubtitle"
        [confirmText]="confirmDialogConfirmText"
        [cancelText]="confirmDialogCancelText"
        [type]="confirmDialogType"
        (confirmed)="confirmDelete()"
        (cancelled)="cancelDelete()"
      ></app-confirm-dialog>
      
<div class="list-header">
        <div class="header-content">
          <div>
            <h2>📊 Food Statistics</h2>
            <p>Track your food items performance</p>
          </div>
          <div class="filter-buttons">
            <button 
              class="filter-btn" 
              [class.active]="currentFilter === 'all'"
              (click)="setFilter('all')">
              📋 All ({{ getCountByFilter('all') }})
            </button>
            <button 
              class="filter-btn no-orders" 
              [class.active]="currentFilter === 'noOrders'"
              (click)="setFilter('noOrders')">
              ❌ No Orders ({{ getCountByFilter('noOrders') }})
            </button>
            <button 
              class="filter-btn has-orders" 
              [class.active]="currentFilter === 'hasOrders'"
              (click)="setFilter('hasOrders')">
              ✅ Has Orders ({{ getCountByFilter('hasOrders') }})
            </button>
          </div>
        </div>
      </div>
      
@if (filteredFoodStatsList.length > 0) {
        <div class="summary-cards">
          <div class="summary-card total">
            <div class="card-icon">📦</div>
            <div class="card-content">
              <span class="card-label">Showing</span>
              <span class="card-value">{{ filteredFoodStatsList.length }}</span>
            </div>
          </div>
          <div class="summary-card bookings">
            <div class="card-icon">🛒</div>
            <div class="card-content">
              <span class="card-label">Total Orders</span>
              <span class="card-value">{{ getTotalBookings() }}</span>
            </div>
          </div>
          <div class="summary-card earning">
            <div class="card-icon">💰</div>
            <div class="card-content">
              <span class="card-label">Total Amount</span>
              <span class="card-value">\${{ getTotalEarnings().toFixed(2) }}</span>
            </div>
          </div>
        </div>
      }
      
      <div class="table-wrapper">
        <table class="stats-table">
          <thead>
            <tr>
              <th class="th-image">Image</th>
              <th class="th-name">Food Name</th>
              <th class="th-category">Category</th>
              <th class="th-price">Price</th>
              <th class="th-bookings">Total Orders</th>
              <th class="th-earning">Total Amount</th>
              <th class="th-action">Action</th>
            </tr>
          </thead>
          <tbody>
            @for (item of filteredFoodStatsList; track item._id; let i = $index) {
              <tr class="data-row" [class.even]="i % 2 === 0">
                <td class="td-image">
                  <img [src]="getImageUrl(item.image)" alt="" />
                </td>
                <td class="td-name">
                  <span class="food-name">{{ item.name }}</span>
                </td>
                <td class="td-category">
                  <span class="category-badge">{{ item.category }}</span>
                </td>
                <td class="td-price">
                  <span class="price-amount">\${{ item.price.toFixed(2) }}</span>
                </td>
                <td class="td-bookings">
                  <div class="booking-info">
                    <span class="booking-count">{{ item.totalBookings }}</span>
                    <div class="booking-bar">
                      <div class="booking-fill" [style.width.%]="getBookingPercent(item.totalBookings)"></div>
                    </div>
                  </div>
                </td>
                <td class="td-earning">
                  <span class="earning-amount">\${{ item.totalEarning.toFixed(2) }}</span>
                </td>
                <td class="td-action">
                  <button class="delete-btn" (click)="deleteFood(item)" title="Delete Food">
                    <img src="assets/trash-bin.png" alt="Delete" />
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
        
@if (filteredFoodStatsList.length === 0) {
          <div class="no-data">
            <div class="no-data-icon">🍽️</div>
            @if (currentFilter === 'noOrders') {
              <p>No foods without orders</p>
              <span>All foods have at least one order</span>
            } @else if (currentFilter === 'hasOrders') {
              <p>No foods with orders</p>
              <span>None of the foods have been ordered yet</span>
            } @else {
              <p>No food items found</p>
              <span>Add some food items to see statistics</span>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .list-container {
      padding: 30px 50px;
      flex: 1;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: calc(100vh - 70px);
      width: 1720px;
      box-sizing: border-box;
      position: relative;
      overflow: hidden;
    }
    
    /* Animated background pattern */
    .list-container::before {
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
    
.list-header {
      margin-bottom: 25px;
      position: relative;
      z-index: 1;
    }
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 20px;
    }
    
    .filter-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    
    .filter-btn {
      padding: 12px 20px;
      border: none;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.1);
      color: #a0aec0;
      border: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    }
    
    .filter-btn:hover {
      background: rgba(255, 255, 255, 0.15);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
    
    .filter-btn.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-color: transparent;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    
    .filter-btn.no-orders.active {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4);
    }
    
    .filter-btn.has-orders.active {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
    }
    
    .list-header h2 {
      font-size: 32px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 8px 0;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .list-header h2::before {
      content: '📊';
      font-size: 28px;
    }
    
    .list-header p {
      color: #a0aec0;
      font-size: 15px;
      margin: 0;
    }
    
    .table-wrapper {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
      z-index: 1;
    }
    
    .stats-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .stats-table thead {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
    }
    
    .stats-table th {
      padding: 20px 15px;
      text-align: left;
      font-weight: 600;
      color: white;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .th-image { width: 100px; }
    .th-name { min-width: 180px; }
    .th-category { width: 130px; }
    .th-price { width: 100px; }
    .th-bookings { width: 150px; }
    .th-earning { width: 150px; }
    
    .data-row {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .data-row:hover {
      background: rgba(102, 126, 234, 0.15);
      transform: scale(1.01);
    }
    
    .data-row.even {
      background: rgba(255, 255, 255, 0.02);
    }
    
    .data-row.even:hover {
      background: rgba(102, 126, 234, 0.15);
    }
    
    .data-row td {
      padding: 18px 15px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      vertical-align: middle;
    }
    
    .td-image img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      transition: transform 0.3s ease;
      border: 2px solid rgba(255,255,255,0.1);
    }
    
    .td-image img:hover {
      transform: scale(1.1);
    }
    
    .food-name {
      font-weight: 600;
      color: #ffffff;
      font-size: 16px;
    }
    
    .category-badge {
      display: inline-block;
      padding: 6px 14px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.2) 100%);
      color: #10b981;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    
    .price-amount {
      font-weight: 700;
      font-size: 16px;
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .booking-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .booking-count {
      font-weight: 700;
      font-size: 18px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      min-width: 40px;
    }
    
    .booking-bar {
      flex: 1;
      height: 8px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      overflow: hidden;
      max-width: 100px;
    }
    
    .booking-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      border-radius: 4px;
      transition: width 0.5s ease;
    }
    
    .earning-amount {
      font-weight: 700;
      font-size: 18px;
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .no-data {
      text-align: center;
      padding: 60px 20px;
    }
    
    .no-data-icon {
      font-size: 60px;
      margin-bottom: 15px;
      animation: bounce 2s ease-in-out infinite;
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    
    .no-data p {
      font-size: 18px;
      color: #ffffff;
      margin: 0 0 8px 0;
      font-weight: 600;
    }
    
    .no-data span {
      color: #718096;
      font-size: 14px;
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-bottom: 30px;
      position: relative;
      z-index: 1;
    }
    
    .summary-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      padding: 24px 28px;
      display: flex;
      align-items: center;
      gap: 18px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }
    
    .summary-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      transition: left 0.5s;
    }
    
    .summary-card:hover::before {
      left: 100%;
    }
    
    .summary-card:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
    }
    
    .card-icon {
      font-size: 42px;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));
    }
    
    .card-content {
      display: flex;
      flex-direction: column;
    }
    
    .card-label {
      font-size: 13px;
      color: #a0aec0;
      margin-bottom: 6px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .card-value {
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }
    
    .summary-card.total .card-value { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.total .card-icon { font-size: 38px; }
    
    .summary-card.bookings .card-value { 
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.bookings .card-icon { font-size: 38px; }
    
    .summary-card.earning .card-value { 
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.earning .card-icon { font-size: 38px; }
    
    /* Action column styles */
    .th-action { width: 80px; text-align: center; }
    .td-action { text-align: center; vertical-align: middle; }
    
    .delete-btn {
      background: rgba(244, 67, 54, 0.1);
      border: 1px solid rgba(244, 67, 54, 0.3);
      border-radius: 8px;
      padding: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    
    .delete-btn img {
      width: 22px;
      height: 22px;
      object-fit: contain;
    }
    
    .delete-btn:hover {
      background: rgba(244, 67, 54, 0.2);
      transform: scale(1.1);
      box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3);
    }
    
    .delete-btn:active {
      transform: scale(0.95);
    }
    
    @media (max-width: 1200px) {
      .list-container {
        padding: 20px;
      }
      .th-bookings { width: 130px; }
      .th-price { width: 80px; }
    }
    
    @media (max-width: 768px) {
      .summary-cards {
        grid-template-columns: 1fr;
      }
      .stats-table {
        font-size: 13px;
      }
      .td-image img {
        width: 50px;
        height: 50px;
      }
      .th-image { width: 70px; }
      .th-price { display: none; }
      .td-price { display: none; }
    }
  `]
})
export class ListComponent implements OnInit {
  foodStatsList: FoodStats[] = [];
  filteredFoodStatsList: FoodStats[] = [];
  url = 'http://localhost:4000';
  private maxBookings = 1;
  private totalRevenue = 0;
  private totalOrders = 0;
  
  // Filter state
  currentFilter: 'all' | 'noOrders' | 'hasOrders' = 'all';
  
  // Confirm dialog properties
  showConfirmDialog: boolean = false;
  confirmDialogTitle: string = '';
  confirmDialogMessage: string = '';
  confirmDialogSubtitle: string = '';
  confirmDialogConfirmText: string = 'Confirm';
  confirmDialogCancelText: string = 'Cancel';
  confirmDialogType: 'info' | 'warning' | 'danger' = 'info';
  private itemToDelete: FoodStats | null = null;

  constructor() {}

  ngOnInit(): void {
    this.fetchData();
  }

  async fetchData(): Promise<void> {
    try {
      // Fetch food stats and order statistics in parallel
      const [foodStatsResponse, orderStatsResponse] = await Promise.all([
        axios.get(`${this.url}/api/food/stats`),
        axios.get(`${this.url}/api/order/statistics`)
      ]);
      
if (foodStatsResponse.data.success) {
        this.foodStatsList = foodStatsResponse.data.data;
        this.filteredFoodStatsList = [...this.foodStatsList];
        this.maxBookings = Math.max(...this.foodStatsList.map(f => f.totalBookings), 1);
      }
      
      if (orderStatsResponse.data.success) {
        this.totalRevenue = orderStatsResponse.data.totalRevenue || 0;
        this.totalOrders = orderStatsResponse.data.totalOrders || 0;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  getImageUrl(image: string): string {
    if (image.startsWith('http')) {
      return image;
    }
    return `${this.url}/images/${image}`;
  }

  getBookingPercent(bookings: number): number {
    return (bookings / this.maxBookings) * 100;
  }

  getTotalBookings(): number {
    return this.totalOrders;
  }

  getTotalEarnings(): number {
    return this.totalRevenue;
  }

  deleteFood(item: FoodStats): void {
    // Store the item to delete and show confirmation dialog
    this.itemToDelete = item;
    this.confirmDialogTitle = 'Delete Food Item';
    this.confirmDialogMessage = 'Are you sure you want to delete "' + item.name + '"?';
    this.confirmDialogSubtitle = 'This will also remove this food item from any existing orders.';
    this.confirmDialogConfirmText = 'Delete';
    this.confirmDialogCancelText = 'Cancel';
    this.confirmDialogType = 'danger';
    this.showConfirmDialog = true;
  }

  confirmDelete(): void {
    if (!this.itemToDelete) return;
    
    const item = this.itemToDelete;
    this.showConfirmDialog = false;
    
    // Perform the actual delete
    this.executeDelete(item);
  }

  cancelDelete(): void {
    this.showConfirmDialog = false;
    this.itemToDelete = null;
  }

  private async executeDelete(item: FoodStats): Promise<void> {
    try {
      const response = await axios.post(`${this.url}/api/food/remove`, {
        id: item._id
      });
      
      if (response.data.success) {
        // Remove the item from the local list
        this.foodStatsList = this.foodStatsList.filter(food => food._id !== item._id);
        
        // Recalculate max bookings for the progress bars
        if (this.foodStatsList.length > 0) {
          this.maxBookings = Math.max(...this.foodStatsList.map(f => f.totalBookings), 1);
        } else {
          this.maxBookings = 1;
        }
        
        // Refresh the order statistics
        this.fetchData();
        
        // Show success message using confirm dialog
        this.confirmDialogTitle = 'Success!';
        this.confirmDialogMessage = item.name + ' has been deleted successfully!';
        this.confirmDialogSubtitle = '';
        this.confirmDialogConfirmText = 'OK';
        this.confirmDialogCancelText = '';
        this.confirmDialogType = 'info';
        this.showConfirmDialog = true;
        
        // Reset the dialog after showing success
        setTimeout(() => {
          this.showConfirmDialog = false;
        }, 2000);
      } else {
        this.confirmDialogTitle = 'Error';
        this.confirmDialogMessage = 'Failed to delete food: ' + (response.data.message || 'Unknown error');
        this.confirmDialogSubtitle = '';
        this.confirmDialogConfirmText = 'OK';
        this.confirmDialogCancelText = '';
        this.confirmDialogType = 'warning';
        this.showConfirmDialog = true;
      }
    } catch (error) {
      console.error('Error deleting food:', error);
      this.confirmDialogTitle = 'Error';
      this.confirmDialogMessage = 'Error deleting food. Please try again.';
      this.confirmDialogSubtitle = '';
      this.confirmDialogConfirmText = 'OK';
      this.confirmDialogCancelText = '';
      this.confirmDialogType = 'warning';
      this.showConfirmDialog = true;
} finally {
      this.itemToDelete = null;
    }
  }

  // Filter methods
  setFilter(filter: 'all' | 'noOrders' | 'hasOrders'): void {
    this.currentFilter = filter;
    
    switch (filter) {
      case 'noOrders':
        this.filteredFoodStatsList = this.foodStatsList.filter(food => food.totalBookings === 0);
        break;
      case 'hasOrders':
        this.filteredFoodStatsList = this.foodStatsList.filter(food => food.totalBookings > 0);
        break;
      default:
        this.filteredFoodStatsList = [...this.foodStatsList];
    }
  }

  getCountByFilter(filter: 'all' | 'noOrders' | 'hasOrders'): number {
    switch (filter) {
      case 'noOrders':
        return this.foodStatsList.filter(food => food.totalBookings === 0).length;
      case 'hasOrders':
        return this.foodStatsList.filter(food => food.totalBookings > 0).length;
      default:
        return this.foodStatsList.length;
    }
  }
}

