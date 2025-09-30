import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { CartService } from '../../../../shared/services/cart.service';
import { Cart, CartItem, CartSummary, UpdateCartItemRequest } from '../../../../shared/models/cart.model';
import { CartItemComponent } from '../cart-item/cart-item.component';
import { CartSummaryComponent } from '../cart-summary/cart-summary.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, CartItemComponent, CartSummaryComponent],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  cart: Cart | null = null;
  cartSummary: CartSummary | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCartData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCartData(): void {
    combineLatest([
      this.cartService.cart$,
      this.cartService.getCartSummary()
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: ([cart, summary]) => {
        this.cart = cart;
        this.cartSummary = summary;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load cart data';
        this.loading = false;
        console.error('Cart loading error:', error);
      }
    });
  }

  onUpdateQuantity(request: UpdateCartItemRequest): void {
    this.loading = true;
    this.error = null;

    this.cartService.updateCartItem(request).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message || 'Failed to update item quantity';
        this.loading = false;
        console.error('Update quantity error:', error);
      }
    });
  }

  onRemoveItem(itemId: string): void {
    this.loading = true;
    this.error = null;

    this.cartService.removeFromCart(itemId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message || 'Failed to remove item';
        this.loading = false;
        console.error('Remove item error:', error);
      }
    });
  }

  onApplyDiscount(discountCode: string): void {
    this.loading = true;
    this.error = null;

    this.cartService.applyDiscount(discountCode).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message || 'Invalid discount code';
        this.loading = false;
        console.error('Apply discount error:', error);
      }
    });
  }

  onRemoveDiscount(): void {
    this.loading = true;
    this.error = null;

    this.cartService.removeDiscount().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => {
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message || 'Failed to remove discount';
        this.loading = false;
        console.error('Remove discount error:', error);
      }
    });
  }

  onProceedToCheckout(): void {
    if (this.cartSummary?.itemCount && this.cartSummary.itemCount > 0) {
      this.router.navigate(['/checkout']);
    }
  }

  onClearCart(): void {
    if (confirm('Are you sure you want to clear your cart?')) {
      this.loading = true;
      this.error = null;

      this.cartService.clearCart().pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          this.loading = false;
        },
        error: (error) => {
          this.error = error.message || 'Failed to clear cart';
          this.loading = false;
          console.error('Clear cart error:', error);
        }
      });
    }
  }

  onContinueShopping(): void {
    this.router.navigate(['/products']);
  }

  trackByItemId(index: number, item: CartItem): string {
    return item.id;
  }

  get hasItems(): boolean {
    return !!(this.cart?.items?.length);
  }

  get isEmpty(): boolean {
    return !this.hasItems;
  }
}
