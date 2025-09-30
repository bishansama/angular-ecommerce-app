import { AuthState } from './auth/auth.state';
import { ProductState } from './products/product.state';
import { CartState } from './cart/cart.state';
import { OrderState } from './orders/order.state';

export interface AppState {
  auth: AuthState;
  products: ProductState;
  cart: CartState;
  orders: OrderState;
}