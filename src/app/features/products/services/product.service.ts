import { Injectable, signal } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, switchMap, debounceTime, distinctUntilChanged, shareReplay } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  rating: number;
  reviews: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  rating?: number;
  search?: string;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Signals for reactive state management
  private productsSignal = signal<Product[]>([]);
  private loadingSignal = signal<boolean>(false);
  private filterSignal = signal<ProductFilter>({});

  // Observables for complex operations
  private searchTermSubject = new BehaviorSubject<string>('');
  private filterSubject = new BehaviorSubject<ProductFilter>({});
  private refreshSubject = new BehaviorSubject<void>(undefined);

  // Public readonly signals
  public readonly products = this.productsSignal.asReadonly();
  public readonly loading = this.loadingSignal.asReadonly();
  public readonly currentFilter = this.filterSignal.asReadonly();

  // Filtered products stream
  public readonly filteredProducts$ = combineLatest([
    this.searchTermSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ),
    this.filterSubject,
    this.refreshSubject
  ]).pipe(
    switchMap(([searchTerm, filter]) => {
      this.loadingSignal.set(true);
      const params = this.buildQueryParams(searchTerm, filter);
      return this.apiService.get<ProductListResponse>('/products', params);
    }),
    map(response => {
      this.productsSignal.set(response.products);
      this.loadingSignal.set(false);
      return response.products;
    }),
    shareReplay(1)
  );

  constructor(private apiService: ApiService) {
    // Initialize products load
    this.refreshProducts();
  }

  // CRUD Operations
  getProducts(page = 1, limit = 20): Observable<ProductListResponse> {
    this.loadingSignal.set(true);
    return this.apiService.get<ProductListResponse>(`/products?page=${page}&limit=${limit}`)
      .pipe(
        map(response => {
          this.productsSignal.set(response.products);
          this.loadingSignal.set(false);
          return response;
        })
      );
  }

  getProduct(id: string): Observable<Product> {
    return this.apiService.get<Product>(`/products/${id}`);
  }

  createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product> {
    return this.apiService.post<Product>('/products', product)
      .pipe(
        map(newProduct => {
          const currentProducts = this.productsSignal();
          this.productsSignal.set([...currentProducts, newProduct]);
          return newProduct;
        })
      );
  }

  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return this.apiService.put<Product>(`/products/${id}`, product)
      .pipe(
        map(updatedProduct => {
          const currentProducts = this.productsSignal();
          const index = currentProducts.findIndex(p => p.id === id);
          if (index !== -1) {
            const newProducts = [...currentProducts];
            newProducts[index] = updatedProduct;
            this.productsSignal.set(newProducts);
          }
          return updatedProduct;
        })
      );
  }

  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete<void>(`/products/${id}`)
      .pipe(
        map(() => {
          const currentProducts = this.productsSignal();
          this.productsSignal.set(currentProducts.filter(p => p.id !== id));
        })
      );
  }

  // Search and Filter Operations
  searchProducts(searchTerm: string): void {
    this.searchTermSubject.next(searchTerm);
  }

  applyFilter(filter: ProductFilter): void {
    this.filterSignal.set(filter);
    this.filterSubject.next(filter);
  }

  clearFilter(): void {
    const emptyFilter = {};
    this.filterSignal.set(emptyFilter);
    this.filterSubject.next(emptyFilter);
  }

  refreshProducts(): void {
    this.refreshSubject.next();
  }

  // Category operations
  getCategories(): Observable<string[]> {
    return this.apiService.get<string[]>('/products/categories');
  }

  getProductsByCategory(category: string): Observable<Product[]> {
    return this.apiService.get<Product[]>(`/products/category/${category}`);
  }

  // Featured products
  getFeaturedProducts(): Observable<Product[]> {
    return this.apiService.get<Product[]>('/products/featured');
  }

  // Related products
  getRelatedProducts(productId: string): Observable<Product[]> {
    return this.apiService.get<Product[]>(`/products/${productId}/related`);
  }

  // Stock management
  updateStock(productId: string, quantity: number): Observable<Product> {
    return this.apiService.put<Product>(`/products/${productId}/stock`, { quantity });
  }

  checkStock(productId: string): Observable<{ inStock: boolean; quantity: number }> {
    return this.apiService.get<{ inStock: boolean; quantity: number }>(`/products/${productId}/stock`);
  }

  // Private helper methods
  private buildQueryParams(searchTerm: string, filter: ProductFilter): any {
    const params: any = {};
    
    if (searchTerm) {
      params.search = searchTerm;
    }
    
    if (filter.category) {
      params.category = filter.category;
    }
    
    if (filter.minPrice !== undefined) {
      params.minPrice = filter.minPrice.toString();
    }
    
    if (filter.maxPrice !== undefined) {
      params.maxPrice = filter.maxPrice.toString();
    }
    
    if (filter.inStock !== undefined) {
      params.inStock = filter.inStock.toString();
    }
    
    if (filter.rating !== undefined) {
      params.rating = filter.rating.toString();
    }
    
    return params;
  }
}
