import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Product, ProductListResponse, ProductSearchParams } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    const mockProducts: Product[] = [
      {
        id: '1',
        name: 'Premium Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation and premium sound quality.',
        price: 299.99,
        originalPrice: 399.99,
        discount: 25,
        category: 'Electronics',
        subcategory: 'Audio',
        brand: 'AudioTech',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
        rating: 4.5,
        reviewCount: 128,
        inStock: true,
        stockQuantity: 45,
        tags: ['wireless', 'noise-cancelling', 'premium'],
        specifications: [
          { name: 'Battery Life', value: '30 hours' },
          { name: 'Connectivity', value: 'Bluetooth 5.0' },
          { name: 'Weight', value: '250g' }
        ],
        features: ['Active Noise Cancellation', 'Quick Charge', 'Voice Assistant'],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20')
      },
      {
        id: '2',
        name: 'Smart Fitness Watch',
        description: 'Advanced fitness tracking watch with heart rate monitoring and GPS.',
        price: 199.99,
        category: 'Electronics',
        subcategory: 'Wearables',
        brand: 'FitTech',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
          'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300',
        rating: 4.2,
        reviewCount: 89,
        inStock: true,
        stockQuantity: 32,
        tags: ['fitness', 'smartwatch', 'gps'],
        specifications: [
          { name: 'Display', value: '1.4" AMOLED' },
          { name: 'Battery', value: '7 days' },
          { name: 'Water Resistance', value: '5ATM' }
        ],
        features: ['Heart Rate Monitor', 'GPS Tracking', 'Sleep Analysis'],
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-18')
      },
      {
        id: '3',
        name: 'Ergonomic Office Chair',
        description: 'Comfortable ergonomic office chair with lumbar support and adjustable height.',
        price: 449.99,
        originalPrice: 599.99,
        discount: 25,
        category: 'Furniture',
        subcategory: 'Office',
        brand: 'ComfortSeating',
        images: [
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500',
          'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300',
        rating: 4.7,
        reviewCount: 156,
        inStock: true,
        stockQuantity: 18,
        tags: ['ergonomic', 'office', 'comfortable'],
        specifications: [
          { name: 'Material', value: 'Mesh & Fabric' },
          { name: 'Weight Capacity', value: '300 lbs' },
          { name: 'Warranty', value: '5 years' }
        ],
        features: ['Lumbar Support', 'Adjustable Arms', 'Tilt Mechanism'],
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: '4',
        name: 'Professional Camera Lens',
        description: '85mm f/1.4 professional portrait lens with exceptional image quality.',
        price: 1299.99,
        category: 'Electronics',
        subcategory: 'Photography',
        brand: 'LensMaster',
        images: [
          'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500',
          'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300',
        rating: 4.8,
        reviewCount: 67,
        inStock: true,
        stockQuantity: 8,
        tags: ['photography', 'professional', 'portrait'],
        specifications: [
          { name: 'Focal Length', value: '85mm' },
          { name: 'Aperture', value: 'f/1.4' },
          { name: 'Weight', value: '1.2kg' }
        ],
        features: ['Weather Sealed', 'Image Stabilization', 'Silent Autofocus'],
        createdAt: new Date('2024-01-08'),
        updatedAt: new Date('2024-01-22')
      },
      {
        id: '5',
        name: 'Organic Cotton T-Shirt',
        description: 'Soft and comfortable organic cotton t-shirt in various colors.',
        price: 29.99,
        category: 'Clothing',
        subcategory: 'Shirts',
        brand: 'EcoWear',
        images: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
          'https://images.unsplash.com/photo-1583743814966-8936f37f4678?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300',
        rating: 4.3,
        reviewCount: 234,
        inStock: true,
        stockQuantity: 150,
        tags: ['organic', 'cotton', 'casual'],
        specifications: [
          { name: 'Material', value: '100% Organic Cotton' },
          { name: 'Fit', value: 'Regular' },
          { name: 'Care', value: 'Machine Washable' }
        ],
        features: ['Eco-Friendly', 'Soft Touch', 'Breathable'],
        createdAt: new Date('2024-01-12'),
        updatedAt: new Date('2024-01-19')
      },
      {
        id: '6',
        name: 'Stainless Steel Water Bottle',
        description: 'Insulated stainless steel water bottle that keeps drinks cold for 24 hours.',
        price: 34.99,
        category: 'Sports',
        subcategory: 'Hydration',
        brand: 'HydroLife',
        images: [
          'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500',
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
        ],
        thumbnail: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300',
        rating: 4.6,
        reviewCount: 312,
        inStock: true,
        stockQuantity: 75,
        tags: ['insulated', 'stainless-steel', 'eco-friendly'],
        specifications: [
          { name: 'Capacity', value: '750ml' },
          { name: 'Material', value: 'Stainless Steel' },
          { name: 'Insulation', value: 'Double Wall' }
        ],
        features: ['BPA Free', 'Leak Proof', 'Temperature Retention'],
        createdAt: new Date('2024-01-14'),
        updatedAt: new Date('2024-01-21')
      }
    ];

    this.productsSubject.next(mockProducts);
  }

  getProducts(params?: ProductSearchParams): Observable<ProductListResponse> {
    return this.products$.pipe(
      delay(500), // Simulate API delay
      map(products => {
        let filteredProducts = [...products];

        // Apply search query
        if (params?.query) {
          const query = params.query.toLowerCase();
          filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query) ||
            product.brand.toLowerCase().includes(query) ||
            product.tags.some(tag => tag.toLowerCase().includes(query))
          );
        }

        // Apply filters
        if (params?.filters) {
          const filters = params.filters;
          
          if (filters.category) {
            filteredProducts = filteredProducts.filter(p => p.category === filters.category);
          }
          
          if (filters.subcategory) {
            filteredProducts = filteredProducts.filter(p => p.subcategory === filters.subcategory);
          }
          
          if (filters.brand) {
            filteredProducts = filteredProducts.filter(p => p.brand === filters.brand);
          }
          
          if (filters.minPrice !== undefined) {
            filteredProducts = filteredProducts.filter(p => p.price >= filters.minPrice!);
          }
          
          if (filters.maxPrice !== undefined) {
            filteredProducts = filteredProducts.filter(p => p.price <= filters.maxPrice!);
          }
          
          if (filters.rating !== undefined) {
            filteredProducts = filteredProducts.filter(p => p.rating >= filters.rating!);
          }
          
          if (filters.inStock !== undefined) {
            filteredProducts = filteredProducts.filter(p => p.inStock === filters.inStock);
          }
        }

        // Apply sorting
        if (params?.sort) {
          const { field, direction } = params.sort;
          filteredProducts.sort((a, b) => {
            let aValue = a[field];
            let bValue = b[field];
            
            if (field === 'createdAt') {
              aValue = new Date(aValue).getTime();
              bValue = new Date(bValue).getTime();
            }
            
            if (direction === 'asc') {
              return aValue > bValue ? 1 : -1;
            } else {
              return aValue < bValue ? 1 : -1;
            }
          });
        }

        // Apply pagination
        const page = params?.page || 1;
        const limit = params?.limit || 12;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

        return {
          products: paginatedProducts,
          total: filteredProducts.length,
          page,
          limit,
          totalPages: Math.ceil(filteredProducts.length / limit)
        };
      })
    );
  }

  getProductById(id: string): Observable<Product | null> {
    return this.products$.pipe(
      map(products => products.find(p => p.id === id) || null)
    );
  }

  getCategories(): Observable<string[]> {
    return this.products$.pipe(
      map(products => [...new Set(products.map(p => p.category))])
    );
  }

  getBrands(): Observable<string[]> {
    return this.products$.pipe(
      map(products => [...new Set(products.map(p => p.brand))])
    );
  }

  getFeaturedProducts(limit: number = 4): Observable<Product[]> {
    return this.products$.pipe(
      map(products => 
        products
          .filter(p => p.rating >= 4.5)
          .sort((a, b) => b.rating - a.rating)
          .slice(0, limit)
      )
    );
  }
}