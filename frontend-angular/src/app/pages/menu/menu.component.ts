import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FoodItemComponent } from '../../components/food-item/food-item.component';
import { StoreService, getImageUrl } from '../../services/store.service';
import { ExploreMenuComponent } from '../../components/explore-menu/explore-menu.component';

interface FoodItem {
  _id: string;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FoodItemComponent, ExploreMenuComponent],
  template: `
    <div class="menu-page">
      <!-- Using Explore Menu Component -->
      <app-explore-menu 
        [category]="selectedCategory" 
        [setCategory]="setCategory">
      </app-explore-menu>

      <!-- Search and Price Range Bar -->
      <div class="menu-toolbar">
        <div class="search-box">
          <img src="assets/search_icon.png" alt="Search" class="search-icon" />
          <input 
            type="text" 
            placeholder="Search food..." 
            [(ngModel)]="searchTerm"
            (input)="onSearch()"
            class="search-input"
          />
        </div>
        
        <!-- Price Range Slider -->
        <div class="price-range-container">
          <span class="sort-label">Price:</span>
          <div class="price-range-slider">
            <div class="price-inputs">
              <span class="price-value">\${{ minPrice }}</span>
              <span class="price-separator">-</span>
              <span class="price-value">\${{ maxPrice }}</span>
              <span class="result-count-inline">{{ filteredFoodList.length }} items</span>
            </div>
            <div class="slider-track">
              <input 
                type="range" 
                [min]="priceRangeMin" 
                [max]="priceRangeMax" 
                [(ngModel)]="minPrice"
                (input)="onPriceChange()"
                class="slider slider-min"
              />
              <input 
                type="range" 
                [min]="priceRangeMin" 
                [max]="priceRangeMax" 
                [(ngModel)]="maxPrice"
                (input)="onPriceChange()"
                class="slider slider-max"
              />
              <div class="slider-progress" 
                [style.left.%]="getMinPercent()" 
                [style.right.%]="100 - getMaxPercent()">
              </div>
            </div>
            <div class="price-labels">
              <span>\${{ priceRangeMin }}</span>
              <span>\${{ priceRangeMax }}</span>
            </div>
          </div>
      </div>

      <!-- Menu Items Grid -->
      <div class="menu-content">
        @if (filteredFoodList.length > 0) {
          <div class="food-display-list">
            @for (item of filteredFoodList; track item._id) {
              <app-food-item 
                [id]="item._id" 
                [name]="item.name" 
                [description]="item.description" 
                [price]="item.price" 
                [image]="getImageUrl(item.image)">
              </app-food-item>
            }
          </div>
        } @else {
          <div class="no-items">
            <div class="no-items-icon">
              <img src="assets/search_icon.png" alt="No results" />
            </div>
            <h3>No items found</h3>
            <p>Try adjusting your search or price range</p>
          </div>
        }
      </div>

      <!-- Back to Home Link -->
      <div class="back-link">
        <a routerLink="/">
          <img src="assets/selector_icon.png" alt="Back" /> Back to Home
        </a>
      </div>
    </div>
  `,
  styles: [`
    .menu-page {
      min-height: 100vh;
      background: #fff;
    }
    
    /* Menu Toolbar */
    .menu-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 60px;
      background: white;
      margin: 0;
      flex-wrap: wrap;
      gap: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .search-box {
      position: relative;
      flex: 1;
      max-width: 400px;
      min-width: 200px;
    }
    
    .search-box .search-icon {
      position: absolute;
      left: 15px;
      top: 50%;
      margin-left: 100px;
      transform: translateY(-50%);
      width: 18px;
      opacity: 0.5;
    }
    
    .search-box .search-input {
      width: 100%;
      margin-left: 100px;
      padding: 12px 15px 12px 45px;
      border: 2px solid #e0e0e0;
      border-radius: 25px;
      font-size: 14px;
      outline: none;
      transition: all 0.3s ease;
    }
    
    .search-box .search-input:focus {
      border-color: #ff6347;
      box-shadow: 0 3px 10px rgba(255, 99, 71, 0.1);
    }
    
    /* Price Range Slider */
    .price-range-container {
      width: 330px;
      display: flex;
      align-items: center;
      margin-right: 120px;
      gap: 15px;
    }
    
    .sort-label {
      color: #666;
      font-weight: 500;
      font-size: 18px;
      white-space: nowrap;
    }
    
    .price-range-slider {
      min-width: 270px;
    }
    
    .price-inputs {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    
    .price-value {
      background: #ff6347;
      color: white;
      padding: 4px 12px;
      border-radius: 15px;
      font-size: 13px;
      font-weight: 600;
    }
    
    .price-separator {
      color: #888;
      font-size: 14px;
    }
    
    .result-count-inline {
      color: #ff6347;
      font-size: 17px;
      font-weight: 600;
      margin-left: 12px;
    }
    
    .slider-track {
      position: relative;
      height: 6px;
      background: #e0e0e0;
      border-radius: 3px;
      margin: 8px 0;
    }
    
    .slider-progress {
      position: absolute;
      height: 100%;
      background: linear-gradient(90deg, #ff6347, #ffa502);
      border-radius: 3px;
    }
    
    .slider {
      position: absolute;
      width: 100%;
      height: 6px;
      background: none;
      pointer-events: none;
      -webkit-appearance: none;
      top: 0;
    }
    
    .slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      pointer-events: all;
      width: 18px;
      height: 18px;
      background: #ff6347;
      border-radius: 50%;
      cursor: pointer;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
    
    .slider::-moz-range-thumb {
      pointer-events: all;
      width: 18px;
      height: 18px;
      background: #ff6347;
      border-radius: 50%;
      cursor: pointer;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
    }
    
    .price-labels {
      display: flex;
      justify-content: space-between;
      font-size: 15px;
      color: #888;
      margin-top: 4px;
    }
    
    .result-count {
      color: #888;
      font-size: 14px;
      font-weight: 500;
    }
    
    .menu-content {
      padding: 30px 60px;
      margin: 20px 50px;
    }
    
    .food-display-list {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30px;
    }
    
    .no-items {
      text-align: center;
      padding: 80px 20px;
      background: white;
      border-radius: 20px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.05);
      grid-column: 1 / -1;
    }
    
    .no-items-icon {
      width: 80px;
      height: 80px;
      background: #f8f9fa;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      opacity: 0.5;
    }
    
    .no-items-icon img {
      width: 40px;
      filter: grayscale(100%);
    }
    
    .no-items h3 {
      font-size: 24px;
      color: #333;
      margin-bottom: 10px;
    }
    
    .no-items p {
      color: #888;
      font-size: 16px;
    }
    
    .back-link {
      display: flex;
      justify-content: center;
      text-align: center;
      margin-left: 750px;
      padding: 30px 20px 60px;
    }
    
    .back-link a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #ff6347;
      text-decoration: none;
      font-weight: 600;
      font-size: 16px;
      padding: 12px 25px;
      background: white;
      border-radius: 25px;
      box-shadow: 0 3px 10px rgba(255, 99, 71, 0.15);
      transition: all 0.3s ease;
    }
    
    .back-link a:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(255, 99, 71, 0.25);
    }
    
    .back-link img {
      width: 16px;
      transform: rotate(180deg);
    }
    
    /* Responsive Styles */
    @media (max-width: 1200px) {
      .food-display-list {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    
    @media (max-width: 992px) {
      .menu-toolbar {
        padding: 15px 30px;
      }
      .menu-content {
        padding: 20px 30px;
        margin: 15px 30px;
      }
      .food-display-list {
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
      }
    }
    
    @media (max-width: 768px) {
      .menu-toolbar {
        padding: 15px 20px;
        flex-direction: column;
        align-items: stretch;
        gap: 15px;
      }
      .search-box {
        max-width: 100%;
        width: 100%;
      }
      .price-range-container {
        flex-direction: column;
        align-items: stretch;
        width: 100%;
      }
      .sort-label {
        text-align: center;
      }
      .price-range-slider {
        width: 100%;
        min-width: 280px;
      }
      .price-inputs {
        flex-wrap: wrap;
        justify-content: center;
      }
      .result-count-inline {
        margin-left: 8px;
        font-size: 13px;
        white-space: nowrap;
      }
      .menu-content {
        padding: 15px 20px;
        margin: 15px 20px;
      }
      .food-display-list {
        gap: 15px;
      }
    }
    
    @media (max-width: 600px) {
      .food-display-list {
        grid-template-columns: 1fr;
      }
    }
    
    @media (max-width: 480px) {
      .menu-toolbar {
        padding: 12px 15px;
      }
      .menu-content {
        padding: 10px 15px;
        margin: 10px 15px;
      }
      .price-range-slider {
        min-width: 150px;
      }
      .price-value {
        padding: 3px 10px;
        font-size: 12px;
      }
      .back-link {
        padding: 20px 15px 40px;
        text-align: center;
      }
      .back-link a {
        font-size: 14px;
        padding: 10px 20px;
      }
    }
  `]
})
export class MenuComponent implements OnInit, OnDestroy {
  food_list: FoodItem[] = [];
  filteredFoodList: FoodItem[] = [];
  categories: string[] = [];
  selectedCategory = 'All';
  searchTerm = '';
  
