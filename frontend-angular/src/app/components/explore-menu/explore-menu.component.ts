import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface MenuItem {
  menu_name: string;
  menu_image: string;
}

@Component({
  selector: 'app-explore-menu',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="explore-menu" id="explore-menu">
      <div class="explore-header">
        <h1>Explore Our Menu</h1>
        <p>Discover a world of flavors with our carefully curated dishes. 
          From fresh salads to mouth-watering desserts, we have something for everyone. 
          Browse through our diverse categories and find your next favorite meal!</p>
      </div>
      
      <div class="menu-list">
        @for (item of menuList; track item.menu_name) {
          <div class="menu-item" (click)="setCategory(item.menu_name)">
            <div class="menu-image-container">
              <img [src]="item.menu_image" [alt]="item.menu_name" class="menu-image" />
            </div>
            <span class="menu-name">{{ item.menu_name }}</span>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .explore-menu { 
      padding: 50px 8%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    .explore-header {
      margin-bottom: 40px;
    }
    .explore-header h1 { 
      font-size: 48px; 
      color: #ffffff; 
      margin-bottom: 15px; 
      font-weight: 800;
      letter-spacing: -1px;
      position: relative;
      display: inline-block;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }
  
    .explore-header p { 
      font-size: 18px; 
      color: #f0f0f0; 
      line-height: 1.7;
      max-width: 700px;
      margin-top: 20px;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
    }
    .menu-list { 
      display: flex; 
      flex-wrap: wrap; 
      gap: 20px; 
    }
    .menu-item { 
      cursor: pointer; 
      display: flex; 
      align-items: center; 
      gap: 12px;
      padding: 12px 20px;
      border-radius: 50px;
      background: rgba(255, 255, 255, 0.95);
      border: 2px solid rgba(255, 255, 255, 0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .menu-item:hover { 
      transform: translateY(-3px);
      background: #ffd700;
      border-color: #ffd700;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }
    .menu-image-container { 
      width: 45px; 
      height: 45px; 
      border-radius: 50%; 
      overflow: hidden; 
      border: 2px solid #764ba2;
      flex-shrink: 0;
    }
    .menu-item:hover .menu-image-container {
      border-color: #fff;
    }
    .menu-image { 
      width: 100%; 
      height: 100%; 
      object-fit: cover; 
    }
    .menu-name { 
      font-size: 16px; 
      font-weight: 600; 
      color: #333;
    }
    .menu-item:hover .menu-name {
      color: #333;
    }
    
    @media (max-width: 1024px) {
      .explore-menu { padding: 40px 6%; }
      .explore-header h1 { font-size: 36px; }
      .explore-header p { font-size: 16px; }
      .menu-item { padding: 10px 16px; }
      .menu-image-container { width: 40px; height: 40px; }
    }
    
    @media (max-width: 768px) {
      .explore-menu { padding: 30px 5%; }
      .explore-header h1 { font-size: 28px; }
      .explore-header p { font-size: 14px; }
      .menu-list { gap: 12px; }
      .menu-item { 
        padding: 8px 14px; 
        border-radius: 40px;
      }
      .menu-image-container { width: 32px; height: 32px; }
      .menu-name { font-size: 14px; }
    }
  `]
})
export class ExploreMenuComponent {
  @Input() category = 'All';
  @Input() setCategory: (cat: string) => void = () => {};

  menuList: MenuItem[] = [
    { menu_name: "Salad", menu_image: "assets/menu_1.png" },
    { menu_name: "Rolls", menu_image: "assets/menu_2.png" },
    { menu_name: "Deserts", menu_image: "assets/menu_3.png" },
    { menu_name: "Sandwich", menu_image: "assets/menu_4.png" },
    { menu_name: "Cake", menu_image: "assets/menu_5.png" },
    { menu_name: "Pure Veg", menu_image: "assets/menu_6.png" },
    { menu_name: "Pasta", menu_image: "assets/menu_7.png" },
    { menu_name: "Noodles", menu_image: "assets/menu_8.png" }
  ];
}
