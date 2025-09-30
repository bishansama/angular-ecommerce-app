import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService } from '../../../../shared/services/product.service';
import { Product, ProductSearchParams, ProductListResponse } from '../../../../shared/models/product.model';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  loading = false;
  error: string | null = null;
  
  // Pagination
  currentPage = 1;
  totalPages = 1;
  totalProducts = 0;
  productsPerPage = 12;
  
  // Search and filters
  searchQuery = '';
  selectedCategory = '';
  selectedBrand = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Available options
  categories: string[] = [];
  brands: string[] = [];
  
  // View mode
  viewMode: 'grid' | 'list' = 'grid';
  
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeData();
    this.setupSearch();
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeData(): void {
    // Load categories
    this.productService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe(categories => {
        this.categories = categories;
      });

    // Load brands
    this.productService.getBrands()
      .pipe(takeUntil(this.destroy$))
      .subscribe(brands => {
        this.brands = brands;
      });
  }

  private setupSearch(): void {
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(query => {
        this.searchQuery = query;
        this.currentPage = 1;
        this.loadProducts();
      });
  }

  loadProducts(): void {
    this.loading = true;
    this.error = null;

    const searchParams: ProductSearchParams = {
      query: this.searchQuery || undefined,
      page: this.currentPage,
      limit: this.productsPerPage,
      sort: {
        field: this.sortBy as any,
        direction: this.sortDirection
      },
      filters: {
        category: this.selectedCategory || undefined,
        brand: this.selectedBrand || undefined,
        minPrice: this.minPrice || undefined,
        maxPrice: this.maxPrice || undefined,
        inStock: true
      }
    };

    this.productService.getProducts(searchParams)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ProductListResponse) => {
          this.products = response.products;
          this.totalProducts = response.total;
          this.totalPages = response.totalPages;
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load products. Please try again.';
          this.loading = false;
          console.error('Error loading products:', error);
        }
      });
  }

  onSearch(query: string): void {
    this.searchSubject.next(query);
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.currentPage = 1;
    this.loadProducts();
  }

  onBrandChange(brand: string): void {
    this.selectedBrand = brand;
    this.currentPage = 1;
    this.loadProducts();
  }

  onPriceRangeChange(): void {
    this.currentPage = 1;
    this.loadProducts();
  }

  onSortChange(field: string): void {
    if (this.sortBy === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
    this.currentPage = 1;
    this.loadProducts();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onViewModeChange(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }

  onAddToCart(product: Product): void {
    // TODO: Implement cart service
    console.log('Adding to cart:', product);
    // For now, just show a simple alert
    alert(`${product.name} added to cart!`);
  }

  onViewProductDetails(productId: string): void {
    this.router.navigate(['/products', productId]);
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.selectedBrand = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'name';
    this.sortDirection = 'asc';
    this.currentPage = 1;
    this.loadProducts();
  }

  getPaginationArray(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  trackByProductId(index: number, product: Product): string {
    return product.id;
  }
}
