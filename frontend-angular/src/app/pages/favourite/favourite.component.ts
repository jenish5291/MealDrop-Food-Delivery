import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FoodItemComponent } from '../../components/food-item/food-item.component';
import { StoreService, getImageUrl, FoodItem } from '../../services/store.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-favourite',
  standalone: true,
  imports: [CommonModule, RouterLink, FoodItemComponent],
  template: `
    <div class="favourite-page">
      <div class="favourite-header">
        <h2>My Favourites</h2>
        <p>Your saved items</p>
      </div>
      
      @if (favouriteItems.length > 0) {
        <div class="favourite-content">
          <div class="food-display-list">
            @for (item of favouriteItems; track item._id) {
              <app-food-item 
                [id]="item._id" 
                [name]="item.name" 
                [description]="item.description" 
                [price]="item.price" 
                [image]="getImageUrl(item.image)">
              </app-food-item>
            }
          </div>
        </div>
      } @else {
        <div class="empty-favourite">
          <div class="empty-icon">
            <img src="assets/favorite.png" alt="No favourites" />
          </div>
          <h3>No Favourites Yet</h3>
          <p>Start adding items to your favourites by clicking the heart icon on any food item!</p>
          <a routerLink="/" class="browse-btn">Browse Menu</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .favourite-page {
      padding: 40px 60px;
      min-height: 70vh;
      background: #f8f9fa;
    }
    
    .favourite-header {
      text-align: center;
      margin-bottom: 40px;
    }
    
    .favourite-header h2 {
      font-size: 36px;
      color: #333;
      margin-bottom: 10px;
      font-weight: 700;
    }
    
    .favourite-header p {
      color: #888;
      font-size: 16px;
    }
    
    .favourite-content {
      padding: 20px 0;
    }
    
    .food-display-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 35px;
      margin-top: 25px;
    }
    
    .empty-favourite {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 20px;
      text-align: center;
      background: white;
      border-radius: 20px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.05);
    }
    
    .empty-icon {
      width: 100px;
      height: 100px;
      background: linear-gradient(135deg, #fff5f5, #ffe8e8);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 25px;
    }
    
    .empty-icon img {
      width: 50px;
      opacity: 0.5;
    }
    
    .empty-favourite h3 {
      font-size: 24px;
      color: #333;
      margin-bottom: 12px;
    }
    
    .empty-favourite p {
      color: #888;
      font-size: 16px;
      max-width: 400px;
      line-height: 1.6;
      margin-bottom: 30px;
    }
    
    .browse-btn {
      display: inline-block;
      padding: 14px 40px;
      background: linear-gradient(135deg, #ff6b6b, #ff4757);
      color: white;
      text-decoration: none;
      border-radius: 30px;
      font-weight: 600;
      font-size: 16px;
      transition: all 0.3s ease;
      box-shadow: 0 5px 20px rgba(255, 71, 87, 0.3);
    }
    
    .browse-btn:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(255, 71, 87, 0.4);
    }
    
    /* Responsive Styles */
    @media (max-width: 992px) {
      .favourite-page {
        padding: 30px 40px;
      }
      .food-display-list {
        grid-template-columns: repeat(2, 1fr);
        gap: 25px;
      }
    }
    
    @media (max-width: 768px) {
      .favourite-page {
        padding: 20px;
      }
      .favourite-header h2 {
        font-size: 28px;
      }
      .food-display-list {
        grid-template-columns: repeat(2, 1fr);
        gap: 15px;
      }
      .empty-favourite {
        padding: 40px 15px;
      }
    }
    
    @media (max-width: 600px) {
      .food-display-list {
        grid-template-columns: 1fr;
      }
    }
    
    @media (max-width: 480px) {
      .favourite-page {
        padding: 15px;
      }
      .favourite-header h2 {
        font-size: 24px;
      }
      .favourite-header p {
        font-size: 14px;
      }
    }
  `]
})
export class FavouriteComponent implements OnDestroy {
  favouriteItems: FoodItem[] = [];
  private favouriteSubscription: Subscription;
  private foodListSubscription: Subscription;

  constructor(private storeService: StoreService) {
    // Subscribe to food list changes first
    this.foodListSubscription = this.storeService.foodList$.subscribe(() => {
      this.updateFavouriteItems();
    });

    // Subscribe to favourite items changes
    this.favouriteSubscription = this.storeService.favouriteItems$.subscribe(() => {
      this.updateFavouriteItems();
    });

    // Initial load
    this.updateFavouriteItems();
  }

  private updateFavouriteItems(): void {
    this.favouriteItems = this.storeService.getFavouriteItemsList();
  }

  ngOnDestroy(): void {
    if (this.favouriteSubscription) {
      this.favouriteSubscription.unsubscribe();
    }
    if (this.foodListSubscription) {
      this.foodListSubscription.unsubscribe();
    }
  }

  getImageUrl(image: string): string {
    return getImageUrl(image);
  }
}

