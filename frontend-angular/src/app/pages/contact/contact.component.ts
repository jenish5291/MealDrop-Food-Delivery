
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import axios from 'axios';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="contact-page">
      <div class="contact-container">
        <h1>Contact Us</h1>
        <p class="subtitle">We'd love to hear from you! Send us a message and we'll respond as soon as possible.</p>
        
        <div class="contact-content">
          <!-- Contact Form -->
          <div class="contact-form-section">
            <form class="contact-form" (ngSubmit)="submitForm()">
              <div class="form-group">
                <label for="name">Name</label>
                <input 
                  type="text" 
                  id="name" 
                  [(ngModel)]="formData.name" 
                  name="name" 
                  placeholder="Your Name"
                  required
                />
              </div>
              
              <div class="form-group">
                <label for="email">Email</label>
                <input 
                  type="email" 
                  id="email" 
                  [(ngModel)]="formData.email" 
                  name="email" 
                  placeholder="your.email@example.com"
                  required
                />
              </div>
              
              <div class="form-group">
                <label for="phone">Phone Number</label>
                <input 
                  type="tel" 
                  id="phone" 
                  [(ngModel)]="formData.phone" 
                  name="phone" 
                  placeholder="+94 765489545"
                />
              </div>
              
              <div class="form-group">
                <label for="message">Message</label>
                <textarea 
                  id="message" 
                  [(ngModel)]="formData.message" 
                  name="message" 
                  placeholder="Write your message here..."
                  rows="5"
                  required
                ></textarea>
              </div>
              
              <button type="submit" class="submit-btn" [disabled]="isSubmitting">
                @if (isSubmitting) {
                  <span class="spinner"></span> Sending...
                } @else {
                  Send Message
                }
              </button>
            </form>
          </div>
          
          <!-- Contact Info -->
          <div class="contact-info-section">
            <div class="info-card">
              <div class="info-icon">📍</div>
              <h3>Address</h3>
              <p>123 Food Street, Surat, india</p>
            </div>
            
            <div class="info-card">
              <div class="info-icon">📧</div>
              <h3>Email</h3>
              <p>mealdrop&#64;gmail.com</p>
            </div>
            
            <div class="info-card">
              <div class="info-icon">📞</div>
              <h3>Phone</h3>
              <p>+94 765489545</p>
            </div>
            
            <div class="info-card">
              <div class="info-icon">🕐</div>
              <h3>Working Hours</h3>
              <p>Mon - Sun: 8:00 AM - 11:00 PM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Success Popup -->
    @if (showSuccessPopup) {
      <div class="popup-overlay" (click)="closePopup()">
        <div class="popup-content popup-success" (click)="$event.stopPropagation()">
          <div class="popup-icon popup-success-icon">✓</div>
          <h3>Message Sent!</h3>
          <p>Thank you for contacting us. We'll get back to you soon.</p>
          <div class="popup-buttons">
            <button class="popup-btn popup-btn-success" (click)="closePopup()">OK</button>
          </div>
        </div>
      </div>
    }
    
    <!-- Error Popup -->
    @if (showErrorPopup) {
      <div class="popup-overlay" (click)="closeErrorPopup()">
        <div class="popup-content popup-error" (click)="$event.stopPropagation()">
          <div class="popup-icon popup-error-icon">✕</div>
          <h3>Error</h3>
          <p>{{ errorMessage }}</p>
          <div class="popup-buttons">
            <button class="popup-btn popup-btn-error" (click)="closeErrorPopup()">OK</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .contact-page {
      min-height: 100vh;
      background: #f8f8f8;
      padding: 40px 20px 80px;
    }
    
    .contact-container {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .contact-container h1 {
      color: #333;
      font-size: 42px;
      text-align: center;
      margin-bottom: 15px;
    }
    
    .subtitle {
      text-align: center;
      color: #666;
      font-size: 18px;
      margin-bottom: 50px;
    }
    
    .contact-content {
      display: flex;
      gap: 60px;
      flex-wrap: wrap;
      justify-content: center;
    }
    
    .contact-form-section {
      flex: 1;
      min-width: 400px;
      max-width: 600px;
    }
    
    .contact-form {
      background: white;
      padding: 40px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }
    
    .form-group {
      margin-bottom: 25px;
    }
    
    .form-group label {
      display: block;
      color: #333;
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 10px;
    }
    
    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 14px 18px;
      border: 2px solid #e0e0e0;
      border-radius: 10px;
      font-size: 16px;
      font-family: inherit;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }
    
    .form-group input:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #ff6347;
      box-shadow: 0 0 0 3px rgba(255, 99, 71, 0.1);
    }
    
    .form-group textarea {
      resize: vertical;
      min-height: 120px;
    }
    
    .submit-btn {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #ff6347 0%, #ff4837 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 18px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(255, 99, 71, 0.4);
    }
    
    .submit-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    
    .spinner {
      display: inline-block;
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin-right: 8px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    .contact-info-section {
      flex: 0 0 350px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .info-card {
      background: white;
      padding: 25px;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
      display: flex;
      align-items: center;
      gap: 20px;
      transition: all 0.3s ease;
    }
    
    .info-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }
    
    .info-icon {
      font-size: 32px;
      width: 60px;
      height: 60px;
      background: #fff5f3;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .info-card h3 {
      color: #333;
      font-size: 18px;
      margin-bottom: 5px;
    }
    
    .info-card p {
      color: #666;
      font-size: 15px;
      margin: 0;
    }
    
    /* Popup Styles */
    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .popup-content {
      background: white;
      padding: 30px 40px;
      border-radius: 16px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      animation: popupSlide 0.3s ease;
      max-width: 400px;
    }
    
    @keyframes popupSlide {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .popup-content.popup-success {
      border-top: 4px solid #10b981;
    }
    
    .popup-content.popup-error {
      border-top: 4px solid #ef4444;
    }
    
    .popup-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
    
    .popup-success-icon {
      color: #10b981;
    }
    
    .popup-error-icon {
      color: #ef4444;
    }
    
    .popup-content h3 {
      color: #333;
      margin: 0 0 15px 0;
      font-size: 22px;
    }
    
    .popup-content p {
      color: #666;
      margin-bottom: 25px;
      font-size: 16px;
    }
    
    .popup-buttons {
      display: flex;
      gap: 15px;
      justify-content: center;
    }
    
    .popup-btn {
      padding: 12px 30px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .popup-btn-success {
      background: #10b981;
      color: white;
    }
    
    .popup-btn-success:hover {
      background: #059669;
    }
    
    .popup-btn-error {
      background: #ef4444;
      color: white;
    }
    
    .popup-btn-error:hover {
      background: #dc2626;
    }
    
    @media (max-width: 900px) {
      .contact-content {
        flex-direction: column;
        align-items: center;
      }
      
      .contact-form-section {
        min-width: 100%;
      }
      
      .contact-info-section {
        flex: 1;
        width: 100%;
        max-width: 600px;
      }
    }
    
    @media (max-width: 600px) {
      .contact-container h1 {
        font-size: 32px;
      }
      
      .subtitle {
        font-size: 16px;
      }
      
      .contact-form {
        padding: 25px;
      }
      
      .info-card {
        padding: 20px;
      }
    }
  `]
})
export class ContactComponent {
  formData = {
    name: '',
    email: '',
    phone: '',
    message: ''
  };
  
  isSubmitting = false;
  showSuccessPopup = false;
  showErrorPopup = false;
  errorMessage = '';
  
  constructor(private router: Router) {}
  
  submitForm(): void {
    if (!this.formData.name || !this.formData.email || !this.formData.message) {
      this.errorMessage = 'Please fill in all required fields (Name, Email, Message).';
      this.showErrorPopup = true;
      return;
    }
    
    this.isSubmitting = true;
    
    // Make actual API call to backend
    axios.post('http://localhost:4000/api/contact/submit', this.formData)
      .then((response) => {
        if (response.data.success) {
          this.isSubmitting = false;
          this.showSuccessPopup = true;
          // Reset form
          this.formData = {
            name: '',
            email: '',
            phone: '',
            message: ''
          };
        } else {
          this.isSubmitting = false;
          this.errorMessage = response.data.message || 'Failed to send message. Please try again.';
          this.showErrorPopup = true;
        }
      })
      .catch((error) => {
        this.isSubmitting = false;
        console.error('Error submitting contact form:', error);
        this.errorMessage = 'Failed to send message. Please try again.';
        this.showErrorPopup = true;
      });
  }
  
  closePopup(): void {
    this.showSuccessPopup = false;
    // Scroll to top of the page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  closeErrorPopup(): void {
    this.showErrorPopup = false;
  }
}

