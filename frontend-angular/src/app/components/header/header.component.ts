import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface PromoSlide {
  image: string;
  title: string;
  description: string;
  buttonText: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="header" [style.background-image]="'url(/assets/' + slides[currentSlide].image + ')'">
      <div class="header-overlay"></div>
      <div class="header-contents">
        <h2>{{ slides[currentSlide].title }}</h2>
        <p>{{ slides[currentSlide].description }}</p>
        <button (click)="scrollToMenu()">{{ slides[currentSlide].buttonText }}</button>
      </div>

      <div class="slide-nav">
        @for (slide of slides; track $index) {
          <button class="slide-dot" [class.active]="$index === currentSlide" (click)="goToSlide($index)"></button>
        }
      </div>

      <button class="slide-arrow left" (click)="prevSlide()">&#10094;</button>
      <button class="slide-arrow right" (click)="nextSlide()">&#10095;</button>
    </div>
  `,
  styles: [`
    .header { height: 550px; display: flex; align-items: center; position: relative; background-size: cover; background-position: center; background-repeat: no-repeat; transition: background-image 0.6s ease-in-out; }
    .header-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(135deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.15) 100%); z-index: 1; }
    .header-contents { position: relative; z-index: 2; max-width: 650px; margin-left: 100px; color: white; animation: fadeIn 0.8s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .header-contents h2 { font-size: 52px; font-weight: 700; margin-bottom: 20px; line-height: 1.2; }
    .header-contents p { font-size: 20px; margin-bottom: 35px; line-height: 1.6; opacity: 0.95; }
    .header-contents button { background: #ff6347; color: white; padding: 18px 40px; border-radius: 30px; border: none; font-size: 18px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 15px rgba(255, 99, 71, 0.3); }
    .header-contents button:hover { background: #e5533d; transform: translateY(-3px); box-shadow: 0 6px 20px rgba(255, 99, 71, 0.4); }
    .slide-nav { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); display: flex; gap: 12px; z-index: 2; }
    .slide-dot { width: 12px; height: 12px; border-radius: 50%; background: rgba(255, 255, 255, 0.5); border: none; cursor: pointer; transition: all 0.3s ease; }
    .slide-dot:hover { background: rgba(255, 255, 255, 0.8); }
    .slide-dot.active { background: #ff6347; transform: scale(1.2); }
    .slide-arrow { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255, 255, 255, 0.2); color: white; border: none; width: 50px; height: 50px; border-radius: 50%; font-size: 24px; cursor: pointer; transition: all 0.3s ease; backdrop-filter: blur(5px); z-index: 2; }
    .slide-arrow:hover { background: rgba(255, 255, 255, 0.4); transform: translateY(-50%) scale(1.1); }
    .slide-arrow.left { left: 30px; }
    .slide-arrow.right { right: 30px; }

    @media (max-width: 1024px) {
      .header { height: 450px; }
      .header-contents { margin-left: 60px; max-width: 500px; }
      .header-contents h2 { font-size: 40px; }
      .header-contents p { font-size: 18px; margin-bottom: 25px; }
      .header-contents button { padding: 14px 30px; font-size: 16px; }
    }

    @media (max-width: 768px) {
      .header { height: 380px; }
      .header-contents { margin-left: 30px; margin-right: 30px; max-width: none; text-align: center; }
      .header-contents h2 { font-size: 32px; }
      .header-contents p { font-size: 16px; margin-bottom: 20px; line-height: 1.5; }
      .header-contents button { padding: 12px 28px; font-size: 15px; }
      .slide-arrow { width: 40px; height: 40px; font-size: 20px; }
      .slide-arrow.left { left: 15px; }
      .slide-arrow.right { right: 15px; }
    }

    @media (max-width: 480px) {
      .header { height: 320px; }
      .header-contents { margin-left: 20px; margin-right: 20px; }
      .header-contents h2 { font-size: 24px; margin-bottom: 15px; }
      .header-contents p { font-size: 14px; margin-bottom: 18px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      .header-contents button { padding: 10px 24px; font-size: 14px; border-radius: 25px; }
      .slide-nav { bottom: 20px; }
      .slide-dot { width: 10px; height: 10px; }
      .slide-arrow { width: 35px; height: 35px; font-size: 18px; }
    }
  `]
})
export class HeaderComponent implements OnInit, OnDestroy {
  currentSlide = 0;
  private autoSlideInterval: any;
  private readonly slideInterval = 4000;

  slides: PromoSlide[] = [
    { image: 'food_30.png', title: 'Order Your Favourite Food Here', description: 'Discover the best culinary experiences with fresh ingredients, authentic recipes, and fast delivery right to your doorstep.', buttonText: 'View Menu' },
    { image: 'food_18.png', title: 'Fresh & Delicious Meals', description: 'From gourmet burgers to healthy salads, enjoy restaurant-quality food made with love and delivered hot to your home.', buttonText: 'Order Now' },
    { image: 'food_12.png', title: 'Special Offers Every Day', description: 'Get exclusive deals on your favorite dishes. Sign up now and enjoy special discounts on your first order!', buttonText: 'See Offers' }
  ];

  goToSlide(index: number): void { this.currentSlide = index; }
  nextSlide(): void { this.currentSlide = (this.currentSlide + 1) % this.slides.length; }
  prevSlide(): void { this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length; }
  scrollToMenu(): void { this.router.navigate(['/menu']); }

  constructor(private router: Router) {}

  ngOnInit(): void { this.startAutoSlide(); }
  ngOnDestroy(): void { this.stopAutoSlide(); }
  private startAutoSlide(): void { this.autoSlideInterval = setInterval(() => { this.nextSlide(); }, this.slideInterval); }
  private stopAutoSlide(): void { if (this.autoSlideInterval) { clearInterval(this.autoSlideInterval); } }
}
