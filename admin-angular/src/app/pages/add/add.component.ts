import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import axios from 'axios';
import { FoodService, FoodItem } from '../../services/food.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="add add-flex-col">
      <form class="form-add" (submit)="addFood($event)">
        <h2>{{ isEditMode ? 'Update Food Item' : 'Add New Food Item' }}</h2>
        
        <div class="form-row image-row">
          <p>Upload Image</p>
          <label for="image-input" class="image-upload-container">
            <img [src]="getImageUrl()" alt="" />
            <span class="upload-text">{{ isEditMode ? 'Click to change image' : 'Click to upload image' }}</span>
          </label>
          <input
            type="file" 
            id="image-input" 
            hidden 
            (change)="onFileSelected($event)"
            accept="image/*"
          />
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <p>Product Name</p>
            <input 
              type="text" 
              name="name" 
              [(ngModel)]="name" 
              placeholder="Enter food name" 
              required 
            />
          </div>
          
          <div class="form-group">
            <p>Product Category</p>
            <select name="category" [(ngModel)]="category" required>
              <option value="">Select Category</option>
              <option value="Salad">Salad</option>
              <option value="Rolls">Rolls</option>
              <option value="Deserts">Deserts</option>
              <option value="Sandwich">Sandwich</option>
              <option value="Cake">Cake</option>
              <option value="Pure Veg">Pure Veg</option>
              <option value="Pasta">Pasta</option>
              <option value="Noodles">Noodles</option>
            </select>
          </div>
          
          <div class="form-group">
            <p>Product Price</p>
            <div class="price-input-wrapper">
              <input 
                type="number" 
                name="price" 
                [(ngModel)]="price" 
                placeholder="20" 
                required 
              />
            </div>
          </div>
        </div>
        
        <div class="form-group full-width">
          <p>Product Description</p>
          <textarea 
            name="description" 
            [(ngModel)]="description" 
            rows="4" 
            placeholder="Write a delicious description..." 
            required
          ></textarea>
        </div>
        
        <button type="submit" [disabled]="isLoading">
          {{ isLoading ? (isEditMode ? 'UPDATING...' : 'SAVING...') : (isEditMode ? 'UPDATE' : 'SAVE') }}
        </button>
      </form>
    </div>

    <!-- Custom Popup Modal -->
    <div class="popup-overlay" *ngIf="showPopup" (click)="closePopup()">
      <div class="popup-content" [class.success]="popupType === 'success'" [class.error]="popupType === 'error'" (click)="$event.stopPropagation()">
        <div class="popup-icon">
          <svg *ngIf="popupType === 'success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <svg *ngIf="popupType === 'error'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
        </div>
        <h3>{{ popupType === 'success' ? 'Success!' : 'Error' }}</h3>
        <p>{{ popupMessage }}</p>
        <button class="popup-btn" (click)="closePopup()">OK</button>
      </div>
    </div>
  `,
  styles: [`
    .add {
      padding: 40px 50px;
      flex: 1;
      // max-width: 900px;
      width: 1700px;
      box-sizing: border-box;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      min-height: calc(100vh - 70px);
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    /* Animated background pattern */
    .add::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px);
      background-size: 30px 30px;
      animation: backgroundMove 20s linear infinite;
    }
    
    @keyframes backgroundMove {
      0% { transform: translate(0, 0); }
      100% { transform: translate(30px, 30px); }
    }
    
    .form-add {
      display: flex;
      flex-direction: column;
      gap: 24px;
      width: 1000px;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(20px);
      padding: 45px;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
      z-index: 1;
    }
    
    .form-add h2 {
      font-size: 32px;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 20px;
      text-align: center;
      letter-spacing: -0.5px;
      text-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }
    
    .form-row {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    
    .image-row {
      align-items: center;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    
    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .form-group.full-width {
      grid-column: 1 / -1;
    }
    
    .form-add p {
      font-weight: 600;
      color: #a0aec0;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }
    
    .image-upload-container {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 50px;
      border: 2px dashed rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.05);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;
    }
    
    .image-upload-container:hover {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.1);
      transform: translateY(-3px);
      box-shadow: 0 12px 30px rgba(102, 126, 234, 0.2);
    }
    
    .image-upload-container img {
      width: 160px;
      height: 160px;
      object-fit: cover;
      border-radius: 14px;
      transition: all 0.3s ease;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
      border: 2px solid rgba(255, 255, 255, 0.1);
    }
    
    .image-upload-container:hover img {
      transform: scale(1.08);
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.25);
    }
    
    .upload-text {
      color: #667eea;
      font-weight: 600;
      font-size: 14px;
      margin-top: 12px;
    }
    
    .form-add input,
    .form-add select,
    .form-add textarea {
      width: 100%;
      padding: 16px 20px;
      border: 2px solid rgba(255, 255, 255, 0.1);
      border-radius: 14px;
      font-size: 15px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      background: rgba(255, 255, 255, 0.05);
      color: #ffffff;
    }
    
    .form-add input::placeholder,
    .form-add textarea::placeholder {
      color: #718096;
    }
    
    .form-add input:focus,
    .form-add select:focus,
    .form-add textarea:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2);
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.08);
    }
    
    .form-add textarea {
      resize: vertical;
      min-height: 100px;
      line-height: 1.6;
    }
    
    .form-add select {
      cursor: pointer;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23667eea' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 16px center;
      background-size: 18px;
      padding-right: 45px;
    }
    
    .form-add select option {
      padding: 12px;
      background: #1a1a2e;
      color: #ffffff;
    }
    
    .price-input-wrapper {
      position: relative;
    }
    
    .price-input-wrapper::before {
      content: '$';
      position: absolute;
      left: 20px;
      top: 50%;
      transform: translateY(-50%);
      color: #667eea;
      font-weight: 700;
      font-size: 16px;
      z-index: 1;
    }
    
    .price-input-wrapper input {
      padding-left: 38px;
    }
    
    button {
      padding: 18px 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 14px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      margin-top: 10px;
      align-self: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      text-transform: uppercase;
      letter-spacing: 2px;
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
      position: relative;
      overflow: hidden;
    }
    
    button::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
      transition: left 0.5s;
    }
    
    button:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5);
    }
    
    button:hover::before {
      left: 100%;
    }
    
    button:active {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }
    
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(25px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .form-add {
      animation: fadeInUp 0.6s ease-out;
    }
    
    .form-add > * {
      animation: fadeInUp 0.5s ease-out;
      animation-fill-mode: both;
    }
    
    .form-add > *:nth-child(1) { animation-delay: 0.05s; }
    .form-add > *:nth-child(2) { animation-delay: 0.1s; }
    .form-add > *:nth-child(3) { animation-delay: 0.15s; }
    .form-add > *:nth-child(4) { animation-delay: 0.2s; }
    .form-add > *:nth-child(5) { animation-delay: 0.25s; }
    
    @media (max-width: 768px) {
      .add {
        padding: 20px;
      }
      
      .form-add {
        padding: 30px 25px;
        border-radius: 20px;
      }
      
      .form-add h2 {
        font-size: 26px;
      }
      
      .image-upload-container {
        padding: 30px;
      }
      
      .image-upload-container img {
        width: 120px;
        height: 120px;
      }
    }
    
    /* Popup Modal Styles */
    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.3s ease;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .popup-content {
      background: rgba(26, 26, 46, 0.95);
      backdrop-filter: blur(20px);
      padding: 40px;
      border-radius: 24px;
      text-align: center;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
      border: 1px solid rgba(255, 255, 255, 0.1);
      animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    
    @keyframes slideUp {
      from { 
        opacity: 0;
        transform: translateY(30px) scale(0.9);
      }
      to { 
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    
    .popup-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .popup-icon svg {
      width: 50px;
      height: 50px;
    }
    
    .popup-content.success .popup-icon {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(5, 150, 105, 0.3) 100%);
      color: #10b981;
    }
    
    .popup-content.error .popup-icon {
      background: linear-gradient(135deg, rgba(244, 67, 54, 0.3) 0%, rgba(220, 38, 38, 0.3) 100%);
      color: #f44336;
    }
    
    .popup-content h3 {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 12px;
      color: #ffffff;
    }
    
    .popup-content p {
      font-size: 15px;
      color: #a0aec0;
      margin-bottom: 25px;
      line-height: 1.5;
    }
    
    .popup-btn {
      padding: 14px 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .popup-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    }
    
    button:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  `]
})
export class AddComponent implements OnInit, OnDestroy {
  name = '';
  description = '';
  category = '';
  price: number | null = null;
  image: string = '';
  fileInput: HTMLInputElement | null = null;
  
  // Popup properties
  isLoading = false;
  showPopup = false;
  popupType: 'success' | 'error' = 'success';
  popupMessage = '';
  
  // Edit mode properties
  isEditMode = false;
  editingFoodId: string = '';
  originalImage: string = '';
  private foodSubscription?: Subscription;

  constructor(
    private foodService: FoodService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to editing food
    this.foodSubscription = this.foodService.editingFood$.subscribe((food: FoodItem | null) => {
      if (food) {
        this.isEditMode = true;
        this.editingFoodId = food._id;
        this.name = food.name;
        this.description = food.description;
        this.category = food.category;
        this.price = food.price;
        this.image = food.image;
        this.originalImage = food.image;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.foodSubscription) {
      this.foodSubscription.unsubscribe();
    }
    // Clear the editing food when leaving the page
    this.foodService.clearEditingFood();
  }

  async addFood(event: Event): Promise<void> {
    event.preventDefault();
    
    // Validate required fields
    if (!this.name || !this.description || !this.category || this.price === null) {
      this.showPopupMessage('error', 'Please fill in all required fields');
      return;
    }

    // Get file input if not already set
    if (!this.fileInput) {
      this.fileInput = document.getElementById('image-input') as HTMLInputElement;
    }

    // Check if file is selected (only required for new items)
    const isNewFileSelected = this.fileInput.files && this.fileInput.files.length > 0;
    
    if (!this.isEditMode && !isNewFileSelected) {
      this.showPopupMessage('error', 'Please select an image');
      return;
    }

    this.isLoading = true;

    // If in edit mode, use update API
    if (this.isEditMode) {
      try {
        const formData = new FormData();
        formData.append('id', this.editingFoodId);
        formData.append('name', this.name);
        formData.append('description', this.description);
        formData.append('category', this.category);
        formData.append('price', String(this.price));
        
        // Only append image if a new file is selected
        if (isNewFileSelected && this.fileInput.files && this.fileInput.files[0]) {
          formData.append('image', this.fileInput.files[0]);
        }

        const response = await axios.post('http://localhost:4000/api/food/update', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 10000
        });
        
        if (response.data.success) {
          this.showPopupMessage('success', 'Food item updated successfully!');
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1500);
        } else {
          this.showPopupMessage('error', response.data.message || 'Unknown error');
        }
      } catch (error: any) {
        console.error('Error:', error);
        
        if (error.response) {
          this.showPopupMessage('error', error.response.data?.message || error.response.statusText);
        } else {
          this.showPopupMessage('error', error.message);
        }
      } finally {
        this.isLoading = false;
      }
      return;
    }

    // Original add food logic
    try {
      const formData = new FormData();
      formData.append('name', this.name);
      formData.append('description', this.description);
      formData.append('category', this.category);
      formData.append('price', String(this.price));
      formData.append('image', this.fileInput!.files![0]);

      const response = await axios.post('http://localhost:4000/api/food/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 10000
      });
      if (response.data.success) {
        this.showPopupMessage('success', 'Food item added successfully!');
        this.resetForm();
      } else {
        this.showPopupMessage('error', response.data.message || 'Unknown error');
      }
    } catch (error: any) {
      console.error('Error:', error);
      
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        this.showPopupMessage('success', 'Food item added successfully! (Request timed out)');
        this.resetForm();
      } else if (error.response) {
        this.showPopupMessage('error', error.response.data?.message || error.response.statusText);
      } else if (error.request) {
        this.showPopupMessage('success', 'Food item may have been added. Please refresh to check.');
        this.resetForm();
      } else {
        this.showPopupMessage('error', error.message);
      }
    } finally {
      this.isLoading = false;
    }
  }

  showPopupMessage(type: 'success' | 'error', message: string): void {
    this.popupType = type;
    this.popupMessage = message;
    this.showPopup = true;
  }

  closePopup(): void {
    this.showPopup = false;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.fileInput = input;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.image = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  private resetForm(): void {
    this.name = '';
    this.description = '';
    this.category = '';
    this.price = null;
    this.image = '';
    if (this.fileInput) {
      this.fileInput.value = '';
    }
  }

  getImageUrl(): string {
    if (!this.image) {
      return 'assets/upload_area.png';
    }
    if (this.image.startsWith('data:') || this.image.startsWith('http')) {
      return this.image;
    }
    return `http://localhost:4000/images/${this.image}`;
  }
}

