import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import axios from 'axios';
import { StoreService, getImageUrl } from '../../services/store.service';

interface Order {
  items: OrderItem[];
  amount: number;
  status: string;
  _id: string;
  date?: string;
  payment?: boolean;
  discountPercent?: number;
  discountCode?: string;
  orderAmountBeforeDiscount?: number;
  discountAmount?: number;
  orderAmountAfterDiscount?: number;
}

interface OrderItem {
  _id?: string;
  name: string;
  quantity: number;
  price?: number;
  image?: string;
  isDeleted?: boolean; // Flag to indicate if this product was deleted
}

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Cancel Order Confirmation Popup -->
    @if (showCancelPopup) {
      <div class="popup-overlay" (click)="closeCancelPopup()">
        <div class="popup-content" (click)="$event.stopPropagation()">
          <div class="popup-icon popup-warning-icon">⚠️</div>
          <h3>Cancel Order</h3>
          <p>Are you sure you want to cancel this order?</p>
          <div class="popup-buttons">
            <button class="popup-btn popup-btn-cancel" (click)="closeCancelPopup()">No, Keep Order</button>
            <button class="popup-btn popup-btn-confirm" (click)="confirmCancelOrder()">Yes, Cancel</button>
          </div>
        </div>
      </div>
    }

    <!-- Order Cancelled Success Popup -->
    @if (showSuccessPopup) {
      <div class="popup-overlay" (click)="closeSuccessPopup()">
        <div class="popup-content popup-success" (click)="$event.stopPropagation()">
          <div class="popup-icon popup-success-icon">✓</div>
          <h3>Order Cancelled</h3>
          <p>Your order has been cancelled successfully.</p>
          <div class="popup-buttons">
            <button class="popup-btn popup-btn-success" (click)="closeSuccessPopup()">OK</button>
          </div>
        </div>
      </div>
    }
    
    <div class="my-orders">
      <h2>My Orders</h2>
      <div class="container">
        @for (order of orders; track order._id; let orderIndex = $index) {
          <div class="my-orders-order" [class.unpaid-order]="!order.payment && order.status !== 'Cancelled'">
            <div class="order-header">
              <p class="order-date">{{ formatDate(order.date) }}</p>
              @if (!order.payment && order.status !== 'Cancelled') {
                <span class="unpaid-badge">Payment Pending</span>
              }
            </div>
            <div class="order-main">
              <div class="order-items">
                @for (item of order.items; track item._id || item.name; let itemIndex = $index) {
                  <div class="order-item" [class.deleted-item]="item.isDeleted">
                    <img [src]="getItemImage(item)" [alt]="item.name" />
                    <div class="item-details">
                      <p class="item-name">
                        {{ item.name }}
                        @if (item.isDeleted) {
                          <span class="deleted-badge">Unavailable</span>
                        }
                      </p>
                      <p class="item-quantity">Quantity: {{ item.quantity }}</p>
                    </div>
                    <p class="item-price">{{ formatItemPrice(item) }}</p>
                  </div>
                }
              </div>
              <div class="order-footer">
                <div class="order-status-cancel">
                  <div class="order-status" [class.status-pending]="!order.payment && order.status !== 'Cancelled'" [class.status-cancelled]="order.status === 'Cancelled'">
                    <span class="status-dot">&#x25cf;</span>
                    <span class="status-text">{{ order.status }}</span>
                  </div>
                  @if (order.status !== 'Delivered' && order.status !== 'Cancelled') {
                    <button class="cancel-order-btn" (click)="cancelOrder(order._id)" [disabled]="processingOrderId === order._id">
                      @if (processingOrderId === order._id) {
                        <span class="spinner"></span> Processing...
                      } @else {
                        Cancel Order
                      }
                    </button>
                  }
                </div>
                <div class="order-amounts">
                  @if (order.discountPercent && order.discountPercent > 0) {
                    <div class="amount-row">
                      <span class="amount-label">Subtotal</span>
                      <span class="amount-value">\${{ order.orderAmountBeforeDiscount }}</span>
                    </div>
                    <div class="amount-row discount-row">
                      <span class="amount-label">
                        Discount ({{ order.discountPercent }}%)
                        @if (order.discountCode) {
                          <span class="coupon-badge">{{ order.discountCode }}</span>
                        }
                      </span>
                      <span class="amount-value discount-value">-\${{ order.discountAmount }}</span>
                    </div>
                  } @else {
                    <div class="amount-row">
                      <span class="amount-label">Subtotal</span>
                      <span class="amount-value">\${{ order.amount - 2 }}</span>
                    </div>
                  }
                  <div class="amount-row">
                    <span class="amount-label">Delivery Fee</span>
                    <span class="amount-value">\$2.00</span>
                  </div>
                  <div class="amount-row total-row">
                    <span class="amount-label">Total</span>
                    <span class="amount-value">\${{ order.amount }}</span>
                  </div>
                </div>
              </div>
              @if (!order.payment && order.status !== 'Cancelled') {
                <div class="retry-payment-section">
                  <button class="retry-payment-btn" (click)="retryPayment(order._id)" [disabled]="processingOrderId === order._id">
                    @if (processingOrderId === order._id) {
                      <span class="spinner"></span> Processing...
                    } @else {
                      Complete Transaction
                    }
                  </button>
                  <p class="retry-hint">Your order is waiting for payment. Complete your transaction to finalize the order.</p>
                </div>
              }
            </div>
          </div>
        }
        @if (orders.length === 0) {
          <div class="no-orders">
            <p>No orders yet. Start ordering your favorite food!</p>
          </div>
        }
      </div>
  `,
  styles: [`
    .my-orders {
      padding: 40px 60px;
      max-width: 1000px;
      margin: 0 auto;
    }
    .my-orders h2 {
      margin-bottom: 30px;
      color: #333;
    }
    .container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .my-orders-order {
      padding: 20px;
      background: #f8f8f8;
      border-radius: 10px;
      border: 2px solid transparent;
      transition: all 0.3s ease;
    }
    .my-orders-order.unpaid-order {
      border-color: #f59e0b;
      background: #fffbeb;
    }
    .order-header {
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e0e0e0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .order-date {
      color: #666;
      font-size: 14px;
      font-weight: 500;
    }
    .unpaid-badge {
      background: #f59e0b;
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    .order-main {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .order-items {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .order-item {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .order-item img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border-radius: 10px;
    }
    .item-details {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }
    .item-name {
      color: #333;
      font-weight: 600;
      font-size: 18px;
    }
    .item-quantity {
      color: #666;
      font-size: 16px;
    }
    .item-price {
      color: #ff6347;
      font-weight: 600;
      min-width: 70px;
      text-align: right;
    }
    .order-item.deleted-item {
      opacity: 0.7;
      background: #fff5f5;
      border-radius: 8px;
      padding: 10px;
    }
    .order-item.deleted-item img {
      filter: grayscale(100%);
    }
    .deleted-badge {
      background: #dc3545;
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 600;
      margin-left: 8px;
      text-transform: uppercase;
    }
    .order-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-top: 15px;
      border-top: 1px solid #e0e0e0;
    }
    .order-status-cancel {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 30px;
    }
    .order-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #e8f5e9;
      border-radius: 20px;
      font-size: 14px;
    }
    .cancel-order-btn {
      padding: 12px 28px;
      background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.3s ease;
    }
    .cancel-order-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 3px 10px rgba(220, 53, 69, 0.4);
    }
    .cancel-order-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .order-status.status-pending {
      background: #fef3c7;
    }
    .order-status.status-cancelled {
      background: #fee2e2;
    }
    .status-dot {
      color: #4caf50;
      font-size: 12px;
    }
    .status-pending .status-dot {
      color: #f59e0b;
    }
    .status-text {
      color: #2e7d32;
      font-weight: 500;
    }
    .status-pending .status-text {
      color: #d97706;
    }
    .status-cancelled .status-dot {
      color: #dc2626;
    }
    .status-cancelled .status-text {
      color: #dc2626;
    }
    .order-amounts {
      text-align: right;
    }
    .amount-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
    }
    .amount-label {
      color: #666;
      font-size: 14px;
    }
    .amount-value {
      color: #333;
      font-size: 14px;
      font-weight: 500;
      margin-left: 40px;
    }
    .discount-row .amount-label {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }
    .coupon-badge {
      background: #10b981;
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 600;
    }
    .discount-value {
      color: #10b981;
      font-weight: 600;
    }
    .total-row {
      border-top: 1px solid #e0e0e0;
      margin-top: 8px;
      padding-top: 10px;
    }
    .total-row .amount-label {
      color: #333;
      font-weight: 600;
      font-size: 16px;
    }
    .total-row .amount-value {
      color: #ff6347;
      font-weight: 700;
      font-size: 16px;
    }
    .retry-payment-section {
      margin-top: 15px;
      padding-top: 15px;
      border-top: 1px dashed #f59e0b;
    }
    .retry-payment-btn {
      width: 100%;
      padding: 14px 20px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.3s ease;
    }
    .retry-payment-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(245, 158, 11, 0.4);
    }
    .retry-payment-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .retry-hint {
      margin-top: 10px;
      color: #666;
      font-size: 13px;
      text-align: center;
    }
    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .no-orders {
      text-align: center;
      padding: 60px 20px;
      color: #666;
      font-size: 16px;
    }
    
    /* Popup Styles */
    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .popup-content {
      background: white;
      padding: 30px 40px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      animation: popupSlide 0.3s ease;
      max-width: 400px;
    }
    @keyframes popupSlide {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .popup-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
    .popup-content h3 {
      color: #333;
      margin: 0 0 15px 0;
      font-size: 22px;
    }
    .popup-content p {
      color: #666;
      margin-bottom: 25px;
      font-size: 16px;
    }
    .popup-buttons {
      display: flex;
      gap: 15px;
      justify-content: center;
    }
    .popup-btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .popup-btn-cancel {
      background: #6c757d;
      color: white;
    }
    .popup-btn-cancel:hover {
      background: #5a6268;
    }
    .popup-btn-confirm {
      background: #dc3545;
      color: white;
    }
    .popup-btn-confirm:hover {
      background: #c82333;
    }
    .popup-content.popup-success {
      border-top: 4px solid #10b981;
    }
    .popup-success-icon {
      color: #10b981;
    }
    .popup-btn-success {
      background: #10b981;
      color: white;
    }
    .popup-btn-success:hover {
      background: #059669;
    }
  `]
})
export class MyOrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  token = '';
  private pollingInterval: any;
  private POLLING_INTERVAL = 5000; // Poll every 5 seconds
  processingOrderId: string | null = null;
  
  // Cancel popup properties
  showCancelPopup: boolean = false;
  pendingCancelOrderId: string | null = null;
  
  // Success popup properties
  showSuccessPopup: boolean = false;

  constructor(private storeService: StoreService) {}

  ngOnInit(): void {
    this.storeService.token$.subscribe((token: string) => {
      this.token = token;
      if (token) {
        this.fetchOrders();
        this.startPolling();
      }
    });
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

  async fetchOrders(): Promise<void> {
    // First ensure food_list is loaded from backend
    await this.storeService.refreshFoodList();
    
    const result = await this.storeService.authenticatedCall<{data: Order[]}>(
      () => axios.post(
        `${this.storeService['url']}/api/order/userorders`,
        {},
        { headers: { token: this.storeService.getToken() } }
      )
    );
    
    if (result.success && result.data) {
      const ordersData = (result.data as any).data || [];
      
      // Filter out orders with no items and mark deleted products
      const filteredOrders = ordersData
        .map((order: Order) => {
          // Filter out items that are from deleted products
          const validItems = order.items.filter((item: OrderItem) => {
            // Check if the item exists in the current food list
            const existsInFoodList = this.storeService.food_list.some(
              f => f.name.toLowerCase() === item.name.toLowerCase()
            );
            // If not in food list, mark as deleted
            if (!existsInFoodList) {
              item.isDeleted = true;
            }
            return true; // Keep all items but mark deleted ones
          });
          
          return {
            ...order,
            items: validItems
          };
        })
        // Remove orders that have no items after filtering
        .filter((order: Order) => order.items && order.items.length > 0);
      
      // Sort orders by date descending (newest first)
      this.orders = filteredOrders.sort((a: Order, b: Order) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      });
    } else {
      console.error('Error fetching orders:', result.error);
    }
  }

  async retryPayment(orderId: string): Promise<void> {
    this.processingOrderId = orderId;
    
    try {
      const result = await this.storeService.retryPayment(orderId);
      
      if (result.success && result.session_url) {
        // Redirect to Stripe payment page
        window.location.href = result.session_url;
      } else {
        alert(result.message || 'Failed to process payment. Please try again.');
      }
    } catch (error) {
      console.error('Error retrying payment:', error);
      alert('Failed to process payment. Please try again.');
    } finally {
      this.processingOrderId = null;
    }
  }

  cancelOrder(orderId: string): void {
    this.pendingCancelOrderId = orderId;
    this.showCancelPopup = true;
  }

  closeCancelPopup(): void {
    this.showCancelPopup = false;
    this.pendingCancelOrderId = null;
  }

  closeSuccessPopup(): void {
    this.showSuccessPopup = false;
  }

  async confirmCancelOrder(): Promise<void> {
    const orderId = this.pendingCancelOrderId;
    if (!orderId) return;
    
    this.showCancelPopup = false;
    this.processingOrderId = orderId;
    
    try {
      const result = await this.storeService.authenticatedCall<{success: boolean; message: string}>(
        () => axios.post(
          `${this.storeService['url']}/api/order/cancel`,
          { orderId },
          { headers: { token: this.storeService.getToken() } }
        )
      );
      
      if (result.success && result.data) {
        const data = result.data as any;
        if (data.success) {
          
          
          // Show success popup instead of alert
          this.showSuccessPopup = true;
          // Refresh orders list
          this.fetchOrders();
        } else {
          alert(data.message || 'Failed to cancel order.');
        }
      } else {
        alert(result.error || 'Failed to cancel order. Please try again.');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    } finally {
      this.processingOrderId = null;
      this.pendingCancelOrderId = null;
    }
  }

  // Get image URL with fallback to food list lookup
  getItemImage(item: OrderItem): string {
    if (item.image) {
      return getImageUrl(item.image);
    }
    const foodItem = this.storeService.food_list.find(f => f.name === item.name);
    if (foodItem && foodItem.image) {
      return getImageUrl(foodItem.image);
    }
    return '';
  }

  // Get item price with fallback to food list lookup
  getItemPrice(item: OrderItem): number {
    if (item.price) {
      return item.price * item.quantity;
    }
    const foodItem = this.storeService.food_list.find(f => f.name === item.name);
    if (foodItem) {
      return foodItem.price * item.quantity;
    }
    return 0;
  }

  // Format the order date in IST (Indian Standard Time)
  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';
    
    let date: Date;
    
    // Try to parse the date - handle various formats
    try {
      // If the date string doesn't contain 'T' or 'Z', add timezone info
      if (!dateString.includes('T')) {
        // Format like "2024-01-15 14:30:00" - treat as UTC
        date = new Date(dateString + 'Z');
      } else if (!dateString.endsWith('Z') && !dateString.includes('+')) {
        // ISO string without timezone - append Z to treat as UTC
        date = new Date(dateString + 'Z');
      } else {
        // Already has timezone info
        date = new Date(dateString);
      }
    } catch (e) {
      return 'N/A';
    }
    
    // Check if the date is valid
    if (isNaN(date.getTime())) return 'N/A';
    
    // Format the date in IST timezone
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    // Get date components treating the stored UTC time as IST
    // We use getUTC methods because we already added 'Z' to treat it as UTC
    // which when displayed in IST (UTC+5:30) will show the correct local time
    const day = date.getUTCDate();
    const month = months[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    
    return `${month} ${day}, ${year}`;
  }

  // Format item price showing just the unit price
  formatItemPrice(item: OrderItem): string {
    let unitPrice = 0;
    if (item.price) {
      unitPrice = item.price;
    } else {
      const foodItem = this.storeService.food_list.find(f => f.name === item.name);
      if (foodItem) {
        unitPrice = foodItem.price;
      }
    }
    return `$${unitPrice}.00`;
  }
}
