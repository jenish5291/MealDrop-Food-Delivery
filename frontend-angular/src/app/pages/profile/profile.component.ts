import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StoreService, FoodItem, User, getImageUrl } from '../../services/store.service';
import axios from 'axios';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="profile-container">
      <!-- Notification Container -->
      <div class="notification-container">
        @for (notification of notifications; track notification.id) {
          <div class="notification" [class]="'notification-' + notification.type">
            <span>{{ notification.message }}</span>
          </div>
        }
      </div>

      <div class="profile-header">
        <h1>My Profile</h1>
      </div>

      <div class="profile-content">
        <!-- Profile Info Section -->
        <div class="profile-card">
          <div class="profile-image-section">
            <div class="profile-image-wrapper">
              <img [src]="userImage" alt="Profile" class="profile-image" />
              <label class="upload-btn">
                <input type="file" (change)="onImageSelect($event)" accept="image/*" hidden />
                <img src="assets/upload_area.png" alt="Upload" />
              </label>
            </div>
            <p class="image-hint">Click to upload photo</p>
          </div>

          <div class="profile-details">
            <div class="profile-header-row">
              <h2>Profile Information</h2>
              @if (!isEditing) {
                <button class="edit-btn" (click)="startEditing()">
                  <span class="edit-icon">✏️</span> Edit Profile
                </button>
              }
            </div>

            @if (isEditing) {
              <div class="edit-form">
                <div class="form-group">
                  <label>Name</label>
                  <input type="text" [(ngModel)]="editName" placeholder="Enter your name" class="edit-input" />
                </div>
                <div class="form-group">
                  <label>Email</label>
                  <input type="email" [(ngModel)]="editEmail" placeholder="Enter your email" class="edit-input" />
                  <p class="hint">You can change your email address</p>
                </div>
                <div class="form-group">
                  <label>Age</label>
                  <input type="number" [(ngModel)]="editAge" placeholder="Enter your age" class="edit-input" min="1" max="150" />
                </div>
                <div class="form-group">
                  <label>Date of Birth</label>
                  <input type="date" [(ngModel)]="editDob" class="edit-input" />
                </div>
                <div class="form-group">
                  <label>Food Interests</label>
                  <div class="food-interest-input">
                    <input type="text" [(ngModel)]="newFoodInterest" (keyup.enter)="addFoodInterest()" placeholder="Type a food interest or click a suggestion below" class="edit-input" />
                    <button type="button" class="add-interest-btn" (click)="addFoodInterest()">Add</button>
                  </div>
                  <p class="hint">Press Enter or click Add to add an interest</p>
                  <div class="food-suggestions">
                    <span class="suggestion-label">Suggestions:</span>
                    @for (suggestion of foodSuggestions; track suggestion) {
                      <button type="button" class="suggestion-chip" (click)="addSuggestion(suggestion)">{{ suggestion }}</button>
                    }
                  </div>
                </div>
                @if (editFoodInterests.length > 0) {
                  <div class="food-interests-list">
                    @for (interest of editFoodInterests; track interest) {
                      <span class="food-interest-tag">
                        {{ interest }}
                        <button type="button" class="remove-interest-btn" (click)="removeFoodInterest(interest)">×</button>
                      </span>
                    }
                  </div>
                }
                <div class="edit-actions">
                  <button class="cancel-btn" (click)="cancelEditing()">Cancel</button>
                  <button class="save-btn" (click)="saveProfile()">Save Changes</button>
                </div>
              </div>
            } @else {
              <div class="view-mode">
                <div class="form-group">
                  <label>Name</label>
                  <div class="view-value">{{ userName || 'Not set' }}</div>
                </div>
                <div class="form-group">
                  <label>Email</label>
                  <div class="view-value">{{ userEmail || 'Not set' }}</div>
                </div>
                <div class="form-group">
                  <label>Age</label>
                  <div class="view-value">{{ userAge || 'Not set' }}</div>
                </div>
                <div class="form-group">
                  <label>Date of Birth</label>
                  <div class="view-value">{{ userDob || 'Not set' }}</div>
                </div>
                <div class="form-group">
                  <label>Food Interests</label>
                  @if (userFoodInterests && userFoodInterests.length > 0) {
                    <div class="food-interests-list">
                      @for (interest of userFoodInterests; track interest) {
                        <span class="food-interest-tag">{{ interest }}</span>
                      }
                    </div>
                  } @else {
                    <div class="view-value">Not set</div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Frequently Ordered Section -->
        <div class="frequently-ordered-section">
          <h2>Frequently Ordered</h2>
          @if (loadingFrequentlyOrdered) {
            <div class="loading">Loading frequently ordered items...</div>
          } @else if (frequentlyOrdered.length > 0) {
            <div class="food-grid">
              @for (item of frequentlyOrdered; track item._id) {
                <div class="food-item" (click)="addToCart(item)">
                  <img [src]="getImageUrl(item.image)" [alt]="item.name" />
                  <div class="food-info">
                    <h3>{{ item.name }}</h3>
                    <p class="order-count">Ordered {{ item.count }} times</p>
                    <p class="price">\${{ item.price }}</p>
                  </div>
                  <button class="add-btn">Add to Cart</button>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              <p>You haven't ordered anything yet.</p>
              <a routerLink="/menu" class="browse-btn">Browse Menu</a>
            </div>
          }
        </div>

        <!-- Account Actions -->
        <div class="account-section">
          <h2>Account</h2>
          <div class="account-actions">
            <button class="logout-btn" (click)="logout()">
              <img src="assets/logout_icon.png" alt="" /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container { max-width: 1200px; margin: 0 auto; padding: 40px 20px; position: relative; }
    .notification-container { position: fixed; top: 20px; right: 20px; z-index: 2000; display: flex; flex-direction: column; gap: 10px; max-width: 350px; }
    .notification { display: flex; justify-content: center; align-items: center; padding: 15px 25px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.15); animation: slideIn 0.3s ease-out; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    .notification-success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; }
    .notification-error { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }
    .notification-info { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; }
    .profile-header h1 { font-size: 32px; color: #333; margin-bottom: 30px; }
    .profile-content { display: flex; flex-direction: column; gap: 30px; }
    .profile-card { background: white; border-radius: 15px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); display: flex; gap: 40px; align-items: flex-start; }
    .profile-image-section { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .profile-image-wrapper { position: relative; width: 150px; height: 150px; }
    .profile-image { width: 150px; height: 150px; border-radius: 50%; object-fit: cover; border: 3px solid #ff6347; }
    .upload-btn { position: absolute; bottom: 0; right: 0; width: 40px; height: 40px; background: #ff6347; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s; }
    .upload-btn:hover { transform: scale(1.1); }
    .upload-btn img { width: 20px; height: 20px; filter: invert(1); }
    .image-hint { font-size: 12px; color: #888; }
    .profile-details { flex: 1; display: flex; flex-direction: column; gap: 20px; }
    .profile-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .profile-header-row h2 { font-size: 20px; color: #333; margin: 0; }
    .edit-btn { display: flex; align-items: center; gap: 8px; padding: 10px 20px; background: #fff5f5; color: #ff6347; border: 1px solid #ff6347; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .edit-btn:hover { background: #ff6347; color: white; }
    .edit-icon { font-size: 14px; }
    .edit-form { display: flex; flex-direction: column; gap: 15px; }
    .edit-input { padding: 12px 15px; border: 1px solid #ddd; border-radius: 8px; font-size: 15px; transition: border-color 0.3s, box-shadow 0.3s; }
    .edit-input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2); }
    .view-mode { display: flex; flex-direction: column; gap: 15px; }
    .view-value { padding: 12px 0; font-size: 16px; color: #333; border-bottom: 1px solid #eee; }
    .edit-actions { display: flex; gap: 12px; margin-top: 10px; }
    .cancel-btn { padding: 10px 20px; background: #f5f5f5; color: #666; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .cancel-btn:hover { background: #e0e0e0; }
    .save-btn { padding: 10px 20px; background: #ff6347; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .save-btn:hover { background: #e5533d; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .form-group label { font-weight: 600; color: #333; font-size: 14px; }
    .hint { font-size: 12px; color: #888; }
    .food-interest-input { display: flex; gap: 10px; }
    .food-interest-input .edit-input { flex: 1; }
    .add-interest-btn { padding: 12px 20px; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .add-interest-btn:hover { background: #059669; }
    .food-interests-list { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
    .food-interest-tag { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; background: linear-gradient(135deg, #ff6347 0%, #ff8c69 100%); color: white; border-radius: 20px; font-size: 14px; font-weight: 500; }
    .remove-interest-btn { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; background: rgba(255,255,255,0.3); border: none; border-radius: 50%; color: white; cursor: pointer; font-size: 14px; font-weight: bold; transition: all 0.2s; }
    .remove-interest-btn:hover { background: rgba(255,255,255,0.5); }
    .food-suggestions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; align-items: center; }
    .suggestion-label { font-size: 12px; color: #888; font-weight: 500; }
    .suggestion-chip { padding: 6px 12px; background: #f3f4f6; color: #4b5563; border: 1px solid #e5e7eb; border-radius: 16px; font-size: 12px; cursor: pointer; transition: all 0.2s; }
    .suggestion-chip:hover { background: #6366f1; color: white; border-color: #6366f1; }
    .frequently-ordered-section, .account-section { background: white; border-radius: 15px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .frequently-ordered-section h2, .account-section h2 { font-size: 24px; color: #333; margin-bottom: 20px; }
    .food-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .food-item { border: 1px solid #eee; border-radius: 12px; padding: 15px; cursor: pointer; transition: all 0.3s; }
    .food-item:hover { box-shadow: 0 5px 15px rgba(0,0,0,0.1); transform: translateY(-3px); }
    .food-item img { width: 100%; height: 150px; object-fit: cover; border-radius: 10px; }
    .food-info { padding: 10px 0; }
    .food-info h3 { font-size: 16px; color: #333; margin-bottom: 5px; }
    .order-count { font-size: 12px; color: #ff6347; margin-bottom: 5px; }
    .price { font-size: 16px; font-weight: 600; color: #333; }
    .add-btn { width: 100%; padding: 10px; background: #ff6347; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 10px; transition: background 0.3s; }
    .add-btn:hover { background: #e5533d; }
    .empty-state, .loading { text-align: center; padding: 40px; color: #888; }
    .browse-btn { display: inline-block; margin-top: 15px; padding: 12px 30px; background: #ff6347; color: white; text-decoration: none; border-radius: 25px; font-weight: 600; transition: background 0.3s; }
    .account-actions { display: flex; gap: 15px; }
    .logout-btn { display: flex; align-items: center; gap: 10px; padding: 12px 25px; background: #fff5f5; color: #ff4757; border: 1px solid #ff4757; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; }
    .logout-btn:hover { background: #ff4757; color: white; }
    .logout-btn img { width: 20px; }
    @media (max-width: 768px) { .profile-card { flex-direction: column; align-items: center; } }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  userName = '';
  userEmail = '';
  userImage = 'assets/profile_icon.png';
  userAge: number | null = null;
  userDob = '';
  userFoodInterests: string[] = [];
  frequentlyOrdered: any[] = [];
  selectedFile: File | null = null;
  loadingFrequentlyOrdered = true;
  private url = 'http://localhost:4000';
  
  // Edit mode properties
  isEditing = false;
  editName = '';
  editEmail = '';
  editAge: number | null = null;
  editDob = '';
  editFoodInterests: string[] = [];
  newFoodInterest = '';
  foodSuggestions = ['Italian', 'Chinese', 'Mexican', 'Indian', 'Japanese', 'Thai', 'American', 'Mediterranean', 'Korean', 'Vietnamese', 'French', 'Greek', 'Desserts', 'Seafood', 'Vegetarian', 'Vegan', 'Fast Food', 'Pizza', 'Burgers', 'Sushi'];
  
  // Notifications
  notifications: Array<{id: number, message: string, type: 'success' | 'error' | 'info'}> = [];
  private notificationId = 0;

  constructor(private storeService: StoreService, private router: Router) {}

  showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    const id = ++this.notificationId;
    this.notifications.push({ id, message, type });
    setTimeout(() => { this.removeNotification(id); }, 4000);
  }

  removeNotification(id: number): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  ngOnInit(): void {
    this.fetchUserProfile();
    this.storeService.user$.subscribe((user) => {
      if (user) {
        this.user = user;
        this.userName = user.name;
        this.userEmail = user.email;
        this.userImage = user.image || 'assets/profile_icon.png';
      }
    });
    this.loadFrequentlyOrdered();
  }

  async fetchUserProfile() {
    const token = this.storeService.getToken();
    if (!token) return;
    try {
      const response = await axios.get(`${this.url}/api/user/profile`, { headers: { token } });
      if (response.data.success && response.data.user) {
        this.userName = response.data.user.name;
        this.userEmail = response.data.user.email;
        this.userImage = response.data.user.image || 'assets/profile_icon.png';
        this.userAge = response.data.user.age || null;
        this.userDob = response.data.user.dob || '';
        this.userFoodInterests = response.data.user.foodInterests || [];
        this.storeService.setUser({ 
          name: response.data.user.name, 
          email: response.data.user.email, 
          image: response.data.user.image 
        });
      }
    } catch (error) { console.error('Error fetching user profile:', error); }
  }

  async loadFrequentlyOrdered() {
    this.loadingFrequentlyOrdered = true;
    try {
      this.frequentlyOrdered = await this.storeService.getFrequentlyOrderedItems();
    } catch (error) { console.error('Error loading frequently ordered items:', error); }
    finally { this.loadingFrequentlyOrdered = false; }
  }

  getImageUrl(image: string): string {
    return getImageUrl(image) || 'assets/food_1.png';
  }

  onImageSelect(event: any) {
    const file = event.target.files[0];
    if (file) { this.selectedFile = file; this.uploadImage(); }
  }

  async uploadImage() {
    if (!this.selectedFile) return;
    const formData = new FormData();
    formData.append('image', this.selectedFile);
    try {
      const token = this.storeService.getToken();
      const response = await axios.post(`${this.url}/api/user/upload-image`, formData, { headers: { 'token': token, 'Content-Type': 'multipart/form-data' } });
      if (response.data.success) {
        this.userImage = response.data.imageUrl;
        this.storeService.setUser({ name: this.userName, email: this.userEmail, image: response.data.imageUrl });
        setTimeout(() => { this.userImage = response.data.imageUrl + '?t=' + new Date().getTime(); }, 100);
        this.showNotification('Profile photo updated successfully!', 'success');
      } else { this.showNotification('Failed to upload image: ' + response.data.message, 'error'); }
    } catch (error: any) { this.showNotification('Error uploading image: ' + (error.response?.data?.message || error.message), 'error'); }
  }

  // Edit profile methods
  startEditing(): void { 
    this.editName = this.userName; 
    this.editEmail = this.userEmail; 
    this.editAge = this.userAge;
    this.editDob = this.userDob;
    this.editFoodInterests = [...this.userFoodInterests];
    this.isEditing = true; 
  }
  
  cancelEditing(): void { 
    this.isEditing = false; 
    this.editName = ''; 
    this.editEmail = ''; 
    this.editAge = null;
    this.editDob = '';
    this.editFoodInterests = [];
    this.newFoodInterest = '';
  }

  addFoodInterest(): void {
    const interest = this.newFoodInterest.trim();
    if (interest && !this.editFoodInterests.includes(interest)) {
      this.editFoodInterests.push(interest);
      this.newFoodInterest = '';
    }
  }

  addSuggestion(suggestion: string): void {
    if (!this.editFoodInterests.includes(suggestion)) {
      this.editFoodInterests.push(suggestion);
    }
  }

  removeFoodInterest(interest: string): void {
    this.editFoodInterests = this.editFoodInterests.filter(i => i !== interest);
  }

  async saveProfile(): Promise<void> {
    if (!this.editName || !this.editEmail) { this.showNotification('Please fill in all required fields', 'error'); return; }
    try {
      const token = this.storeService.getToken();
      const response = await axios.post(`${this.url}/api/user/update-profile`, { 
        name: this.editName, 
        email: this.editEmail,
        age: this.editAge,
        dob: this.editDob,
        foodInterests: this.editFoodInterests
      }, { headers: { token } });
      if (response.data.success) {
        this.userName = response.data.user.name;
        this.userEmail = response.data.user.email;
        this.userAge = response.data.user.age;
        this.userDob = response.data.user.dob;
        this.userFoodInterests = response.data.user.foodInterests || [];
        this.storeService.setUser({ name: this.userName, email: this.userEmail, image: this.userImage });
        this.showNotification('Profile updated successfully!', 'success');
        this.isEditing = false;
        this.editName = ''; 
        this.editEmail = ''; 
        this.editAge = null;
        this.editDob = '';
        this.editFoodInterests = [];
        this.newFoodInterest = '';
      } else { this.showNotification(response.data.message || 'Failed to update profile', 'error'); }
    } catch (error: any) { this.showNotification(error.response?.data?.message || 'Failed to update profile', 'error'); }
  }

  addToCart(item: any) { this.storeService.addToCart(item._id); }

  logout() {
    this.user = null; this.userName = ''; this.userEmail = ''; this.userImage = 'assets/profile_icon.png'; this.frequentlyOrdered = [];
    this.storeService.logout();
    this.router.navigate(['/']);
  }
}