  // Price range
  priceRangeMin = 0;
  priceRangeMax = 50;
  minPrice = 0;
  maxPrice = 50;

  private foodListSubscription?: Subscription;

  // Expose setCategory for the template
  setCategory = (cat: string): void => {
    this.filterCategory(cat === this.selectedCategory ? 'All' : cat);
  };

  constructor(private storeService: StoreService) {}

  ngOnInit(): void {
    // Refresh food list from backend to get latest updates
    this.storeService.refreshFoodList();
    
    // Subscribe to food list changes from store
    this.foodListSubscription = this.storeService.foodList$.subscribe((foodList) => {
      this.food_list = foodList;
      this.extractCategories();
      this.setPriceRange();
      this.filterFoodList();
    });
  }

  ngOnDestroy(): void {
    this.foodListSubscription?.unsubscribe();
  }

  extractCategories(): void {
    const categorySet = new Set<string>();
    this.food_list.forEach(item => {
      if (item.category) {
        categorySet.add(item.category);
      }
    });
    this.categories = Array.from(categorySet).sort();
  }

  setPriceRange(): void {
    if (this.food_list.length > 0) {
      const prices = this.food_list.map(item => item.price);
      this.priceRangeMin = Math.min(...prices);
      this.priceRangeMax = Math.max(...prices);
      this.minPrice = this.priceRangeMin;
      this.maxPrice = this.priceRangeMax;
    }
  }

  getMinPercent(): number {
    return ((this.minPrice - this.priceRangeMin) / (this.priceRangeMax - this.priceRangeMin)) * 100;
  }

  getMaxPercent(): number {
    return ((this.maxPrice - this.priceRangeMin) / (this.priceRangeMax - this.priceRangeMin)) * 100;
  }

  filterCategory(category: string): void {
    this.selectedCategory = category;
    this.filterFoodList();
  }

  onPriceChange(): void {
    // Ensure minPrice is always less than maxPrice
    if (this.minPrice > this.maxPrice) {
      const temp = this.minPrice;
      this.minPrice = this.maxPrice;
      this.maxPrice = temp;
    }
    this.filterFoodList();
  }

  onSearch(): void {
    this.filterFoodList();
  }

  filterFoodList(): void {
    let result = [...this.food_list];

    // Filter by category
    if (this.selectedCategory !== 'All') {
      result = result.filter(item => item.category === this.selectedCategory);
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(item => 
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term)
      );
    }

    // Filter by price range
    result = result.filter(item => 
      item.price >= this.minPrice && item.price <= this.maxPrice
    );

    this.filteredFoodList = result;
  }

  getImageUrl(image: string): string {
    return getImageUrl(image);
  }
}

