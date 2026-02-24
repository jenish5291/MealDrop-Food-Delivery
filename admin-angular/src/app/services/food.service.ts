import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface FoodItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
}

@Injectable({
  providedIn: 'root'
})
export class FoodService {
  private editingFoodSubject = new BehaviorSubject<FoodItem | null>(null);
  editingFood$ = this.editingFoodSubject.asObservable();

  constructor() {}

  setEditingFood(food: FoodItem | null): void {
    this.editingFoodSubject.next(food);
  }

  getEditingFood(): FoodItem | null {
    return this.editingFoodSubject.getValue();
  }

  clearEditingFood(): void {
    this.editingFoodSubject.next(null);
  }
}

