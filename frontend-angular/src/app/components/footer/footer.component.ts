import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="footer" id="footer">
      <div class="footer-content">
        <!-- Left Section: Logo and Description -->
        <div class="footer-left">
          <img src="assets/MealDrop.png" alt="MealDrop Logo" class="footer-logo" />
          <p>We serve the finest cuisines prepared with fresh, high-quality ingredients. 
             Our commitment to exceptional taste and speedy delivery has made us a favorite 
             among food lovers everywhere.</p>
          <div class="footer-social-icons">
            <a href="#" class="social-link">
              <img src="assets/facebook_icon.png" alt="Facebook" />
            </a>
            <a href="#" class="social-link">
              <img src="assets/twitter_icon.png" alt="Twitter" />
            </a>
            <a href="#" class="social-link">
              <img src="assets/linkedin_icon.png" alt="LinkedIn" />
            </a>
          </div>
        </div>

        <!-- Right Section: Links and Contact (Beside logo with space) -->
        <div class="footer-right">
          <div class="footer-links">
            <div class="link-group1">
              <h2>COMPANY</h2>
              <ul>
                <li><a (click)="goHome($event)">Home</a></li>
                <li><a (click)="goMenu($event)">Menu</a></li>
                <li><a href="#">About us</a></li>
                <li><a href="#">Delivery</a></li>
                <li><a href="#">Privacy Policy</a></li>
              </ul>
            </div>
            <div class="link-group2">
              <h2>GET IN TOUCH</h2>
              <ul>
                <li>+94 765489545</li>
                <li>mealdrop&#64;gmail.com</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .footer {
      background: #323232;
      color: #d1d1d1;
      padding: 60px 80px;
      margin-top: 80px;
    }
    
    .footer-content {
      display: flex;
      justify-content: flex-start;
      gap: 280px;
      flex-wrap: wrap;
    }
    
    .footer-left {
      flex: 0 0 auto;
      max-width: 600px;
    }
    
    .footer-logo {
      width: 200px;
      margin-bottom: 25px;
    }
    
    .footer-left p {
      color: #d1d1d1;
      font-size: 18px;
      line-height: 1.8;
      margin: 25px 0;
    }
    
    .footer-social-icons {
      display: flex;
      gap: 18px;
      margin-top: 30px;
    }
    
    .social-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 50px;
      height: 50px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      transition: all 0.3s ease;
    }
    
    .social-link:hover {
      background: #ff6347;
      transform: translateY(-3px);
    }
    
    .social-link img {
      width: 26px;
      height: 26px;
    }
    
    .footer-right {
      flex: 0 0 auto;
      display: flex;
      align-items: flex-start;
    }
    
    .footer-links {
      display: flex;
      gap: 120px;
      flex-wrap: wrap;
    }
    
    .link-group1 h2 {
      color: white;
      font-size: 25px;
      font-weight: 600;
      margin-bottom: 25px;
      margin-right: 120px;
    }
    
    .link-group1 ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    
    .link-group1 ul li {
      color: #d1d1d1;
      margin-bottom: 18px;
      font-size: 20px;
    }
    
    .link-group1 ul li a{
      color: #d1d1d1;
      text-decoration: none;
      transition: all 0.3s ease;
      display: inline-block;
      cursor: pointer;
    }
    
    .link-group1 ul li a:hover {
      color: white;
      transform: translateX(8px);
    }
    
    .link-group2 h2 {
      color: white;
      font-size: 25px;
      font-weight: 600;
      margin-bottom: 25px;
    }
    
    .link-group2 ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    
    .link-group2 ul li {
      color: #d1d1d1;
      margin-bottom: 18px;
      font-size: 20px;
    }
    
    .link-group2 ul li a{
      color: #d1d1d1;
      text-decoration: none;
      transition: all 0.3s ease;
      display: inline-block;
    }
    
    .link-group2 ul li:hover {
      color: white;
      transform: translateX(8px);
    }

    hr {
      border: none;
      border-top: 1px solid #444;
      margin: 45px 0;
    }
    
    .footer-copyright {
      text-align: center;
      color: #888;
      font-size: 16px;
    }
    
    @media (max-width: 1000px) {
      .footer-content {
        gap: 50px;
      }
      
      .footer-links {
        gap: 50px;
      }
    }
    
    @media (max-width: 900px) {
      .footer-content {
        flex-direction: column;
        gap: 50px;
      }
      
      .footer-left {
        max-width: 100%;
      }
      
      .footer-right {
        width: 100%;
      }
    }
    
    @media (max-width: 600px) {
      .footer {
        padding: 40px 25px;
      }
      
      .footer-links {
        flex-direction: column;
        gap: 40px;
      }
      
      .link-group ul li {
        margin-bottom: 14px;
      }
    }
  `]
})
export class FooterComponent {
  constructor(private router: Router) {}

  goHome(event: Event): void {
    event.preventDefault();
    // Navigate to home and scroll to top smoothly
    this.router.navigate(['/']).then(() => {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    });
  }

  goMenu(event: Event): void {
    event.preventDefault();
    // Navigate to menu and scroll to top smoothly
    this.router.navigate(['/menu']).then(() => {
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    });
  }
}
