import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="navbar">
      <img src="assets/MealDrop.png" alt="" class="logo" />
    </div>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0px;
      background: #fff;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .logo {
      width: 200px;
    }
  `]
})
export class NavbarComponent {}