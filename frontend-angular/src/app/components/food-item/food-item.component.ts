import { Component, Input, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService } from '../../services/store.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-food-item',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="food-item">
      <!-- Notification Container -->
      <div class="notification-container">
        @for (notification of notifications; track notification.id) {
          <div class="notification" [class]="'notification-' + notification.type">
            <span>{{ notification.message }}</span>
          </div>
        }
      </div>
      
      <!-- Confirmation Popup -->
      @if (showConfirmPopup) {
        <div class="popup-overlay" (click)="cancelRemove()">
          <div class="popup-content" (click)="$event.stopPropagation()">
            <div class="popup-icon">🗑️</div>
            <h3>Remove from Cart?</h3>
            <p>Are you sure you want to remove <strong>{{ name }}</strong> from your cart?</p>
            <div class="popup-buttons">
              <button class="cancel-btn" (click)="cancelRemove()">Cancel</button>
              <button class="confirm-btn" (click)="confirmRemove()">Remove</button>
            </div>
          </div>
        </div>
      }
      
      <div class="food-item-img-container">
        <img [src]="image" class="food-item-image" alt="" />
        
        <!-- Heart Icon -->
        <div 
          class="heart-icon" 
          (click)="handleToggleFavourite()"
          [class.filled]="isFav"
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" 
              [attr.fill]="isFav ? '#ff4757' : 'none'"
              [attr.stroke]="isFav ? '#ff4757' : '#666'"
              stroke-width="2"
            />
          </svg>
        </div>
        
        <!-- Cart Icon - changes style when item is in cart -->
        <img 
          class="add" 
          [class.in-cart]="isInCart"
          src="assets/cart.png" 
          (click)="handleAddToCart()" 
          [alt]="isInCart ? 'Remove from cart' : 'Add to cart'"
        />
      </div>
      <div class="food-item-info">
        <div class="food-item-name-rating">
          <p>{{ name }}</p>
          <div class="star">
            <img src="assets/rating_starts.png" alt="" />
          </div>
        </div>
        <p class="food-item-desc">{{ description }}</p>
        <p class="food-item-price">\${{ price }}</p>
      </div>
    </div>
  `,
  styles: [`
    .food-item {
      background: white;
      border-radius: 15px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
      overflow: hidden;
      transition: transform 0.3s;
    }
    .food-item:hover {
      transform: translateY(-5px);
    }
    .food-item-img-container {
      position: relative;
    }
    .food-item-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
    }
    .heart-icon {
      position: absolute;
      top: 8px;
      right: 10px;
      cursor: pointer;
      z-index: 10;
      transition: transform 0.2s;
      background: white;
      border-radius: 90%;
      padding: 6px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.15);
    }
    .heart-icon:hover {
      transform: scale(1.1);
    }
    .add {
      position: absolute;
      bottom: 10px;
      right: 10px;
      width: 40px;
      cursor: pointer;
      background: white;
      border-radius: 50%;
      padding: 5px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .add:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    }
    .add.in-cart {
      filter: invert(29%) sepia(96%) saturate(1692%) hue-rotate(346deg) brightness(96%) contrast(101%);
    }
    .add.in-cart:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 10px rgba(255, 99, 71, 0.4);
    }
    .food-item-counter {
      position: absolute;
      bottom: 10px;
      right: 10px;
      display: flex;
      align-items: center;
      gap: 8px;
      background: white;
      padding: 5px 10px;
      border-radius: 20px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    .food-item-counter img {
      width: 25px;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .food-item-counter img:hover {
      transform: scale(1.1);
    }
    .food-item-counter p {
      font-weight: 600;
      font-size: 14px;
    }
    .food-item-info {
      padding: 15px;
    }
    .food-item-name-rating {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .food-item-name-rating p {
      font-weight: 600;
      font-size: 16px;
      color: #333;
    }
    .star img {
      width: 20px;
    }
    .food-item-desc {
      color: #888;
      font-size: 13px;
      margin-bottom: 10px;
    }
    .food-item-price {
      color: #ff6347;
      font-weight: 700;
      font-size: 18px;
    }
    
    /* Notification Styles */
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 500px;
    }
    .notification {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 12px 20px;
      border-radius: 10px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease-out;
      font-weight: 500;
      font-size: 16px;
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
    
    /* Confirmation Popup Styles */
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
      z-index: 2000;
    }
    .popup-content {
      background: white;
      padding: 30px 40px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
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
      margin: 0 0 25px 0;
      font-size: 16px;
      line-height: 1.5;
    }
    .popup-content strong {
      color: #ff6347;
    }
    .popup-buttons {
      display: flex;
      gap: 15px;
      justify-content: center;
    }
    .cancel-btn {
      background: #e5e7eb;
      color: #374151;
      border: none;
      padding: 12px 30px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      width: auto;
      margin-top: 0;
    }
    .cancel-btn:hover {
      background: #d1d5db;
    }
    .confirm-btn {
      background: #ef4444;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      width: auto;
      margin-top: 0;
    }
    .confirm-btn:hover {
      background: #dc2626;
    }
  `]
})
export class FoodItemComponent implements OnDestroy, OnChanges {
  private _id = '';
  @Input() 
  set id(value: string) {
    this._id = value;
    // Update isFav when id changes
    this.isFav = this.storeService.isFavourite(value);
  }
  get id(): string {
    return this._id;
  }
  @Input() name = '';
  @Input() price = 0;
  @Input() description = '';
  @Input() image = '';

  cartItems: {[key: string]: number} = {};
  isFav = false;
  private favouriteSubscription: Subscription;
  private cartSubscription: Subscription;
  
  // Notifications
  notifications: Array<{id: number, message: string, type: 'success' | 'error' | 'info'}> = [];
  private notificationId = 0;
  
  // Confirmation popup
  showConfirmPopup = false;
  
  // Computed property for cart status
  get isInCart(): boolean {
    return !!this.cartItems[this.id];
  }

  constructor(
    public storeService: StoreService,
    private cdr: ChangeDetectorRef
  ) {
    // Subscribe to cart items
    this.cartSubscription = this.storeService.cartItems$.subscribe((items: {[key: string]: number}) => {
      this.cartItems = items;
      this.cdr.detectChanges();
    });

    // Subscribe to favourite items and update isFav
    this.favouriteSubscription = this.storeService.favouriteItems$.subscribe((items: {[key: string]: number}) => {
      // Always update isFav regardless of id being set
      // Use the current id value (might be empty during initial subscription)
      this.isFav = !!items[this.id];
      this.cdr.detectChanges();
    });
  }

  // Additional: Update isFav whenever id input changes
  ngOnChanges(): void {
    // When id is set, update isFav immediately
    if (this.id) {
      this.isFav = this.storeService.isFavourite(this.id);
      this.cdr.detectChanges();
    }
  }

  ngOnDestroy(): void {
    // Clean up subscriptions to prevent memory leaks
    if (this.favouriteSubscription) {
      this.favouriteSubscription.unsubscribe();
    }
    if (this.cartSubscription) {
      this.cartSubscription.unsubscribe();
    }
  }

  handleAddToCart(): void {
    if (!this.storeService.requireLogin()) {
      return;
    }
    
    // Check if item already exists in cart
    const isInCart = !!this.cartItems[this.id];
    
    if (isInCart) {
      // Show confirmation popup instead of directly removing
      this.showConfirmPopup = true;
      this.cdr.detectChanges();
    } else {
      // Add item to cart
      this.storeService.addToCart(this.id);
      this.showNotification(`${this.name} added to cart!`, 'success');
    }
  }
  
  confirmRemove(): void {
    this.storeService.addToCart(this.id);
    this.showConfirmPopup = false;
    this.showNotification(`${this.name} removed from cart!`, 'error');
    this.cdr.detectChanges();
  }
  
  cancelRemove(): void {
    this.showConfirmPopup = false;
    this.cdr.detectChanges();
  }

  // Notification methods
  showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const id = ++this.notificationId;
    this.notifications.push({ id, message, type });
    setTimeout(() => { this.removeNotification(id); }, 3000);
    this.cdr.detectChanges();
  }

  removeNotification(id: number): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.cdr.detectChanges();
  }

  handleToggleFavourite(): void {
    if (!this.storeService.requireLogin()) {
      return;
    }
    this.storeService.toggleFavourite(this.id);
  }
}

