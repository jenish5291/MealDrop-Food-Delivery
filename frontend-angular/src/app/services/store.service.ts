import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import axios from 'axios';

export interface FoodItem {
  _id: string;
  name: string;
  image: string;
  price: number;
  description: string;
  category: string;
}

export interface SavedAddress {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
  phone: string;
}

export interface User {
  name: string;
  email: string;
  image?: string;
}

export function getImageUrl(imagePath: string): string {
  if (!imagePath) return '';
  if (imagePath.startsWith('http') || imagePath.startsWith('assets/')) {
    return imagePath;
  }
  // Check if it's a local food image (food_*.png pattern)
  if (imagePath.match(/^food_\d+\.png$/i)) {
    return `assets/${imagePath}`;
  }
  return `http://localhost:4000/images/${imagePath}`;
}

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  private url = 'http://localhost:4000';

  // Default food list - shown initially, then updated from backend
  // Flag to track if we've already fetched from backend
  private hasFetchedFromBackend = false;

  food_list: FoodItem[] = [
    { _id: "1", name: "Greek salad", image: "food_1.png", price: 12, description: "Food provides essential nutrients", category: "Salad" },
    { _id: "2", name: "Veg salad", image: "food_2.png", price: 18, description: "Food provides essential nutrients", category: "Salad" },
    { _id: "3", name: "Clover Salad", image: "food_3.png", price: 16, description: "Food provides essential nutrients", category: "Salad" },
    { _id: "4", name: "Chicken Salad", image: "food_4.png", price: 24, description: "Food provides essential nutrients", category: "Salad" },
    { _id: "5", name: "Lasagna Rolls", image: "food_5.png", price: 14, description: "Food provides essential nutrients", category: "Rolls" },
    { _id: "6", name: "Peri Peri Rolls", image: "food_6.png", price: 12, description: "Food provides essential nutrients", category: "Rolls" },
    { _id: "7", name: "Chicken Rolls", image: "food_7.png", price: 20, description: "Food provides essential nutrients", category: "Rolls" },
    { _id: "8", name: "Veg Rolls", image: "food_8.png", price: 15, description: "Food provides essential nutrients", category: "Rolls" },
    { _id: "9", name: "Ripple Ice Cream", image: "food_9.png", price: 14, description: "Food provides essential nutrients", category: "Deserts" },
    { _id: "10", name: "Fruit Ice Cream", image: "food_10.png", price: 22, description: "Food provides essential nutrients", category: "Deserts" },
    { _id: "11", name: "Jar Ice Cream", image: "food_11.png", price: 10, description: "Food provides essential nutrients", category: "Deserts" },
    { _id: "12", name: "Vanilla Ice Cream", image: "food_12.png", price: 12, description: "Food provides essential nutrients", category: "Deserts" },
    { _id: "13", name: "Chicken Sandwich", image: "food_13.png", price: 12, description: "Food provides essential nutrients", category: "Sandwich" },
    { _id: "14", name: "Vegan Sandwich", image: "food_14.png", price: 18, description: "Food provides essential nutrients", category: "Sandwich" },
    { _id: "15", name: "Grilled Sandwich", image: "food_15.png", price: 16, description: "Food provides essential nutrients", category: "Sandwich" },
    { _id: "16", name: "Bread Sandwich", image: "food_16.png", price: 24, description: "Food provides essential nutrients", category: "Sandwich" },
    { _id: "17", name: "Cup Cake", image: "food_17.png", price: 14, description: "Food provides essential nutrients", category: "Cake" },
    { _id: "18", name: "Vegan Cake", image: "food_18.png", price: 12, description: "Food provides essential nutrients", category: "Cake" },
    { _id: "19", name: "Butterscotch Cake", image: "food_19.png", price: 20, description: "Food provides essential nutrients", category: "Cake" },
    { _id: "20", name: "Sliced Cake", image: "food_20.png", price: 15, description: "Food provides essential nutrients", category: "Cake" },
    { _id: "21", name: "Garlic Mushroom", image: "food_21.png", price: 14, description: "Food provides essential nutrients", category: "Pure Veg" },
    { _id: "22", name: "Fried Cauliflower", image: "food_22.png", price: 22, description: "Food provides essential nutrients", category: "Pure Veg" },
    { _id: "23", name: "Mix Veg Pulao", image: "food_23.png", price: 10, description: "Food provides essential nutrients", category: "Pure Veg" },
    { _id: "24", name: "Rice Zucchini", image: "food_24.png", price: 12, description: "Food provides essential nutrients", category: "Pure Veg" },
    { _id: "25", name: "Cheese Pasta", image: "food_25.png", price: 12, description: "Food provides essential nutrients", category: "Pasta" },
    { _id: "26", name: "Tomato Pasta", image: "food_26.png", price: 18, description: "Food provides essential nutrients", category: "Pasta" },
    { _id: "27", name: "Creamy Pasta", image: "food_27.png", price: 16, description: "Food provides essential nutrients", category: "Pasta" },
    { _id: "28", name: "Chicken Pasta", image: "food_28.png", price: 24, description: "Food provides essential nutrients", category: "Pasta" },
    { _id: "29", name: "Butter Noodles", image: "food_29.png", price: 14, description: "Food provides essential nutrients", category: "Noodles" },
    { _id: "30", name: "Veg Noodles", image: "food_30.png", price: 12, description: "Food provides essential nutrients", category: "Noodles" },
    { _id: "31", name: "Somen Noodles", image: "food_31.png", price: 20, description: "Food provides essential nutrients", category: "Noodles" },
    { _id: "32", name: "Cooked Noodles", image: "food_32.png", price: 15, description: "Food provides essential nutrients", category: "Noodles" }
  ];

  private cartItemsSubject = new BehaviorSubject<{[key: string]: number}>(this.loadCartFromLocalStorage());
  private favouriteItemsSubject = new BehaviorSubject<{[key: string]: number}>(this.loadFavouritesFromLocalStorage());
  private tokenSubject = new BehaviorSubject<string>(localStorage.getItem('token') || '');
  private searchTermSubject = new BehaviorSubject<string>('');
  private showLoginPopupSubject = new BehaviorSubject<boolean>(false);
  private userSubject = new BehaviorSubject<User | null>(this.loadUserFromLocalStorage());
  private foodListSubject = new BehaviorSubject<FoodItem[]>(this.food_list);

  cartItems$ = this.cartItemsSubject.asObservable();
  favouriteItems$ = this.favouriteItemsSubject.asObservable();
  token$ = this.tokenSubject.asObservable();
  searchTerm$ = this.searchTermSubject.asObservable();
  showLoginPopup$ = this.showLoginPopupSubject.asObservable();
  user$ = this.userSubject.asObservable();
  foodList$ = this.foodListSubject.asObservable();

  constructor() {
    this.loadInitialData();
  }

  private loadCartFromLocalStorage(): {[key: string]: number} {
    try {
      const stored = localStorage.getItem('cartItems');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private saveCartToLocalStorage(cart: {[key: string]: number}): void {
    localStorage.setItem('cartItems', JSON.stringify(cart));
  }

  private loadFavouritesFromLocalStorage(): {[key: string]: number} {
    try {
      const stored = localStorage.getItem('favouriteItems');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private saveFavouritesToLocalStorage(favourites: {[key: string]: number}): void {
    localStorage.setItem('favouriteItems', JSON.stringify(favourites));
  }

  private loadUserFromLocalStorage(): User | null {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  private saveUserToLocalStorage(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  private async loadInitialData() {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      this.tokenSubject.next(storedToken);
      await this.loadCartData(storedToken);
      await this.loadFavouriteData(storedToken);
      await this.fetchUserProfile();
    }
    await this.fetchFoodList();
  }

  getCartItems(): {[key: string]: number} {
    return this.cartItemsSubject.value;
  }

  getFavouriteItems(): {[key: string]: number} {
    return this.favouriteItemsSubject.value;
  }

  getToken(): string {
    return this.tokenSubject.value;
  }

  setToken(token: string): void {
    this.tokenSubject.next(token);
  }

  async addToCart(itemId: string): Promise<void> {
    const currentCart = this.cartItemsSubject.value;
    
    // If item already exists in cart, remove it (toggle behavior)
    if (currentCart[itemId]) {
      const { [itemId]: _, ...rest } = currentCart;
      this.cartItemsSubject.next(rest);
      this.saveCartToLocalStorage(rest);

      const token = this.getToken();
      if (token) {
        await this.authenticatedCall(() => 
          axios.post(`${this.url}/api/cart/remove`, { itemId }, { headers: { token: this.getToken() } })
        );
      }
      return;
    }
    
    // If item doesn't exist, add it to cart with quantity 1
    const newCart = { ...currentCart, [itemId]: 1 };
    this.cartItemsSubject.next(newCart);
    this.saveCartToLocalStorage(newCart);

    const token = this.getToken();
    if (token) {
      await this.authenticatedCall(() => 
        axios.post(`${this.url}/api/cart/add`, { itemId }, { headers: { token: this.getToken() } })
      );
    }
  }

  async removeFromCart(itemId: string): Promise<void> {
    // Completely remove the item from cart regardless of quantity
    const currentCart = this.cartItemsSubject.value;
    const { [itemId]: _, ...rest } = currentCart;
    this.cartItemsSubject.next(rest);
    this.saveCartToLocalStorage(rest);

    const token = this.getToken();
    if (token) {
      await this.authenticatedCall(() => 
        axios.post(`${this.url}/api/cart/remove`, { itemId }, { headers: { token: this.getToken() } })
      );
    }
  }

  async updateQuantity(itemId: string, quantity: number): Promise<void> {
    if (quantity < 1) {
      const currentCart = this.cartItemsSubject.value;
      const { [itemId]: _, ...rest } = currentCart;
      this.cartItemsSubject.next(rest);
      this.saveCartToLocalStorage(rest);

      const token = this.getToken();
      if (token) {
        await this.authenticatedCall(() => 
          axios.post(`${this.url}/api/cart/remove`, { itemId }, { headers: { token: this.getToken() } })
        );
      }
      return;
    }

    const currentCart = this.cartItemsSubject.value;
    const newCart = { ...currentCart, [itemId]: quantity };
    this.cartItemsSubject.next(newCart);
    this.saveCartToLocalStorage(newCart);

    const token = this.getToken();
    if (token) {
      await this.authenticatedCall(() => 
        axios.post(`${this.url}/api/cart/update`, { itemId, quantity }, { headers: { token: this.getToken() } })
      );
    }
  }

  getTotalCartAmount(): number {
    const cartItems = this.cartItemsSubject.value;
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = this.food_list.find(product => product._id === item);
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmount;
  }

  async addToFavourite(itemId: string): Promise<void> {
    const currentFavourites = this.favouriteItemsSubject.value;
    const newFavourites = { ...currentFavourites, [itemId]: 1 };
    this.favouriteItemsSubject.next(newFavourites);
    this.saveFavouritesToLocalStorage(newFavourites);

    const token = this.getToken();
    if (token) {
      await this.authenticatedCall(() => 
        axios.post(`${this.url}/api/favourite/add`, { itemId }, { headers: { token: this.getToken() } })
      );
    }
  }

  async removeFromFavourite(itemId: string): Promise<void> {
    const currentFavourites = this.favouriteItemsSubject.value;
    const { [itemId]: _, ...rest } = currentFavourites;
    this.favouriteItemsSubject.next(rest);
    this.saveFavouritesToLocalStorage(rest);

    const token = this.getToken();
    if (token) {
      await this.authenticatedCall(() => 
        axios.post(`${this.url}/api/favourite/remove`, { itemId }, { headers: { token: this.getToken() } })
      );
    }
  }

  async toggleFavourite(itemId: string): Promise<void> {
    const currentFavourites = this.favouriteItemsSubject.value;
    if (currentFavourites[itemId]) {
      await this.removeFromFavourite(itemId);
    } else {
      await this.addToFavourite(itemId);
    }
  }

  isFavourite(itemId: string): boolean {
    return !!this.favouriteItemsSubject.value[itemId];
  }

  getFavouriteCount(): number {
    return Object.keys(this.favouriteItemsSubject.value).length;
  }

  getFavouriteItemsList(): FoodItem[] {
    return this.food_list.filter(item => this.favouriteItemsSubject.value[item._id]);
  }

  private async loadFavouriteData(token: string): Promise<void> {
    const result = await this.authenticatedCall<{favouriteData: {[key: string]: number}}>(() => 
      axios.post(`${this.url}/api/favourite/get`, {}, { headers: { token: this.getToken() } })
    );
    
    if (result.success && result.data) {
      const favouriteData = (result.data as any).favouriteData || {};
      this.favouriteItemsSubject.next(favouriteData);
      this.saveFavouritesToLocalStorage(favouriteData);
    }
  }

  private async fetchFoodList(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/food/list`);
      if (response.data.success && response.data.data && response.data.data.length > 0) {
        this.food_list = response.data.data;
        this.foodListSubject.next(this.food_list);
        this.hasFetchedFromBackend = true;
      }
    } catch (error) {
      console.log('Using local food list');
    }
  }

  // Public method to refresh food list from backend
  async refreshFoodList(): Promise<void> {
    try {
      const response = await axios.get(`${this.url}/api/food/list`);
      if (response.data.success && response.data.data) {
        this.food_list = response.data.data;
        this.foodListSubject.next(this.food_list);
      }
    } catch (error) {
      console.log('Error refreshing food list');
    }
  }

  private async loadCartData(token: string): Promise<void> {
    const result = await this.authenticatedCall<{cartData: {[key: string]: number}}>(() => 
      axios.post(`${this.url}/api/cart/get`, {}, { headers: { token: this.getToken() } })
    );
    
    if (result.success && result.data) {
      const cartData = (result.data as any).cartData;
      if (cartData) {
        this.cartItemsSubject.next(cartData);
        this.saveCartToLocalStorage(cartData);
      }
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('cartItems');
    localStorage.removeItem('favouriteItems');
    localStorage.removeItem('user');
    this.tokenSubject.next('');
    this.cartItemsSubject.next({});
    this.favouriteItemsSubject.next({});
    this.userSubject.next(null);
  }

  async refreshToken(): Promise<boolean> {
    const currentToken = this.getToken();
    if (!currentToken) return false;

    try {
      const response = await axios.post(
        `${this.url}/api/user/refresh-token`,
        {},
        { headers: { token: currentToken } }
      );

      if (response.data.success) {
        const newToken = response.data.token;
        localStorage.setItem('token', newToken);
        this.tokenSubject.next(newToken);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  async authenticatedCall<T>(apiCall: () => Promise<any>): Promise<{ success: boolean; data?: T; error?: string }> {
    try {
      const response = await apiCall();
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || '';
      const isAuthError = error.response?.status === 401 || 
                          errorMessage.includes('jwt') || 
                          errorMessage.includes('token');
      
      if (isAuthError) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          try {
            const response = await apiCall();
            return { success: true, data: response.data };
          } catch {
            return { success: false, error: 'Retry failed' };
          }
        } else {
          this.logout();
          return { success: false, error: 'Session expired' };
        }
      }
      return { success: false, error: errorMessage };
    }
  }

  setSearchTerm(term: string): void {
    this.searchTermSubject.next(term);
  }

  getSearchTerm(): string {
    return this.searchTermSubject.value;
  }

  getFilteredFoodList(): FoodItem[] {
    const searchTerm = this.searchTermSubject.value.toLowerCase().trim();
    if (!searchTerm) return this.food_list;
    return this.food_list.filter(item => 
      item.name.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm)
    );
  }

  showLoginPopup(): void {
    this.showLoginPopupSubject.next(true);
  }

  requireLogin(message?: string): boolean {
    if (!this.getToken()) {
      this.showLoginPopup();
      return false;
    }
    return true;
  }

  getUser(): User | null {
    return this.userSubject.value;
  }

  setUser(user: User): void {
    this.userSubject.next(user);
    this.saveUserToLocalStorage(user);
  }

  async fetchUserProfile(): Promise<User | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const response = await axios.get(`${this.url}/api/user/profile`, {
        headers: { token }
      });
      
      if (response.data.success && response.data.user) {
        const user: User = {
          name: response.data.user.name,
          email: response.data.user.email,
          image: response.data.user.image
        };
        this.setUser(user);
        return user;
      }
      return null;
    } catch {
      return null;
    }
  }

  async updateUserProfile(userData: Partial<User>): Promise<boolean> {
    const token = this.getToken();
    if (!token) return false;

    try {
      const response = await axios.post(`${this.url}/api/user/update-profile`, userData, {
        headers: { token }
      });
      
      if (response.data.success) {
        const currentUser = this.getUser();
        if (currentUser) {
          this.setUser({ ...currentUser, ...userData });
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async getFrequentlyOrderedItems(): Promise<FoodItem[]> {
    const token = this.getToken();
    if (!token) return [];

    try {
      const response = await axios.get(`${this.url}/api/order/frequently-ordered`, {
        headers: { token }
      });
      
      if (response.data.success) {
        return response.data.frequentlyOrdered || [];
      }
      return [];
    } catch {
      return [];
    }
  }

  async saveAddress(address: any): Promise<boolean> {
    const token = this.getToken();
    if (!token) return false;

    try {
      const response = await axios.post(`${this.url}/api/user/save-address`, { address }, {
        headers: { token }
      });
      return response.data.success || false;
    } catch {
      return false;
    }
  }

  async getSavedAddresses(): Promise<SavedAddress[]> {
    const token = this.getToken();
    if (!token) return [];

    try {
      const response = await axios.get(`${this.url}/api/user/addresses`, {
        headers: { token }
      });
      
      if (response.data.success) {
        return response.data.savedAddresses || [];
      }
      return [];
    } catch {
      return [];
    }
  }

  async deleteAddress(addressId: string): Promise<boolean> {
    const token = this.getToken();
    if (!token) return false;

    try {
      const response = await axios.post(`${this.url}/api/user/delete-address`, { addressId }, {
        headers: { token }
      });
      return response.data.success || false;
    } catch {
      return false;
    }
  }

  async retryPayment(orderId: string): Promise<{success: boolean; session_url?: string; message?: string}> {
    const token = this.getToken();
    if (!token) return { success: false, message: 'Please login to continue' };

    try {
      const response = await axios.post(
        `${this.url}/api/order/retry-payment`, 
        { orderId },
        { headers: { token } }
      );
      
      if (response.data.success) {
        return { success: true, session_url: response.data.session_url };
      }
      return { success: false, message: response.data.message || 'Failed' };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Error' };
    }
  }
}
