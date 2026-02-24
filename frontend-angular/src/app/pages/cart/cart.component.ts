import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StoreService, getImageUrl } from '../../services/store.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="cart">
      <div class="cart-items">
        <div class="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />
        @for (item of storeService.food_list; track item._id) {
          @if (cartItems[item._id] > 0) {
            <div>
            <div class="cart-items-title cart-items-item">
                <img [src]="getImageUrl(item.image)" alt="" id="img"/>
                <p>{{ item.name }}</p>
                <p>\${{ item.price }}</p>
                <div class="quantity-selector">
                  <img id="dec"
                    (click)="decreaseQuantity(item._id)" 
                    src="assets/remove_icon_red.png" 
                    alt="Decrease" 
                    class="qty-btn"
                  />
                  <span class="qty-value">{{ cartItems[item._id] }}</span>
                  <img id="inc"
                    (click)="increaseQuantity(item._id)" 
                    src="assets/add_icon_green.png" 
                    alt="Increase" 
                    class="qty-btn"
                  />
                </div>
                <p>\${{ item.price * cartItems[item._id] }}</p>
                <img [src]="getDeleteIconUrl()" alt="Remove" (click)="removeFromCart(item._id)" class="cross" />
              </div>
              <hr />
            </div>
          }
        }
      </div>
      <div class="cart-bottom">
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
                  <span class="remove-promo" (click)="removePromoCode()">✕</span>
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
          <button (click)="handleCheckout()">PROCEED TO CHECKOUT</button>
        </div>
        <div class="cart-promocode">
          <div>
            <p>If you have a promo code, enter it here</p>
            <div class="cart-promocode-input">
              <input type="text" placeholder="Promo Code" [(ngModel)]="promoCode" />
              <button (click)="applyPromoCode()">Apply</button>
            </div>
            <div class="promo-suggestions">
              <p class="promo-label">Available Offers:</p>
              <div class="promo-tags">
                @for (promo of promoCodes; track promo.code) {
                  <span class="promo-tag" (click)="selectPromo(promo.code)">
                    {{ promo.code }} - {{ promo.discount }}% OFF
                  </span>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Coupon Success Popup -->
    @if (showCouponPopup) {
      <div class="popup-overlay" (click)="closeCouponPopup()">
        <div class="popup-content" (click)="$event.stopPropagation()">
          <div class="popup-icon">🎉</div>
          <h3>Coupon Applied!</h3>
          <div class="popup-coupon-details">
            <p class="coupon-code">{{ appliedCouponCode }}</p>
            <p class="coupon-discount">{{ appliedCouponDiscount }}% OFF</p>
            <p class="coupon-savings">You save \${{ couponSavings }}</p>
          </div>
          <p class="popup-message">Coupon applied successfully!</p>
          <button class="popup-btn" (click)="closeCouponPopup()">Continue Shopping</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .cart {
      padding: 40px 60px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    #img{
      width: 75px;
      height: 75px;
      object-fit: cover;
      border-radius: 8px;
    }

    .cart-items-title {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr 1fr 1fr 1fr;
      align-items: center;
      padding: 15px 0;
      font-weight: 600;
      color: #333;
    }
    .cart-items-item {
      margin-top: 15px;
    }
    .cart-items-item img {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 8px;
    }

    #dec{
      width:40px;
      height:40px;
    }

    #inc{
      width:40px;
      height:40px;
    }

    .quantity-selector {
      width: 110px;
      display: flex;
      align-items: center;
      background: white;
      gap: 5px;
      padding: 0px;
      border-radius: 19px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      margin-right: 75px;
    }
    .qty-btn {
      width: 10px;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .qty-btn:hover {
      transform: scale(1.00);
    }
    .qty-value {
      min-width: 20px;
      text-align: center;
      font-weight: 600;
      font-size: 12px;
      color: #333;
    }
    .cross {
      cursor: pointer;
      width: 18px;
      height: 18px;
      transition: transform 0.2s;
    }
    .cross:hover {
      transform: scale(1.2);
    }
    .cart-bottom {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      gap: 40px;
    }
    .cart-total {
      flex: 1;
      max-width: 500px;
    }
    .cart-total h2 {
      margin-bottom: 20px;
      color: #333;
      font-size: 24px;
    }
    .cart-total-detail {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      font-size: 16px;
    }
    .discount-text {
      color: #28a745;
      font-weight: 600;
    }
    .applied-promo {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .remove-promo {
      cursor: pointer;
      color: #dc3545;
      font-size: 14px;
      font-weight: bold;
      padding: 2px 6px;
      border-radius: 50%;
      transition: all 0.2s;
    }
    .remove-promo:hover {
      background: #dc3545;
      color: white;
    }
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
      color: #28a745;
      margin: 0 0 20px 0;
      font-size: 24px;
    }
    .popup-coupon-details {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 15px;
    }
    .coupon-code {
      font-size: 20px;
      font-weight: bold;
      color: #ff6347;
      margin: 0;
    }
    .coupon-discount {
      font-size: 28px;
      font-weight: bold;
      color: #28a745;
      margin: 10px 0;
    }
    .coupon-savings {
      font-size: 16px;
      color: #666;
      margin: 0;
    }
    .popup-message {
      color: #666;
      margin-bottom: 20px;
    }
    .popup-btn {
      background: #ff6347;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    .popup-btn:hover {
      background: #e5533d;
    }
    button {
      width: 100%;
      padding: 18px;
      background: #ff6347;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 18px;
      font-weight: 600;
      margin-top: 25px;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(255, 99, 71, 0.3);
    }
    button:hover {
      background: #e5533d;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(255, 99, 71, 0.4);
    }
    button:active {
      transform: translateY(0);
    }
    .cart-promocode {
      flex: 1;
      max-width: 400px;
    }
    .cart-promocode p {
      margin-bottom: 15px;
      color: #666;
      font-size: 15px;
    }
    .cart-promocode-input {
      display: flex;
      gap: 10px;
    }
    .cart-promocode-input input {
      flex: 1;
      padding: 14px 18px;
      border: 2px solid #ddd;
      border-radius: 8px;
      font-size: 15px;
      transition: border-color 0.3s;
    }
    .cart-promocode-input input:focus {
      outline: none;
      border-color: #ff6347;
    }
    .cart-promocode-input button {
      width: auto;
      margin-top: 0;
      padding: 14px 30px;
      font-size: 15px;
    }
    .success-message {
      color: #28a745;
      font-size: 14px;
      margin-top: 8px;
      font-weight: 500;
    }
    .error-message {
      color: #dc3545;
      font-size: 14px;
      margin-top: 8px;
      font-weight: 500;
    }
    .promo-suggestions {
      margin-top: 15px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    .promo-label {
      font-size: 13px;
      color: #666;
      margin-bottom: 10px;
      font-weight: 500;
    }
    .promo-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .promo-tag {
      padding: 6px 12px;
      background: white;
      border: 1px solid #ff6347;
      border-radius: 20px;
      font-size: 12px;
      color: #ff6347;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 500;
    }
    .promo-tag:hover {
      background: #ff6347;
      color: white;
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: {[key: string]: number} = {};
  
  // Promo code properties
  promoCode: string = '';
  promoMessage: string = '';
  promoSuccess: boolean = false;
  discountPercent: number = 0;
  
  // Popup properties
  showCouponPopup: boolean = false;
  appliedCouponCode: string = '';
  appliedCouponDiscount: number = 0;
  couponSavings: string = '0.00';
  
  // Available promo codes (dynamically shown)
  allPromoCodes = [
    { code: 'WELCOME10', discount: 10, firstTimeOnly: true },
    { code: 'SAVE20', discount: 20 },
    { code: 'FIRST50', discount: 15 },
    { code: 'MEAL25', discount: 25 },
    { code: 'FREESHIP', discount: 5 }
  ];
  
  promoCodes: { code: string; discount: number }[] = [];

  constructor(public storeService: StoreService, private router: Router) {}

  ngOnInit(): void {
    this.storeService.cartItems$.subscribe((items: {[key: string]: number}) => this.cartItems = items);
    this.loadAvailablePromoCodes();
    
    // Load discount from localStorage if exists
    const savedDiscount = localStorage.getItem('appliedDiscount');
    if (savedDiscount) {
      try {
        const discountData = JSON.parse(savedDiscount);
        this.discountPercent = discountData.percent || 0;
        this.promoCode = discountData.code || '';
      } catch (e) {
        console.error('Error parsing discount data:', e);
      }
    }
  }
  
  loadAvailablePromoCodes(): void {
    const welcomeUsed = localStorage.getItem('welcome10Used') === 'true';
    
    if (welcomeUsed) {
      // WELCOME10 already used, show SAVE20 instead
      this.promoCodes = this.allPromoCodes.filter(p => p.code !== 'WELCOME10');
    } else {
      // First time user, show WELCOME10
      this.promoCodes = [...this.allPromoCodes];
    }
  }

  getImageUrl(image: string): string {
    return getImageUrl(image);
  }

  getDeleteIconUrl(): string {
    return 'assets/trash-bin.png';
  }

  removeFromCart(itemId: string): void {
    this.storeService.removeFromCart(itemId);
  }

  increaseQuantity(itemId: string): void {
    const currentQty = this.cartItems[itemId] || 0;
    this.storeService.updateQuantity(itemId, currentQty + 1);
  }

  decreaseQuantity(itemId: string): void {
    const currentQty = this.cartItems[itemId] || 0;
    if (currentQty > 1) {
      this.storeService.updateQuantity(itemId, currentQty - 1);
    } else {
      this.storeService.removeFromCart(itemId);
    }
  }

  getTotalCartAmount(): number {
    return this.storeService.getTotalCartAmount();
  }

  handleCheckout(): void {
    // Check if user is logged in before proceeding to checkout
    if (!this.storeService.requireLogin()) {
      return;
    }
    // If logged in, proceed to checkout
    this.navigateTo('/order');
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  selectPromo(code: string): void {
    this.promoCode = code;
    // Just populate the input, user must click Apply to confirm
  }

  applyPromoCode(): void {
    const validPromo = this.promoCodes.find(p => p.code.toUpperCase() === this.promoCode.toUpperCase());
    
    if (validPromo) {
      this.promoSuccess = true;
      this.discountPercent = validPromo.discount;
      
      // Save discount to localStorage for order page
      localStorage.setItem('appliedDiscount', JSON.stringify({
        code: validPromo.code,
        percent: validPromo.discount
      }));
      
      // Show popup with coupon details
      this.appliedCouponCode = validPromo.code;
      this.appliedCouponDiscount = validPromo.discount;
      const savings = (this.getTotalCartAmount() * validPromo.discount / 100);
      this.couponSavings = savings.toFixed(2);
      this.showCouponPopup = true;
    } else {
      this.promoSuccess = false;
      this.discountPercent = 0;
      this.promoMessage = 'Invalid promo code. Please try another.';
    }
  }

  closeCouponPopup(): void {
    this.showCouponPopup = false;
  }

  // Call this method after successful order completion
  markWelcomeCouponAsUsed(): void {
    localStorage.setItem('welcome10Used', 'true');
    this.loadAvailablePromoCodes();
  }

  getDiscountedTotal(): number {
    const subtotal = this.getTotalCartAmount();
    if (this.discountPercent > 0) {
      return subtotal - (subtotal * this.discountPercent / 100);
    }
    return subtotal;
  }

  removePromoCode(): void {
    this.discountPercent = 0;
    this.promoCode = '';
    this.promoMessage = '';
    // Clear discount from localStorage
    localStorage.removeItem('appliedDiscount');
  }
}
