import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import axios from 'axios';

interface OrderItem {
  name: string;
  quantity: number;
  image?: string;
  price?: number;
  isDeleted?: boolean;
}

interface Order {
  _id: string;
  items: OrderItem[];
  amount: number;
  status: string;
  date: string;
  payment: boolean;
  discountPercent: number;
  discountCode: string;
  orderAmountBeforeDiscount: number;
  discountAmount: number;
  orderAmountAfterDiscount: number;
  address?: any;
}

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="orders-page">
      <div class="page-header">
        <h2>🛒 All Orders</h2>
      </div>

      <!-- Filter Buttons -->
      <div class="filter-buttons">
        <button 
          class="filter-btn" 
          [class.active]="currentFilter === 'All'"
          (click)="filterOrders('All')">
          All ({{ getStatusCount('All') }})
        </button>
        <button 
          class="filter-btn payment-pending"
          [class.active]="currentFilter === 'Payment Pending'"
          (click)="filterOrders('Payment Pending')">
          Payment Pending ({{ getStatusCount('Payment Pending') }})
        </button>
        <button 
          class="filter-btn processing"
          [class.active]="currentFilter === 'Food Processing'"
          (click)="filterOrders('Food Processing')">
          Food Processing ({{ getStatusCount('Food Processing') }})
        </button>
        <button 
          class="filter-btn delivery"
          [class.active]="currentFilter === 'Out for Delivery'"
          (click)="filterOrders('Out for Delivery')">
          Out for Delivery ({{ getStatusCount('Out for Delivery') }})
        </button>
        <button 
          class="filter-btn delivered"
          [class.active]="currentFilter === 'Delivered'"
          (click)="filterOrders('Delivered')">
          Delivered ({{ getStatusCount('Delivered') }})
        </button>
      </div>
      
      <div class="orders-list">
        @for (order of filteredOrders; track order._id; let i = $index) {
          <div class="order-card" [style.animation-delay]="i * 0.05 + 's'">
            <!-- Order Header: Date and Status -->
            <div class="order-header">
              <div class="order-date">
                <span class="date-label">Date</span>
                <span class="date-value">{{ formatDate(order.date) }}</span>
              </div>
              <div class="order-status-section">
                <span class="status-label">Status</span>
                @if (order.payment) {
                  <div class="status-buttons">
                    <button 
                      class="status-btn" 
                      [ngClass]="getStatusBtnClass(order.status, 'Food Processing')"
                      (click)="updateStatus(order._id, 'Food Processing')"
                      [disabled]="isStatusDisabled(order, 'Food Processing')">
                      Food Processing
                    </button>
                    <button 
                      class="status-btn" 
                      [ngClass]="getStatusBtnClass(order.status, 'Out for Delivery')"
                      (click)="updateStatus(order._id, 'Out for Delivery')"
                      [disabled]="isStatusDisabled(order, 'Out for Delivery')">
                      Out for Delivery
                    </button>
                    <button 
                      class="status-btn" 
                      [ngClass]="getStatusBtnClass(order.status, 'Delivered')"
                      [class.delivered-active]="order.status === 'Delivered'"
                      (click)="updateStatus(order._id, 'Delivered')"
                      [disabled]="isStatusDisabled(order, 'Delivered')">
                      Delivered
                    </button>
                  </div>
                }
                @else {
                  <div class="payment-pending-badge">
                    <span class="pending-icon">⚠️</span>
                    Payment Pending
                  </div>
                }
              </div>
              <div class="order-number">
                <span class="order-label">Order #</span>
                <span class="order-value">{{ order._id.slice(-8).toUpperCase() }}</span>
              </div>
            </div>

            <!-- Order Items -->
            <div class="order-items-section">
              <h4>Items</h4>
              <div class="items-table">
                <div class="items-header">
                  <span class="col-item">Item</span>
                  <span class="col-image">Image</span>
                  <span class="col-price">Price</span>
                  <span class="col-qty">Qty</span>
                  <span class="col-subtotal">Subtotal</span>
                </div>
                @for (item of order.items; track item.name) {
                  <div class="item-row" [class.deleted-item]="isProductDeleted(item.name)">
                    <span class="col-item">
                      {{ item.name }}
                      @if (isProductDeleted(item.name)) {
                        <span class="deleted-tag">Unavailable</span>
                      }
                    </span>
                    <span class="col-image">
                      <img [src]="getItemImage(item)" [alt]="item.name" class="item-image" />
                    </span>
                    <span class="col-price">\${{ getItemPrice(item) }}</span>
                    <span class="col-qty">{{ item.quantity }}</span>
                    <span class="col-subtotal">\${{ getItemSubtotal(item) }}</span>
                  </div>
                }
              </div>
            </div>

            <!-- Price Breakdown -->
            <div class="price-breakdown">
              <div class="price-row">
                <span class="price-label">Food Total</span>
                <span class="price-value">\${{ getFoodTotal(order) }}</span>
              </div>
              @if (order.discountPercent > 0) {
                <div class="price-row discount">
                  <span class="price-label">
                    Discount ({{ order.discountPercent }}%{{ order.discountCode ? ' - ' + order.discountCode : '' }})
                  </span>
                  <span class="price-value">-\${{ order.discountAmount || calculateDiscount(order.orderAmountBeforeDiscount || order.amount, order.discountPercent) }}</span>
                </div>
              }
              <div class="price-row">
                <span class="price-label">Delivery Fee</span>
                <span class="price-value">\$2</span>
              </div>
              <div class="price-row total">
                <span class="price-label">Total Amount</span>
                <span class="price-value">\${{ order.orderAmountAfterDiscount || order.amount }}</span>
              </div>
            </div>
          </div>
        }
        
        @if (orders.length === 0) {
          <div class="empty-state">
            <div class="empty-icon">📭</div>
            <h3>No Orders Yet</h3>
            <p>Customer orders will appear here</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .orders-page {
      padding: 30px 40px;
      flex: 1;
      background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
      min-height: calc(100vh - 70px);
      width: 1720px;
      position: relative;
      overflow-x: auto;
    }
    
    .orders-page::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.1) 0%, transparent 50%),
                  radial-gradient(circle at 80% 20%, rgba(255, 107, 107, 0.1) 0%, transparent 50%);
      pointer-events: none;
    }
    
    .page-header {
      margin-bottom: 35px;
      position: relative;
      z-index: 1;
    }
    
    .page-header h2 {
      font-size: 32px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 10px 0;
      text-shadow: 0 2px 15px rgba(0,0,0,0.3);
    }
    
    .page-header p {
      color: #a0aec0;
      font-size: 15px;
      margin: 0;
    }

    /* Filter Buttons */
    .filter-buttons {
      display: flex;
      gap: 12px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }

    .filter-btn {
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: 2px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.05);
      color: #a0aec0;
      transition: all 0.3s ease;
    }

    .filter-btn:hover {
      background: rgba(255,255,255,0.15);
      color: #ffffff;
    }

    .filter-btn.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-color: transparent;
    }

    .filter-btn.payment-pending.active {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }

    .filter-btn.processing.active {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
    }

    .filter-btn.delivery.active {
      background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
    }

    .filter-btn.delivered.active {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }
    
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 25px;
      position: relative;
      z-index: 1;
    }
    
    .order-card {
      background: linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%);
      backdrop-filter: blur(20px);
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.1);
      padding: 25px 30px;
      transition: all 0.3s ease;
      animation: slideUp 0.5s ease forwards;
      opacity: 0;
      transform: translateY(20px);
    }
    
    .order-card:hover {
      background: linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.3);
    }
    
    @keyframes slideUp {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    /* Order Header */
    .order-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 25px;
      padding-bottom: 20px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      flex-wrap: wrap;
      gap: 15px;
    }
    
    .order-date, .order-number {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .date-label, .order-label, .status-label {
      color: #a0aec0;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }
    
    .date-value, .order-value {
      color: #ffffff;
      font-size: 15px;
      font-weight: 600;
    }
    
    .order-status-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
      justify-content: center;
      max-width: 500px;
    }
    
    .status-buttons {
      display: flex;
      gap: 8px;
    }
    
    .status-btn {
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: 2px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.05);
      color: #a0aec0;
      transition: all 0.3s ease;
      white-space: nowrap;
    }
    
    .status-btn:hover:not(:disabled) {
      background: rgba(255,255,255,0.15);
      color: #ffffff;
    }
    
    .status-btn.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-color: transparent;
    }

    /* Delivered button - green when active */
    .status-btn.delivered-active {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
      color: white !important;
      border-color: transparent !important;
    }

    .status-btn.completed {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border-color: transparent;
    }

    /* When status is Delivered, show green for active state */
    .status-btn.active:has(.delivered-btn),
    .status-btn.active[title*="Delivered"],
    .status-btn.active:contains("Delivered") {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }

    .status-btn.disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    
    .payment-pending-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
    }
    
    .pending-icon {
      font-size: 16px;
    }
    
    /* Order Items Section */
    .order-items-section {
      margin-bottom: 25px;
    }
    
    .order-items-section h4 {
      color: #a0aec0;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin: 0 0 15px 0;
      font-weight: 600;
    }
    
    .items-table {
      background: rgba(0,0,0,0.2);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .items-header {
      display: flex;
      background: rgba(255,255,255,0.05);
      padding: 12px 15px;
      font-weight: 600;
      color: #a0aec0;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .item-row {
      display: flex;
      padding: 12px 15px;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      color: #ffffff;
      font-size: 16px;
      align-items: center;
    }
    
    .item-row:last-child {
      border-bottom: none;
    }
    
    .item-row.deleted-item {
      background: rgba(220, 53, 69, 0.1);
    }
    
    .col-item {
      flex: 2;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .col-image {
      flex: 1;
      display: flex;
      justify-content: center;
    }
    
    .col-price, .col-qty, .col-subtotal {
      flex: 1;
      text-align: center;
    }
    
    .item-image {
      width: 60px;
      height: 60px;
      border-radius: 10px;
      object-fit: cover;
      border: 2px solid rgba(255,255,255,0.2);
    }
    
    .deleted-tag {
      background: #dc3545;
      color: white;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    /* Price Breakdown */
    .price-breakdown {
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      align-items: flex-end;
    }
    
    .price-row {
      display: flex;
      justify-content: space-between;
      width: 250px;
      font-size: 15px;
    }
    
    .price-label {
      color: #a0aec0;
    }
    
    .price-value {
      color: #ffffff;
      font-weight: 600;
    }
    
    .price-row.discount .price-label {
      color: #10b981;
    }
    
    .price-row.discount .price-value {
      color: #10b981;
    }

    .price-row.subtotal {
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 10px;
      margin-top: 5px;
    }
    
    .price-row.subtotal .price-label {
      color: #a0aec0;
    }
    
    .price-row.subtotal .price-value {
      color: #ffffff;
    }
    
    .price-row.total {
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 10px;
      margin-top: 5px;
    }
    
    .price-row.total .price-label {
      color: #ffffff;
      font-weight: 600;
      font-size: 16px;
    }
    
    .price-row.total .price-value {
      color: #f093fb;
      font-size: 18px;
      font-weight: 700;
    }
    
    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 80px 40px;
      background: rgba(255,255,255,0.03);
      border-radius: 20px;
      border: 2px dashed rgba(255,255,255,0.1);
    }
    
    .empty-icon {
      font-size: 80px;
      margin-bottom: 20px;
      animation: bounce 2s ease-in-out infinite;
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-15px); }
    }
    
    .empty-state h3 {
      color: #ffffff;
      font-size: 24px;
      margin: 0 0 10px 0;
    }
    
    .empty-state p {
      color: #718096;
      font-size: 15px;
      margin: 0;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .orders-page {
        padding: 20px;
      }
      
      .page-header h2 {
        font-size: 24px;
      }
      
      .order-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .status-buttons {
        flex-wrap: wrap;
      }
      
      .status-btn {
        flex: 1;
        min-width: 100px;
      }
      
      .items-header {
        display: none;
      }
      
      .item-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }
      
      .col-item, .col-image, .col-price, .col-qty, .col-subtotal {
        width: 100%;
        text-align: left;
      }
      
      .col-image {
        justify-content: flex-start;
      }
      
      .price-breakdown {
        align-items: flex-start;
      }
      
      .price-row {
        width: 100%;
      }
    }
  `]
})
export class OrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  url = 'http://localhost:4000';
  foodList: any[] = [];
  private pollingInterval: any;
  private POLLING_INTERVAL = 5000;

  // Filter status
  currentFilter: string = 'All';

  // Status order for proper flow
  statusOrder = ['Food Processing', 'Out for Delivery', 'Delivered'];

  ngOnInit(): void {
    this.fetchFoodList();
    this.fetchOrders();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    this.pollingInterval = setInterval(() => {
      this.fetchOrders();
    }, this.POLLING_INTERVAL);
  }

  private stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  async fetchFoodList(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/food/list`);
      if (response.data.success) {
        this.foodList = response.data.data || [];
      }
    } catch (error) {
      console.error('Error fetching food list:', error);
    }
  }

  isProductDeleted(itemName: string): boolean {
    return !this.foodList.some(
      food => food.name.toLowerCase() === itemName.toLowerCase()
    );
  }

  async fetchOrders(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/order/list`);
      if (response.data.success) {
        this.orders = response.data.data;
        this.applyFilter();
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  }

  // Filter orders by status
  filterOrders(status: string): void {
    this.currentFilter = status;
    this.applyFilter();
  }

  // Apply current filter to orders
  applyFilter(): void {
    if (this.currentFilter === 'All') {
      this.filteredOrders = [...this.orders];
    } else if (this.currentFilter === 'Payment Pending') {
      this.filteredOrders = this.orders.filter(order => !order.payment);
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === this.currentFilter);
    }
    // Sort by date (newest first)
    this.filteredOrders.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
  }

  // Get count for each status
  getStatusCount(status: string): number {
    if (status === 'All') {
      return this.orders.length;
    } else if (status === 'Payment Pending') {
      return this.orders.filter(order => !order.payment).length;
    } else {
      return this.orders.filter(order => order.status === status).length;
    }
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    
    let date: Date;
    
    try {
      if (!dateString.includes('T')) {
        date = new Date(dateString + 'Z');
      } else if (!dateString.endsWith('Z') && !dateString.includes('+')) {
        date = new Date(dateString + 'Z');
      } else {
        date = new Date(dateString);
      }
    } catch (e) {
      return 'N/A';
    }
    
    if (isNaN(date.getTime())) return 'N/A';
    
    // Format date only (without time)
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  async updateStatus(orderId: string, newStatus: string): Promise<void> {
    const order = this.orders.find(o => o._id === orderId);
    if (!order) return;

    // Don't allow updating if payment is pending
    if (!order.payment) {
      alert('Cannot update status: Payment is pending');
      return;
    }

    try {
      const response = await axios.post(`${this.url}/api/order/status`, {
        orderId,
        status: newStatus
      });
      if (response.data.success) {
        await this.fetchOrders();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }

  // Check if a status step is completed (a later status is active)
  isStatusCompleted(currentStatus: string, checkStatus: string): boolean {
    const currentIndex = this.statusOrder.indexOf(currentStatus);
    const checkIndex = this.statusOrder.indexOf(checkStatus);
    return currentIndex > checkIndex;
  }

  // Check if a status step should be disabled
  isStatusDisabled(order: Order, checkStatus: string): boolean {
    // If payment is not completed, disable all status buttons
    if (!order.payment) {
      return true;
    }

    const currentStatus = order.status;
    const currentIndex = this.statusOrder.indexOf(currentStatus);
    const checkIndex = this.statusOrder.indexOf(checkStatus);

    // If current status is "Payment Pending", disable all
    if (currentStatus === 'Payment Pending') {
      return true;
    }

    // If trying to go to an earlier status
    if (checkIndex < currentIndex) {
      return true;
    }

    // If already at this status, it's not disabled (it's active)
    if (currentStatus === checkStatus) {
      return false;
    }

    // If trying to skip a status (e.g., from Processing to Delivered without going to Out for Delivery)
    if (checkIndex > currentIndex + 1) {
      return true;
    }

    return false;
  }

  // Get item image URL
  getItemImage(item: OrderItem): string {
    if (item.image) {
      return `http://localhost:4000/images/${item.image}`;
    }
    // Try to find in food list
    const food = this.foodList.find(f => f.name.toLowerCase() === item.name.toLowerCase());
    if (food && food.image) {
      return `http://localhost:4000/images/${food.image}`;
    }
    return 'assets/parcel_icon.png';
  }

  // Get item price (from item or food list)
  getItemPrice(item: OrderItem): number {
    if (item.price) {
      return item.price;
    }
    // Try to find in food list
    const food = this.foodList.find(f => f.name.toLowerCase() === item.name.toLowerCase());
    if (food && food.price) {
      return food.price;
    }
    return 0;
  }

  // Calculate item subtotal
  getItemSubtotal(item: OrderItem): number {
    return this.getItemPrice(item) * item.quantity;
  }

  // Calculate discount amount
  calculateDiscount(amount: number, percent: number): number {
    return Math.round(amount * (percent / 100) * 100) / 100;
  }

  // Get food total (items price without delivery fee)
  getFoodTotal(order: Order): number {
    let foodTotal = 0;
    if (order.items) {
      order.items.forEach(item => {
        const price = this.getItemPrice(item);
        foodTotal += price * item.quantity;
      });
    }
    // Subtract delivery fee from total to get food total
    return foodTotal;
  }

  // Get status button class based on order status and button type
  getStatusBtnClass(currentStatus: string, buttonStatus: string): any {
    return {
      'active': currentStatus === buttonStatus,
      'completed': this.isStatusCompleted(currentStatus, buttonStatus),
      'disabled': this.isStatusDisabled({ status: currentStatus, payment: true } as Order, buttonStatus)
    };
  }
}

