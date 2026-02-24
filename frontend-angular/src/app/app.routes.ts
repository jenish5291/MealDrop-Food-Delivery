import { Routes, withInMemoryScrolling } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CartComponent } from './pages/cart/cart.component';
import { PlaceOrderComponent } from './pages/place-order/place-order.component';
import { VerifyComponent } from './pages/verify/verify.component';
import { MyOrdersComponent } from './pages/my-orders/my-orders.component';
import { FavouriteComponent } from './pages/favourite/favourite.component';
import { MenuComponent } from './pages/menu/menu.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ContactComponent } from './pages/contact/contact.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'cart', component: CartComponent },
  { path: 'order', component: PlaceOrderComponent },
  { path: 'verify', component: VerifyComponent },
  { path: 'myorders', component: MyOrdersComponent },
  { path: 'favourite', component: FavouriteComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'contact', component: ContactComponent },
  { path: '**', redirectTo: '' }
];

