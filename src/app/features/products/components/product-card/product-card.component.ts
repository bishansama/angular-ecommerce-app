import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../../shared/models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss']
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Input() viewMode: 'grid' | 'list' = 'grid';
  @Output() addToCart = new EventEmitter<Product>();
  @Output() viewDetails = new EventEmitter<string>();

  get discountPercentage(): number {
    if (this.product.originalPrice && this.product.originalPrice > this.product.price) {
      return Math.round(((this.product.originalPrice - this.product.price) / this.product.originalPrice) * 100);
    }
    return 0;
  }

  get hasDiscount(): boolean {
    return this.discountPercentage > 0;
  }

  get isInStock(): boolean {
    return this.product.inStock && this.product.stockQuantity > 0;
  }

  get stockStatus(): string {
    if (!this.product.inStock || this.product.stockQuantity === 0) return 'Out of Stock';
    if (this.product.stockQuantity <= 5) return 'Low Stock';
    return 'In Stock';
  }

  get ratingStars(): number[] {
    return Array(5).fill(0).map((_, i) => i + 1);
  }

  onAddToCart(): void {
    if (this.isInStock) {
      this.addToCart.emit(this.product);
    }
  }

  onViewDetails(): void {
    this.viewDetails.emit(this.product.id);
  }

  getStarClass(star: number): string {
    if (star <= Math.floor(this.product.rating)) {
      return 'star filled';
    } else if (star === Math.ceil(this.product.rating) && this.product.rating % 1 !== 0) {
      return 'star half-filled';
    }
    return 'star empty';
  }
}
