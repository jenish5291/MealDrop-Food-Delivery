import { Component, Input, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { FoodItemComponent } from '../food-item/food-item.component';
import { StoreService, FoodItem } from '../../services/store.service';
import { getImageUrl } from '../../services/store.service';

@Component({
  selector: 'app-food-display',
  standalone: true,
  imports: [CommonModule, FoodItemComponent, RouterLink],
  template: `
    <div class="food-display" id="food-display">
      <div class="food-display-header">
        <h3>Top Dishes near you</h3>
        <a routerLink="/menu" class="view-all">View All →</a>
      </div>
      <div class="food-display-list">
        @for (item of getFirst12Foods(); track item._id) {
          @if (category === 'All' || category === item.category) {
            <app-food-item [id]="item._id" [name]="item.name" [description]="item.description" [price]="item.price" [image]="getImageUrl(item.image)"></app-food-item>
          }
        }
        @if (getFirst12Foods().length === 0) {
          <p class="no-results">No food items found matching your search.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .food-display { padding: 30px 60px; margin: 50px; }
    .food-display-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
    .food-display h3 { font-size: 28px; color: #333; font-weight: 600; margin: 0; }
    .view-all { color: #ff6347; font-size: 16px; font-weight: 600; text-decoration: none; transition: all 0.3s ease; }
    .view-all:hover { color: #e5533d; transform: translateX(5px); }
    .food-display-list { display: grid; grid-template-columns: repeat(4, 1fr); gap: 30px; margin-top: 25px; }
    @media (max-width: 1200px) { .food-display-list { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 900px) { .food-display-list { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px) { .food-display-list { grid-template-columns: 1fr; } }
    .no-results { grid-column: 1 / -1; text-align: center; color: #888; font-size: 18px; padding: 40px; }

    @media (max-width: 1024px) {
      .food-display { padding: 25px 40px; }
      .food-display h3 { font-size: 24px; }
      .food-display-list { gap: 25px; }
    }

    @media (max-width: 768px) {
      .food-display { padding: 20px; margin: 30px 20px; }
      .food-display h3 { font-size: 20px; }
      .food-display-header { flex-direction: row; align-items: center; }
      .food-display-list { gap: 15px; }
      .view-all { font-size: 14px; }
    }

    @media (max-width: 480px) {
      .food-display { padding: 15px; margin: 20px 15px; }
      .food-display h3 { font-size: 18px; }
      .food-display-header { margin-bottom: 15px; }
      .food-display-list { gap: 10px; }
      .view-all { font-size: 13px; }
    }
  `]
})
export class FoodDisplayComponent implements OnDestroy {
  @Input() category = 'All';
  private subscription?: Subscription;

  constructor(public storeService: StoreService) {
    // Subscribe to food list changes from backend
    this.subscription = this.storeService.foodList$.subscribe(() => {
      // Trigger change detection by re-reading the list
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  getFirst12Foods(): FoodItem[] {
    return this.storeService.getFilteredFoodList().slice(0, 12);
  }

  getFilteredFoodList(): FoodItem[] {
    return this.storeService.getFilteredFoodList();
  }

  getImageUrl(image: string): string {
    return getImageUrl(image);
  }
}
