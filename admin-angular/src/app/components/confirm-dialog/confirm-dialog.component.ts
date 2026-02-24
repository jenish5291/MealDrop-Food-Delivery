import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isVisible) {
      <div class="confirm-dialog-overlay" (click)="onCancel()">
        <div class="confirm-dialog-container" (click)="$event.stopPropagation()">
          <div class="confirm-dialog-icon" [class.warning]="type === 'warning'" [class.danger]="type === 'danger'" [class.info]="type === 'info'">
            @if (type === 'warning' || type === 'danger') {
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
            }
          </div>
          
          <div class="confirm-dialog-content">
            <h3 class="confirm-dialog-title">{{ title }}</h3>
            <p class="confirm-dialog-message">{{ message }}</p>
            @if (subtitle) {
              <p class="confirm-dialog-subtitle">{{ subtitle }}</p>
            }
          </div>
          
          <div class="confirm-dialog-actions">
            <button class="btn-cancel" (click)="onCancel()">
              {{ cancelText }}
            </button>
            <button class="btn-confirm" [class.btn-danger]="type === 'danger'" [class.btn-warning]="type === 'warning'" (click)="onConfirm()">
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .confirm-dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      animation: fadeIn 0.2s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .confirm-dialog-container {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      border-radius: 20px;
      padding: 35px 40px;
      max-width: 420px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1);
      animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      text-align: center;
    }
    
    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    
    .confirm-dialog-icon {
      width: 70px;
      height: 70px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      animation: pulse 2s ease-in-out infinite;
    }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    
    .confirm-dialog-icon svg {
      width: 36px;
      height: 36px;
    }
    
    .confirm-dialog-icon.info {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.2) 100%);
      border: 2px solid rgba(59, 130, 246, 0.4);
      color: #3b82f6;
    }
    
    .confirm-dialog-icon.warning {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.2) 100%);
      border: 2px solid rgba(245, 158, 11, 0.4);
      color: #f59e0b;
    }
    
    .confirm-dialog-icon.danger {
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.2) 100%);
      border: 2px solid rgba(239, 68, 68, 0.4);
      color: #ef4444;
      animation: shake 0.5s ease-in-out;
    }
    
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }
    
    .confirm-dialog-content {
      margin-bottom: 30px;
    }
    
    .confirm-dialog-title {
      font-size: 24px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 12px 0;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    }
    
    .confirm-dialog-message {
      font-size: 16px;
      color: #a0aec0;
      margin: 0 0 8px 0;
      line-height: 1.5;
    }
    
    .confirm-dialog-subtitle {
      font-size: 14px;
      color: #718096;
      margin: 0;
      font-style: italic;
    }
    
    .confirm-dialog-actions {
      display: flex;
      gap: 15px;
      justify-content: center;
    }
    
    .confirm-dialog-actions button {
      padding: 14px 32px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
    }
    
    .btn-cancel {
      background: rgba(255, 255, 255, 0.1);
      color: #a0aec0;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
    }
    
    .btn-cancel:hover {
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }
    
    .btn-confirm {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    
    .btn-confirm:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
    }
    
    .btn-confirm.btn-warning {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
    }
    
    .btn-confirm.btn-warning:hover {
      box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5);
    }
    
    .btn-confirm.btn-danger {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
    }
    
    .btn-confirm.btn-danger:hover {
      box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
    }
    
    .confirm-dialog-actions button:active {
      transform: translateY(0);
    }
    
    @media (max-width: 480px) {
      .confirm-dialog-container {
        padding: 25px 20px;
      }
      
      .confirm-dialog-title {
        font-size: 20px;
      }
      
      .confirm-dialog-message {
        font-size: 14px;
      }
      
      .confirm-dialog-actions {
        flex-direction: column;
      }
      
      .confirm-dialog-actions button {
        width: 100%;
      }
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() isVisible: boolean = false;
  @Input() title: string = 'Confirm Action';
  @Input() message: string = 'Are you sure you want to proceed?';
  @Input() subtitle: string = '';
  @Input() confirmText: string = 'Confirm';
  @Input() cancelText: string = 'Cancel';
  @Input() type: 'info' | 'warning' | 'danger' = 'info';
  
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  
  onConfirm(): void {
    this.confirmed.emit();
  }
  
  onCancel(): void {
    this.cancelled.emit();
  }
}

