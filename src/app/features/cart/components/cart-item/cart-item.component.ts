import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartItem, UpdateCartItemRequest } from '../../../../shared/models/cart.model';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-item.component.html',
  styleUrls: ['./cart-item.component.scss']
})
export class CartItemComponent {
  @Input() item!: CartItem;
  @Input() loading = false;

  @Output() updateQuantity = new EventEmitter<UpdateCartItemRequest>();
  @Output() removeItem = new EventEmitter<string>();

  get totalPrice(): number {
    let basePrice = this.item.price;
    if (this.item.selectedVariant?.priceModifier) {
      basePrice += this.item.selectedVariant.priceModifier;
    }
    return basePrice * this.item.quantity;
  }

  get hasDiscount(): boolean {
    return !!(this.item.originalPrice && this.item.originalPrice > this.item.price);
  }

  get discountPercentage(): number {
    if (!this.hasDiscount || !this.item.originalPrice) return 0;
    return Math.round(((this.item.originalPrice - this.item.price) / this.item.originalPrice) * 100);
  }

  onQuantityChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newQuantity = parseInt(target.value, 10);
    
    if (newQuantity > 0 && newQuantity !== this.item.quantity && newQuantity <= this.item.maxQuantity) {
      this.updateQuantity.emit({
        itemId: this.item.id,
        quantity: newQuantity
      });
    }
  }

  onIncreaseQuantity(): void {
    if (this.item.quantity < this.item.maxQuantity) {
      this.updateQuantity.emit({
        itemId: this.item.id,
        quantity: this.item.quantity + 1
      });
    }
  }

  onDecreaseQuantity(): void {
    if (this.item.quantity > 1) {
      this.updateQuantity.emit({
        itemId: this.item.id,
        quantity: this.item.quantity - 1
      });
    }
  }

  onRemove(): void {
    this.removeItem.emit(this.item.id);
  }
}
