import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cart, CartSummary } from '../../../../shared/models/cart.model';

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss']
})
export class OrderSummaryComponent {
  @Input() cart: Cart | null = null;
  @Input() cartSummary: CartSummary | null = null;
  @Input() loading = false;

  get hasItems(): boolean {
    return !!(this.cart?.items?.length);
  }

  get itemCount(): number {
    return this.cart?.items?.reduce((count, item) => count + item.quantity, 0) || 0;
  }

  getItemTotal(item: any): number {
    let basePrice = item.price;
    if (item.selectedVariant?.priceModifier) {
      basePrice += item.selectedVariant.priceModifier;
    }
    return basePrice * item.quantity;
  }

  getVariantDisplay(item: any): string {
    if (!item.selectedVariant) return '';
    return `${item.selectedVariant.name}: ${item.selectedVariant.value}`;
  }
}