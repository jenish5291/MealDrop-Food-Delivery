import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import axios from 'axios';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-verify',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="verify">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .verify {
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .spinner {
      width: 50px;
      height: 50px;
      border: 3px solid #f3f3f3;
      border-top: 3px solid #ff6347;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class VerifyComponent implements OnInit {
  success = '';
  orderId = '';

  constructor(
    private storeService: StoreService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.success = params['success'];
      this.orderId = params['orderId'];
      this.verifyPayment();
    });
  }

  async verifyPayment(): Promise<void> {
    try {
      const response = await axios.post(
        `${this.storeService['url']}/api/order/verify`,
        { success: this.success, orderId: this.orderId }
      );
      if (response.data.success) {
        // Mark WELCOME10 coupon as used after successful order
        localStorage.setItem('welcome10Used', 'true');
        // Clear the cart after successful order
        this.storeService.cartItems$.subscribe(items => {
          Object.keys(items).forEach(itemId => {
            this.storeService.removeFromCart(itemId);
          });
        }).unsubscribe();
        this.router.navigate(['/myorders']);
      } else {
        // Payment failed or cancelled - redirect to my orders page
        this.router.navigate(['/myorders']);
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      this.router.navigate(['/myorders']);
    }
  }
}

