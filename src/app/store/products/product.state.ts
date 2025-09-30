import { Product, ProductFilter } from '../../features/products/services/product.service';

export interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  categories: string[];
  filter: ProductFilter;
  isLoading: boolean;
  error: string | null;
  total: number;
  currentPage: number;
}