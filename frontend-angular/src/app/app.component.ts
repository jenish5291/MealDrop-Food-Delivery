import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { LoginPopupComponent } from './components/login-popup/login-popup.component';
import { StoreService } from './services/store.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, NavbarComponent, FooterComponent, LoginPopupComponent],
  template: `
    @if (showLogin) {
      <app-login-popup (close)="closeLogin()"></app-login-popup>
    }
    <div class="app">
      <app-navbar (loginClick)="showLogin = true"></app-navbar>
      <router-outlet></router-outlet>
    </div>
    <app-footer></app-footer>
  `,
  styles: [`
    .app {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
  `]
})
export class AppComponent {
  showLogin = false;

  constructor(private storeService: StoreService) {
    this.storeService.token$.subscribe((token: string) => {
      // Token updated
    });
  }

  closeLogin(): void {
    this.showLogin = false;
  }
}

