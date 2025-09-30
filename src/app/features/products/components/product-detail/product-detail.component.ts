import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Product } from '../../../../shared/models/product.model';
import { CartService } from '../../../../shared/services/cart.service';

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: Date;
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  product: Product | null = null;
  loading = false;
  error: string | null = null;
  
  selectedImageIndex = 0;
  quantity = 1;
  addingToCart = false;
  activeTab = 'specifications';
  
  mockReviews: Review[] = [
    {
      id: '1',
      userName: 'John D.',
      rating: 5,
      comment: 'Excellent product! Great sound quality and comfortable to wear.',
      date: new Date('2024-01-10')
    },
    {
      id: '2',
      userName: 'Sarah M.',
      rating: 4,
      comment: 'Good headphones, battery life is impressive. Noise cancellation works well.',
      date: new Date('2024-01-08')
    },
    {
      id: '3',
      userName: 'Mike R.',
      rating: 5,
      comment: 'Worth every penny! The build quality is outstanding.',
      date: new Date('2024-01-05')
    }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const productId = params['id'];
        if (productId) {
          this.loadProductDetails(productId);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProductDetails(id?: string): void {
    const productId = id || this.route.snapshot.params['id'];
    if (!productId) return;

    this.loading = true;
    this.error = null;

    this.getMockProduct(productId)
      .then(product => {
        this.product = product;
        this.loading = false;
      })
      .catch(error => {
        this.error = 'Failed to load product details. Please try again.';
        this.loading = false;
        console.error('Error loading product:', error);
      });
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  getStarArray(): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  getDiscountPercentage(): number {
    if (!this.product?.originalPrice || !this.product?.price) return 0;
    return Math.round(((this.product.originalPrice - this.product.price) / this.product.originalPrice) * 100);
  }

  onQuantityChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newQuantity = parseInt(target.value, 10);
    
    if (newQuantity && newQuantity > 0 && this.product?.stockQuantity) {
      this.quantity = Math.min(newQuantity, this.product.stockQuantity);
    } else {
      this.quantity = 1;
    }
  }

  increaseQuantity(): void {
    if (this.product?.stockQuantity && this.quantity < this.product.stockQuantity) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product || !this.isInStock) return;

    this.addingToCart = true;

    const addToCartRequest = {
      productId: this.product.id,
      quantity: this.quantity
    };

    this.cartService.addToCart(addToCartRequest)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.addingToCart = false;
          console.log('Product added to cart successfully');
        },
        error: (error: any) => {
          this.addingToCart = false;
          console.error('Error adding to cart:', error);
        }
      });
  }

  buyNow(): void {
    this.addToCart();
    setTimeout(() => {
      this.router.navigate(['/checkout']);
    }, 500);
  }

  get isInStock(): boolean {
    return !!(this.product?.inStock && (this.product?.stockQuantity || 0) > 0);
  }

  private getMockProduct(id: string): Promise<Product> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id,
          name: 'Premium Wireless Headphones',
          description: 'High-quality wireless headphones with noise cancellation and premium sound quality.',
          price: 199.99,
          originalPrice: 249.99,
          images: [
            'https://via.placeholder.com/600x600/333/fff?text=Headphones+1',
            'https://via.placeholder.com/600x600/666/fff?text=Headphones+2',
            'https://via.placeholder.com/600x600/999/fff?text=Headphones+3'
          ],
          thumbnail: 'https://via.placeholder.com/300x300/333/fff?text=Headphones',
          category: 'Electronics',
          brand: 'AudioTech',
          rating: 4.5,
          reviewCount: 128,
          inStock: true,
          stockQuantity: 25,
          tags: ['wireless', 'noise-cancelling', 'premium'],
          specifications: [
            { name: 'Battery Life', value: '30 hours' },
            { name: 'Connectivity', value: 'Bluetooth 5.0' },
            { name: 'Weight', value: '250g' },
            { name: 'Warranty', value: '2 years' }
          ],
          features: [
            'Active Noise Cancellation',
            'Wireless Bluetooth 5.0',
            '30-hour battery life',
            'Premium sound quality'
          ],
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-15')
        });
      }, 500);
    });
  }
}
