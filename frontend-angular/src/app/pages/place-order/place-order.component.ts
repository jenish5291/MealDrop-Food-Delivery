import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import axios from 'axios';
import { StoreService, SavedAddress } from '../../services/store.service';

interface OrderItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface OrderAddress {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  phone: string;
}

interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Component({
  selector: 'app-place-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Popup Modal -->
    @if (showPopup) {
      <div class="popup-overlay" (click)="closePopup()">
        <div class="popup-modal" [class]="'popup-' + popupType" (click)="$event.stopPropagation()">
          @if (popupType === 'confirm') {
            <!-- Confirmation Popup -->
            <div class="popup-icon popup-confirm-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 3l18 18M10.5 10.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 10.5"></path>
              </svg>
            </div>
            <h3>Confirm Delete</h3>
            <p>{{ popupMessage }}</p>
            <div class="popup-buttons">
              <button class="popup-btn popup-btn-cancel" (click)="closePopup()">Cancel</button>
              <button class="popup-btn popup-btn-confirm" (click)="confirmDelete()">Delete</button>
            </div>
          } @else {
            <!-- Success/Error/Info Popup -->
            <div class="popup-icon">
              @if (popupType === 'success') {
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              } @else if (popupType === 'error') {
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
              }
            </div>
            <h3>{{ popupType === 'success' ? 'Success!' : popupType === 'error' ? 'Error!' : 'Notice' }}</h3>
            <p>{{ popupMessage }}</p>
            <button class="popup-btn" (click)="closePopup()">OK</button>
          }
        </div>
      </div>
    }
    
    <!-- Notification Container (for toast messages) -->
    <div class="notification-container">
      @for (notification of notifications; track notification.id) {
        <div class="notification" [class]="'notification-' + notification.type">
          <span>{{ notification.message }}</span>
        </div>
      }
    </div>
    
    <form class="place-order" (submit)="placeOrder($event)">
      <div class="place-order-left">
        <p class="title">Delivery Information</p>
        <div class="multi-fields">
          <input required name="firstName" [(ngModel)]="data.firstName" type="text" placeholder="First Name" />
          <input required name="lastName" [(ngModel)]="data.lastName" type="text" placeholder="Last Name" />
        </div>
        <input required name="email" [(ngModel)]="data.email" type="email" placeholder="Email address" class="email-input" />
        <input required name="street" [(ngModel)]="data.street" type="text" placeholder="Street" />
        <div class="multi-fields">
          <input required name="city" [(ngModel)]="data.city" type="text" placeholder="City" />
          <input required name="state" [(ngModel)]="data.state" type="text" placeholder="State" />
        </div>
        <div class="multi-fields">
          <input required name="zipcode" [(ngModel)]="data.zipcode" type="text" placeholder="Zip code" />
          <input required name="country" [(ngModel)]="data.country" type="text" placeholder="Country" />
        </div>
        <input required name="phone" [(ngModel)]="data.phone" type="text" placeholder="Phone" />
        
        <!-- Save Address Button -->
        <button type="button" class="save-address-btn" (click)="saveAddress()">
          <span class="save-icon">💾</span> Save Delivery Information
        </button>

        <!-- Saved Addresses Section -->
        @if (savedAddresses.length > 0) {
          <div class="saved-addresses-section">
            <h3>Saved Addresses</h3>
            <p class="hint">Click on an address to use it</p>
            <div class="saved-addresses-list">
              @for (address of savedAddresses; track address.id) {
                <div class="saved-address-card" (click)="useAddress(address)">
                  <div class="saved-address-header">
                    <span class="address-name">{{ address.name }}</span>
                    <button type="button" class="delete-btn" (click)="deleteAddress(address.id, $event)">✕</button>
                  </div>
                  <div class="saved-address-content">
                    <p>{{ address.firstName }} {{ address.lastName }}</p>
                    <p>{{ address.street }}</p>
                    <p>{{ address.city }}, {{ address.state }} {{ address.zipcode }}</p>
                    <p>{{ address.country }}</p>
                    <p>{{ address.phone }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </div>
      <div class="place-order-right">
        <div class="cart-total">
          <h2>Cart Total</h2>
          <div>
            <div class="cart-total-detail">
              <p>Subtotal</p>
              <p>\${{ getTotalCartAmount() }}</p>
            </div>
            @if (discountPercent > 0) {
              <div class="cart-total-detail">
                <div class="applied-promo">
                  <p>Discount ({{ discountPercent }}%)</p>
                  <span class="coupon-badge">{{ discountCode }}</span>
                </div>
                <p class="discount-text">-\${{ (getTotalCartAmount() * discountPercent / 100).toFixed(2) }}</p>
              </div>
            }
            <hr />
            <div class="cart-total-detail">
              <p>Delivery Fee</p>
              <p>\${{ getTotalCartAmount() === 0 ? 0 : 2 }}</p>
            </div>
            <hr />
            <div class="cart-total-detail">
              <b>Total</b>
              <b>\${{ getTotalCartAmount() === 0 ? 0 : getDiscountedTotal() + 2 }}</b>
            </div>
          </div>
          <button type="submit">PROCEED TO PAYMENT</button>
        </div>
        </div>
    </form>
  `,
  styles: [`
    /* Popup Modal Styles */
    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      animation: fadeIn 0.3s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .popup-modal {
      background: white;
      padding: 40px;
      border-radius: 20px;
      width: 90%;
      max-width: 420px;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp {
      from { transform: translateY(30px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .popup-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 50%;
    }
    .popup-icon svg {
      width: 50px;
      height: 50px;
    }
    .popup-success .popup-icon {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }
    .popup-error .popup-icon {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }
    .popup-info .popup-icon {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }
    .popup-modal h3 {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 10px;
      color: #333;
    }
    .popup-success h3 { color: #059669; }
    .popup-error h3 { color: #dc2626; }
    .popup-info h3 { color: #2563eb; }
    .popup-modal p {
      font-size: 16px;
      color: #666;
      margin-bottom: 25px;
      line-height: 1.5;
    }
    .popup-btn {
      padding: 14px 40px;
      border: none;
      border-radius: 30px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .popup-success .popup-btn {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }
    .popup-success .popup-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(16, 185, 129, 0.4);
    }
    .popup-error .popup-btn {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }
    .popup-error .popup-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(239, 68, 68, 0.4);
    }
    .popup-info .popup-btn {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }
    .popup-info .popup-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(59, 130, 246, 0.4);
    }
    
    /* Confirmation Popup Styles */
    .popup-confirm-icon {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
    }
    .popup-confirm-icon svg {
      width: 40px;
      height: 40px;
    }
    .popup-modal h3 {
      color: #f59e0b !important;
    }
    .popup-buttons {
      display: flex;
      gap: 15px;
      justify-content: center;
      margin-top: 10px;
    }
    .popup-btn-cancel {
      background: #6b7280 !important;
      color: white;
    }
    .popup-btn-cancel:hover {
      background: #4b5563 !important;
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(107, 114, 128, 0.4);
    }
    .popup-btn-confirm {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
      color: white;
    }
    .popup-btn-confirm:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(239, 68, 68, 0.4);
    }
    
    .place-order {
      display: flex;
      justify-content: space-between;
      padding: 40px 60px;
      gap: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .place-order-left {
      flex: 1;
      max-width: 500px;
    }
    .place-order-right {
      flex: 1;
      max-width: 400px;
    }
    .title {
      font-size: 24px;
      font-weight: 600;
      color: #333;
      margin-bottom: 20px;
    }
    .multi-fields {
      display: flex;
      gap: 15px;
      margin-bottom: 15px;
    }
    .multi-fields input {
      flex: 1;
    }
    input {
      width: 100%;
      padding: 12px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
      margin-bottom: 15px;
    }
    input:focus {
      outline: none;
      border-color: #ff6347;
    }
    .save-address-btn {
      width: 100%;
      padding: 12px 20px;
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 5px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 30px;
      transition: background 0.3s;
    }
    .save-address-btn:hover {
      background: #45a049;
    }
    .save-icon {
      font-size: 16px;
    }
    .saved-addresses-section {
      margin-top: 20px;
    }
    .saved-addresses-section h3 {
      font-size: 18px;
      color: #333;
      margin-bottom: 5px;
    }
    .saved-addresses-section .hint {
      font-size: 13px;
      color: #888;
      margin-bottom: 15px;
    }
    .saved-addresses-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .saved-address-card {
      background: #f8f9fa;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      padding: 15px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .saved-address-card:hover {
      border-color: #ff6347;
      background: #fff5f5;
    }
    .saved-address-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e0e0e0;
    }
    .address-name {
      font-weight: 600;
      color: #333;
    }
    .delete-btn {
      background: none;
      border: none;
      color: #999;
      cursor: pointer;
      font-size: 16px;
      padding: 4px 8px;
      border-radius: 4px;
      transition: all 0.2s;
    }
    .delete-btn:hover {
      background: #ff4757;
      color: white;
    }
    .saved-address-content p {
      margin: 3px 0;
      font-size: 13px;
      color: #555;
    }
    .saved-address-content p:first-child {
      font-weight: 600;
      color: #333;
    }
    .cart-total {
      background: #f8f8f8;
      padding: 20px;
      border-radius: 10px;
    }
    .cart-total h2 {
      margin-bottom: 20px;
      color: #333;
    }
    .cart-total-detail {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
    }
    button[type="submit"] {
      width: 100%;
      padding: 15px;
      background: #ff6347;
      color: white;
      border: none;
      border-radius: 5px;
      font-size: 16px;
      font-weight: 500;
      margin-top: 20px;
      cursor: pointer;
    }
    button[type="submit"]:hover {
      background: #e5533d;
    }
    @media (max-width: 768px) {
      .place-order {
        flex-direction: column;
        padding: 20px;
      }
      .place-order-left, .place-order-right {
        max-width: 100%;
      }
    }
  `]
})
export class PlaceOrderComponent implements OnInit {
  data: OrderAddress = {
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  };
  savedAddresses: SavedAddress[] = [];
  cartItems: {[key: string]: number} = {};
  token = '';
  
  // Popup Modal
  showPopup = false;
  popupMessage = '';
  popupType: 'success' | 'error' | 'info' | 'confirm' = 'info';
  pendingDeleteId: string | null = null;
  
  // Discount from cart
  discountPercent: number = 0;
  discountCode: string = '';
  
  // Notifications
  notifications: Notification[] = [];
  private notificationId = 0;

  constructor(
    private storeService: StoreService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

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

  // Popup Modal Methods
  showPopupMessage(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    this.popupMessage = message;
    this.popupType = type;
    this.showPopup = true;
  }

  closePopup(): void {
    this.showPopup = false;
  }

  // Show confirmation popup for delete
  showDeleteConfirmation(id: string, message: string): void {
    this.pendingDeleteId = id;
    this.popupMessage = message;
    this.popupType = 'confirm';
    this.showPopup = true;
  }

  // Handle confirmed delete
  confirmDelete(): void {
    if (this.pendingDeleteId) {
      const id = this.pendingDeleteId;
      this.storeService.deleteAddress(id).then(success => {
        if (success) {
          this.savedAddresses = this.savedAddresses.filter(a => a.id !== id);
          this.showPopupMessage('Address deleted successfully!', 'success');
        } else {
          this.showPopupMessage('Failed to delete address. Please try again.', 'error');
        }
      }).catch((error) => {
        console.error('Error deleting address:', error);
        this.showPopupMessage('Failed to delete address. Please try again.', 'error');
      });
    }
    this.pendingDeleteId = null;
    this.closePopup();
  }

  ngOnInit(): void {
    this.storeService.cartItems$.subscribe((items: {[key: string]: number}) => this.cartItems = items);
    this.storeService.token$.subscribe((token: string) => this.token = token);
    
    // Load discount from localStorage
    const savedDiscount = localStorage.getItem('appliedDiscount');
    if (savedDiscount) {
      try {
        const discountData = JSON.parse(savedDiscount);
        this.discountPercent = discountData.percent || 0;
        this.discountCode = discountData.code || '';
      } catch (e) {
        console.error('Error parsing discount data:', e);
      }
    }
    
    // Auto-fill email with user's account email
    this.storeService.user$.subscribe((user) => {
      if (user && user.email) {
        this.data.email = user.email;
      }
    });
    
    this.loadSavedAddresses();

    if (!this.token) {
      this.router.navigate(['/cart']);
    } else if (this.getTotalCartAmount() === 0) {
      this.router.navigate(['/cart']);
    }
  }

  loadSavedAddresses(): void {
    // Load from backend database only (per user)
    this.storeService.getSavedAddresses().then(addresses => {
      this.savedAddresses = addresses;
    }).catch((error) => {
      console.error('Error loading saved addresses:', error);
      this.savedAddresses = [];
    });
  }

  async saveAddress(): Promise<void> {
    // Validate required fields
    if (!this.data.firstName || !this.data.lastName || !this.data.email || 
        !this.data.street || !this.data.city || !this.data.state || 
        !this.data.zipcode || !this.data.country || !this.data.phone) {
      this.showPopupMessage('Please fill in all fields before saving', 'error');
      return;
    }

    // Create address name from first and last name
    const addressName = `${this.data.firstName} ${this.data.lastName}`;
    
    const addressData = {
      name: addressName,
      firstName: this.data.firstName,
      lastName: this.data.lastName,
      email: this.data.email,
      street: this.data.street,
      city: this.data.city,
      state: this.data.state,
      zipcode: this.data.zipcode,
      country: this.data.country,
      phone: this.data.phone
    };

    // Save to backend database (per user)
    const success = await this.storeService.saveAddress(addressData);
    
    if (success) {
      // Refresh addresses from server
      await this.loadSavedAddresses();
      this.showPopupMessage('Address saved successfully!', 'success');
    } else {
      this.showPopupMessage('Failed to save address. Please try again.', 'error');
    }
  }

  useAddress(address: SavedAddress): void {
    this.data = {
      firstName: address.firstName,
      lastName: address.lastName,
      email: address.email,
      street: address.street,
      city: address.city,
      state: address.state,
      zipcode: address.zipcode,
      country: address.country,
      phone: address.phone
    };
    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteAddress(id: string, event: Event): void {
    event.stopPropagation();
    // Show custom confirmation popup instead of native confirm
    this.showDeleteConfirmation(id, 'Are you sure you want to delete this address?');
  }

  getTotalCartAmount(): number {
    return this.storeService.getTotalCartAmount();
  }

  getDiscountedTotal(): number {
    const subtotal = this.getTotalCartAmount();
    if (this.discountPercent > 0) {
      return subtotal - (subtotal * this.discountPercent / 100);
    }
    return subtotal;
  }

  async placeOrder(event: Event): Promise<void> {
    event.preventDefault();
    
    // Check if user is logged in
    if (!this.token) {
      this.storeService.showLoginPopup();
      return;
    }

    // Validate address fields
    if (!this.data.firstName || !this.data.lastName || !this.data.email || 
        !this.data.street || !this.data.city || !this.data.state || 
        !this.data.zipcode || !this.data.country || !this.data.phone) {
      this.showPopupMessage('Please fill in all delivery information', 'error');
      return;
    }

    const orderItems: OrderItem[] = [];
    this.storeService.food_list.forEach((item) => {
      if (this.cartItems[item._id] > 0) {
        orderItems.push({
          _id: item._id,
          name: item.name,
          price: item.price,
          quantity: this.cartItems[item._id],
          image: item.image
        });
      }
    });

    const orderData = {
      address: this.data,
      items: orderItems,
      amount: this.getDiscountedTotal() + 2,
      discountPercent: this.discountPercent,
      discountCode: this.discountCode,
      orderAmountBeforeDiscount: this.getTotalCartAmount(),
      discountAmount: this.discountPercent > 0 ? (this.getTotalCartAmount() * this.discountPercent / 100) : 0,
      orderAmountAfterDiscount: this.getDiscountedTotal() + 2
    };

    // DEBUG: Log the discount data being sent
    console.log('=== DISCOUNT DEBUG ===');
    console.log('discountPercent:', this.discountPercent);
    console.log('discountCode:', this.discountCode);
    console.log('=====================');

    const result = await this.storeService.authenticatedCall<{success: boolean; session_url: string; message?: string}>(
      () => axios.post(
        `${this.storeService['url']}/api/order/place`,
        orderData,
        { headers: { token: this.storeService.getToken() } }
      )
    );

    if (result.success && result.data) {
      const sessionUrl = (result.data as any).session_url;
      window.location.href = sessionUrl;
    } else {
      console.error('Order placement failed:', result.error);
      this.showPopupMessage('Error: ' + (result.error || 'Unknown error'), 'error');
    }
  }
}
