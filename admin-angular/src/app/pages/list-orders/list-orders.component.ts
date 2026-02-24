import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import axios from 'axios';

interface UserOrder {
  userId: string;
  userEmail: string;
  userName: string;
  date: Date;
  noOfOrders: number;
  completedOrders: number;
  totalAmount: number;
}

@Component({
  selector: 'app-list-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="list-orders-container">
      <div class="list-header">
        <div class="header-left">
          <h2>📋 List Orders</h2>
          <p>User-wise order statistics</p>
        </div>
        <div class="header-right">
          <div class="filter-buttons">
            <button 
              class="filter-btn" 
              [class.active]="currentFilter === 'all'"
              (click)="setFilter('all')">
              📋 All ({{ getCountByFilter('all') }})
            </button>
            <button 
              class="filter-btn has-orders" 
              [class.active]="currentFilter === 'withOrders'"
              (click)="setFilter('withOrders')">
              ✅ User With Orders ({{ getCountByFilter('withOrders') }})
            </button>
            <button 
              class="filter-btn no-orders" 
              [class.active]="currentFilter === 'withoutOrders'"
              (click)="setFilter('withoutOrders')">
              ❌ User Without Orders ({{ getCountByFilter('withoutOrders') }})
            </button>
          </div>
        </div>
      </div>
      
      @if (filteredUserOrdersList.length > 0) {
        <div class="summary-cards">
          <div class="summary-card total-users">
            <div class="card-icon">👥</div>
            <div class="card-content">
              <span class="card-label">Total Users</span>
              <span class="card-value">{{ filteredUserOrdersList.length }}</span>
            </div>
          </div>
          <div class="summary-card total-orders">
            <div class="card-icon">🛒</div>
            <div class="card-content">
              <span class="card-label">Total Orders</span>
              <span class="card-value">{{ getTotalOrders() }}</span>
            </div>
          </div>
          <div class="summary-card completed-orders">
            <div class="card-icon">✅</div>
            <div class="card-content">
              <span class="card-label">Completed Orders</span>
              <span class="card-value">{{ getCompletedOrders() }}</span>
            </div>
          </div>
          <div class="summary-card total-amount">
            <div class="card-icon">💰</div>
            <div class="card-content">
              <span class="card-label">Total Amount</span>
              <span class="card-value">\${{ getTotalAmount().toFixed(2) }}</span>
            </div>
          </div>
        </div>
      }
      
      <div class="table-wrapper">
        <table class="orders-table">
          <thead>
            <tr>
              <th class="th-sr">#</th>
              <th class="th-name">User Name</th>
              <th class="th-email">Email</th>
              <th class="th-orders">No. of Orders</th>
              <th class="th-amount">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            @for (order of filteredUserOrdersList; track order.userId; let i = $index) {
              <tr class="data-row" [class.even]="i % 2 === 0" [class.no-orders-row]="order.noOfOrders === 0">
                <td class="td-sr">
                  <span class="sr-number">{{ i + 1 }}</span>
                </td>
                <td class="td-name">
                  <div class="user-info">
                    <div class="user-avatar" [class.no-orders-avatar]="order.noOfOrders === 0">{{ getInitials(order.userName) }}</div>
                    <span class="user-name">{{ order.userName }}</span>
                  </div>
                </td>
                <td class="td-email">
                  <span class="email-text">{{ order.userEmail || 'N/A' }}</span>
                </td>
                <td class="td-orders">
                  <div class="orders-info">
                    <span class="orders-count" [class.no-orders-count]="order.noOfOrders === 0">{{ order.noOfOrders }}</span>
                    @if (order.noOfOrders === 0) {
                      <span class="no-order-badge">No Orders</span>
                    }
                    @if (order.completedOrders > 0) {
                      <span class="completed-badge">{{ order.completedOrders }} completed</span>
                    }
                  </div>
                </td>
                <td class="td-amount">
                  <span class="amount-text">\${{ order.totalAmount.toFixed(2) }}</span>
                </td>
              </tr>
            }
          </tbody>
        </table>
        
        @if (filteredUserOrdersList.length === 0) {
          <div class="no-data">
            <div class="no-data-icon">📦</div>
            <p>No users found</p>
            <span>Try changing the filter option</span>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .list-orders-container {
      padding: 30px 50px;
      flex: 1;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: calc(100vh - 70px);
      max-width: 100%;
      width: 100%;
      width: 1720px;
      box-sizing: border-box;
      position: relative;
      overflow: hidden;
    }
    
    /* Animated background pattern */
    .list-orders-container::before {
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
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header-left h2 {
      font-size: 32px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 8px 0;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .header-left h2::before {
      content: '📋';
      font-size: 28px;
    }
    
    .header-left p {
      color: #a0aec0;
      font-size: 15px;
      margin: 0;
      font-weight: 400;
    }
    
    .header-right {
      display: flex;
      align-items: center;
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
    
    .filter-container {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .filter-container label {
      color: #a0aec0;
      font-size: 14px;
      font-weight: 500;
    }
    
    .filter-select {
      padding: 10px 16px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      outline: none;
    }
    
    .filter-select:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(255, 255, 255, 0.3);
    }
    
    .filter-select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.3);
    }
    
    .filter-select option {
      background: #1a1a2e;
      color: #ffffff;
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
    
    .orders-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .orders-table thead {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
    }
    
    .orders-table th {
      padding: 20px 15px;
      text-align: left;
      font-weight: 600;
      color: white;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 1px;
      border: none;
    }
    
    .th-sr { width: 60px; text-align: center; }
    .th-name { min-width: 180px; }
    .th-email { min-width: 200px; }
    .th-orders { width: 150px; text-align: center; margin-right: 100px;}
    .th-amount { width: 150px; text-align: right; margin-left: 100px; }
    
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
    
    .data-row.no-orders-row {
      background: rgba(255, 193, 7, 0.08);
    }
    
    .data-row.no-orders-row:hover {
      background: rgba(255, 193, 7, 0.15);
    }
    
    .data-row.no-orders-row.even {
      background: rgba(255, 193, 7, 0.05);
    }
    
    .data-row.no-orders-row.even:hover {
      background: rgba(255, 193, 7, 0.15);
    }
    
    .data-row td {
      padding: 18px 15px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      vertical-align: middle;
    }
    
    .td-sr {
      text-align: center;
    }
    
    .sr-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 50%;
      font-weight: 600;
      font-size: 13px;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    
    .user-avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 15px;
      box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4);
    }
    
    .user-avatar.no-orders-avatar {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      box-shadow: 0 4px 15px rgba(255, 193, 7, 0.4);
    }
    
    .user-name {
      font-weight: 600;
      color: #ffffff;
      font-size: 15px;
    }
    
    .email-text {
      color: #a0aec0;
      font-size: 14px;
    }
    
    .date-text {
      color: #a0aec0;
      font-size: 14px;
    }
    
    .orders-info {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    
    .orders-count {
      font-weight: 700;
      font-size: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .orders-count.no-orders-count {
      background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .no-order-badge {
      font-size: 11px;
      color: #ffc107;
      background: rgba(255, 193, 7, 0.15);
      padding: 4px 10px;
      border-radius: 20px;
      font-weight: 600;
    }
    
    .completed-badge {
      font-size: 11px;
      color: #10b981;
      background: rgba(16, 185, 129, 0.15);
      padding: 4px 10px;
      border-radius: 20px;
      font-weight: 600;
    }
    
    .amount-text {
      font-weight: 700;
      font-size: 18px;
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .no-data {
      text-align: center;
      padding: 80px 20px;
    }
    
    .no-data-icon {
      font-size: 70px;
      margin-bottom: 20px;
      animation: bounce 2s ease-in-out infinite;
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    
    .no-data p {
      font-size: 20px;
      color: #ffffff;
      margin: 0 0 10px 0;
      font-weight: 600;
    }
    
    .no-data span {
      color: #718096;
      font-size: 14px;
    }
    
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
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
    
    .summary-card.total-users .card-value { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.total-users .card-icon { font-size: 38px; }
    
    .summary-card.total-orders .card-value { 
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.total-orders .card-icon { font-size: 38px; }
    
    .summary-card.completed-orders .card-value { 
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.completed-orders .card-icon { font-size: 38px; }
    
    .summary-card.total-amount .card-value { 
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .summary-card.total-amount .card-icon { font-size: 38px; }
    
    @media (max-width: 1200px) {
      .list-orders-container {
        padding: 20px;
      }
      .summary-cards {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 768px) {
      .summary-cards {
        grid-template-columns: 1fr;
      }
      .orders-table {
        font-size: 13px;
      }
      .th-email { min-width: 150px; }
      .th-date { width: 130px; }
      .list-header h2 {
        font-size: 24px;
      }
      .card-value {
        font-size: 22px;
      }
    }
  `]
})
export class ListOrdersComponent implements OnInit, OnDestroy {
  userOrdersList: UserOrder[] = [];
  filteredUserOrdersList: UserOrder[] = [];
  url = 'http://localhost:4000';
  filterOption: 'all' | 'withOrders' | 'withoutOrders' = 'all';
  currentFilter: 'all' | 'withOrders' | 'withoutOrders' = 'all';
  private pollingInterval: any;
  private POLLING_INTERVAL = 5000; // Poll every 5 seconds

  ngOnInit(): void {
    this.fetchData();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    this.pollingInterval = setInterval(() => {
      this.fetchData();
    }, this.POLLING_INTERVAL);
  }

  private stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  async fetchData(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/order/list-by-user`);
      
      if (response.data.success) {
        this.userOrdersList = response.data.data;
        this.applyFilter();
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  applyFilter(): void {
    if (this.filterOption === 'all') {
      this.filteredUserOrdersList = [...this.userOrdersList];
    } else if (this.filterOption === 'withOrders') {
      this.filteredUserOrdersList = this.userOrdersList.filter(user => user.noOfOrders > 0);
    } else if (this.filterOption === 'withoutOrders') {
      this.filteredUserOrdersList = this.userOrdersList.filter(user => user.noOfOrders === 0);
    }
  }

  setFilter(filter: 'all' | 'withOrders' | 'withoutOrders'): void {
    this.currentFilter = filter;
    this.filterOption = filter;
    this.applyFilter();
  }

  getCountByFilter(filter: 'all' | 'withOrders' | 'withoutOrders'): number {
    switch (filter) {
      case 'withOrders':
        return this.userOrdersList.filter(user => user.noOfOrders > 0).length;
      case 'withoutOrders':
        return this.userOrdersList.filter(user => user.noOfOrders === 0).length;
      default:
        return this.userOrdersList.length;
    }
  }

  getInitials(name: string): string {
    if (!name || name === 'Unknown User') return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  formatDate(date: Date | string): string {
    if (!date) return 'N/A';
    const dateObj = new Date(date);
    return dateObj.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  getTotalOrders(): number {
    return this.userOrdersList.reduce((sum, order) => sum + order.noOfOrders, 0);
  }

  getCompletedOrders(): number {
    return this.userOrdersList.reduce((sum, order) => sum + order.completedOrders, 0);
  }

  getTotalAmount(): number {
    return this.userOrdersList.reduce((sum, order) => sum + order.totalAmount, 0);
  }
}

