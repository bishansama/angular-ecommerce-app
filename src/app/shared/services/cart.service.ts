import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Cart, CartItem, CartSummary, AddToCartRequest, UpdateCartItemRequest, ProductVariant } from '../models/cart.model';
import { ProductService } from './product.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly CART_STORAGE_KEY = 'ecommerce_cart';
  private readonly TAX_RATE = 0.08; // 8% tax rate
  private readonly FREE_SHIPPING_THRESHOLD = 50;
  private readonly SHIPPING_COST = 5.99;

  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();

  constructor(private productService: ProductService) {
    this.loadCartFromStorage();
  }

  // Get current cart
  getCurrentCart(): Cart | null {
    return this.cartSubject.value;
  }

  // Get cart summary
  getCartSummary(): Observable<CartSummary> {
    return this.cart$.pipe(
      map(cart => {
        if (!cart) {
          return {
            itemCount: 0,
            subtotal: 0,
            tax: 0,
            shipping: 0,
            discount: 0,
            total: 0
          };
        }

        const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * this.TAX_RATE;
        const shipping = subtotal >= this.FREE_SHIPPING_THRESHOLD ? 0 : this.SHIPPING_COST;
        const discount = cart.discount || 0;
        const total = subtotal + tax + shipping - discount;

        return {
          itemCount,
          subtotal,
          tax,
          shipping,
          discount,
          total
        };
      })
    );
  }

  // Add item to cart
  addToCart(request: AddToCartRequest): Observable<Cart> {
    return this.productService.getProductById(request.productId).pipe(
      map(product => {
        if (!product) {
          throw new Error('Product not found');
        }

        let cart = this.getCurrentCart();
        if (!cart) {
          cart = this.createNewCart();
        }

        // Check if item already exists in cart
        const existingItemIndex = cart.items.findIndex(item => 
          item.productId === request.productId && 
          this.compareVariants(item.selectedVariant, request.variant)
        );

        if (existingItemIndex >= 0) {
          // Update existing item quantity
          const existingItem = cart.items[existingItemIndex];
          const newQuantity = existingItem.quantity + request.quantity;
          
          if (newQuantity > existingItem.maxQuantity) {
            throw new Error(`Cannot add more than ${existingItem.maxQuantity} items`);
          }

          cart.items[existingItemIndex].quantity = newQuantity;
        } else {
          // Add new item to cart
          const cartItem: CartItem = {
            id: this.generateId(),
            productId: product.id,
            productName: product.name,
            productImage: product.thumbnail,
            price: product.price,
            originalPrice: product.originalPrice,
            quantity: request.quantity,
            maxQuantity: product.stockQuantity,
            inStock: product.inStock,
            selectedVariant: request.variant
          };

          cart.items.push(cartItem);
        }

        cart.updatedAt = new Date();
        this.updateCart(cart);
        return cart;
      })
    );
  }

  // Remove item from cart
  removeFromCart(itemId: string): Observable<Cart> {
    const cart = this.getCurrentCart();
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(item => item.id !== itemId);
    cart.updatedAt = new Date();
    this.updateCart(cart);
    
    return of(cart);
  }

  // Update item quantity
  updateCartItem(request: UpdateCartItemRequest): Observable<Cart> {
    const cart = this.getCurrentCart();
    if (!cart) {
      throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex(item => item.id === request.itemId);
    if (itemIndex === -1) {
      throw new Error('Item not found in cart');
    }

    const item = cart.items[itemIndex];
    
    if (request.quantity <= 0) {
      // Remove item if quantity is 0 or negative
      cart.items.splice(itemIndex, 1);
    } else if (request.quantity > item.maxQuantity) {
      throw new Error(`Cannot add more than ${item.maxQuantity} items`);
    } else {
      item.quantity = request.quantity;
    }

    cart.updatedAt = new Date();
    this.updateCart(cart);
    
    return of(cart);
  }

  // Clear entire cart
  clearCart(): Observable<boolean> {
    const cart = this.createNewCart();
    this.updateCart(cart);
    return of(true);
  }

  // Get item count
  getItemCount(): Observable<number> {
    return this.cart$.pipe(
      map(cart => cart ? cart.items.reduce((sum, item) => sum + item.quantity, 0) : 0)
    );
  }

  // Check if product is in cart
  isProductInCart(productId: string, variant?: ProductVariant): Observable<boolean> {
    return this.cart$.pipe(
      map(cart => {
        if (!cart) return false;
        return cart.items.some(item => 
          item.productId === productId && 
          this.compareVariants(item.selectedVariant, variant)
        );
      })
    );
  }

  // Get product quantity in cart
  getProductQuantityInCart(productId: string, variant?: ProductVariant): Observable<number> {
    return this.cart$.pipe(
      map(cart => {
        if (!cart) return 0;
        const item = cart.items.find(item => 
          item.productId === productId && 
          this.compareVariants(item.selectedVariant, variant)
        );
        return item ? item.quantity : 0;
      })
    );
  }

  // Apply discount code
  applyDiscount(discountCode: string): Observable<Cart> {
    const cart = this.getCurrentCart();
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Mock discount logic - in real app, this would call an API
    const discounts: { [key: string]: number } = {
      'SAVE10': 10,
      'WELCOME20': 20,
      'FREESHIP': 0 // Free shipping
    };

    const discountAmount = discounts[discountCode.toUpperCase()];
    if (discountAmount === undefined) {
      throw new Error('Invalid discount code');
    }

    cart.discount = discountAmount;
    cart.updatedAt = new Date();
    this.updateCart(cart);
    
    return of(cart);
  }

  // Remove discount
  removeDiscount(): Observable<Cart> {
    const cart = this.getCurrentCart();
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.discount = 0;
    cart.updatedAt = new Date();
    this.updateCart(cart);
    
    return of(cart);
  }

  // Private helper methods
  private createNewCart(): Cart {
    return {
      id: this.generateId(),
      items: [],
      subtotal: 0,
      tax: 0,
      shipping: 0,
      discount: 0,
      total: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private updateCart(cart: Cart): void {
    this.cartSubject.next(cart);
    this.saveCartToStorage(cart);
  }

  private loadCartFromStorage(): void {
    try {
      const cartData = localStorage.getItem(this.CART_STORAGE_KEY);
      if (cartData) {
        const cart = JSON.parse(cartData);
        // Convert date strings back to Date objects
        cart.createdAt = new Date(cart.createdAt);
        cart.updatedAt = new Date(cart.updatedAt);
        this.cartSubject.next(cart);
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
      this.cartSubject.next(null);
    }
  }

  private saveCartToStorage(cart: Cart): void {
    try {
      localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  private compareVariants(variant1?: ProductVariant, variant2?: ProductVariant): boolean {
    if (!variant1 && !variant2) return true;
    if (!variant1 || !variant2) return false;
    return variant1.id === variant2.id;
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}