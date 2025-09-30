import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject, throwError } from 'rxjs';
import { map, delay } from 'rxjs/operators';
import { 
  Order, 
  CreateOrderRequest, 
  OrderListResponse, 
  OrderSearchParams,
  OrderStatus,
  PaymentStatus 
} from '../../../shared/models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  constructor() {
    // Initialize with some mock orders for development
    this.initializeMockOrders();
  }

  // Create a new order
  createOrder(orderRequest: CreateOrderRequest): Observable<Order> {
    const newOrder: Order = {
      id: this.generateOrderId(),
      userId: 'current-user-id', // In real app, get from auth service
      items: orderRequest.items.map(item => ({
        id: this.generateId(),
        productId: item.productId,
        productName: `Product ${item.productId}`, // In real app, fetch from product service
        productImage: 'https://via.placeholder.com/150',
        quantity: item.quantity,
        price: item.price,
        selectedVariant: item.selectedVariant
      })),
      shippingAddress: orderRequest.shippingAddress,
      paymentMethod: orderRequest.paymentMethod,
      subtotal: orderRequest.subtotal,
      tax: orderRequest.tax,
      shipping: orderRequest.shipping,
      discount: orderRequest.discount,
      total: orderRequest.total,
      status: 'pending',
      paymentStatus: 'processing',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Simulate API delay
    return of(newOrder).pipe(
      delay(1000),
      map(order => {
        const currentOrders = this.ordersSubject.value;
        this.ordersSubject.next([order, ...currentOrders]);
        return order;
      })
    );
  }

  // Get order by ID
  getOrderById(orderId: string): Observable<Order | null> {
    return this.orders$.pipe(
      map(orders => orders.find(order => order.id === orderId) || null)
    );
  }

  // Get orders for current user
  getUserOrders(params?: OrderSearchParams): Observable<OrderListResponse> {
    return this.orders$.pipe(
      delay(300),
      map(orders => {
        let filteredOrders = [...orders];

        // Apply filters
        if (params?.status) {
          filteredOrders = filteredOrders.filter(order => order.status === params.status);
        }

        if (params?.paymentStatus) {
          filteredOrders = filteredOrders.filter(order => order.paymentStatus === params.paymentStatus);
        }

        if (params?.startDate) {
          filteredOrders = filteredOrders.filter(order => order.createdAt >= params.startDate!);
        }

        if (params?.endDate) {
          filteredOrders = filteredOrders.filter(order => order.createdAt <= params.endDate!);
        }

        // Apply sorting
        if (params?.sortBy) {
          filteredOrders.sort((a, b) => {
            const aValue = this.getOrderValue(a, params.sortBy!);
            const bValue = this.getOrderValue(b, params.sortBy!);
            
            if (params.sortDirection === 'desc') {
              return bValue > aValue ? 1 : -1;
            }
            return aValue > bValue ? 1 : -1;
          });
        } else {
          // Default sort by creation date (newest first)
          filteredOrders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        }

        // Apply pagination
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

        return {
          orders: paginatedOrders,
          total: filteredOrders.length,
          page,
          limit,
          totalPages: Math.ceil(filteredOrders.length / limit)
        };
      })
    );
  }

  // Update order status
  updateOrderStatus(orderId: string, status: OrderStatus): Observable<Order> {
    return this.orders$.pipe(
      map(orders => {
        const orderIndex = orders.findIndex(order => order.id === orderId);
        if (orderIndex === -1) {
          throw new Error('Order not found');
        }

        const updatedOrder = {
          ...orders[orderIndex],
          status,
          updatedAt: new Date()
        };

        const updatedOrders = [...orders];
        updatedOrders[orderIndex] = updatedOrder;
        this.ordersSubject.next(updatedOrders);

        return updatedOrder;
      })
    );
  }

  // Update payment status
  updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus): Observable<Order> {
    return this.orders$.pipe(
      map(orders => {
        const orderIndex = orders.findIndex(order => order.id === orderId);
        if (orderIndex === -1) {
          throw new Error('Order not found');
        }

        const updatedOrder = {
          ...orders[orderIndex],
          paymentStatus,
          updatedAt: new Date()
        };

        const updatedOrders = [...orders];
        updatedOrders[orderIndex] = updatedOrder;
        this.ordersSubject.next(updatedOrders);

        return updatedOrder;
      })
    );
  }

  // Cancel order
  cancelOrder(orderId: string): Observable<Order> {
    return this.updateOrderStatus(orderId, 'cancelled');
  }

  // Get order statistics
  getOrderStats(): Observable<{
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalRevenue: number;
  }> {
    return this.orders$.pipe(
      map(orders => ({
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        completedOrders: orders.filter(o => o.status === 'delivered').length,
        totalRevenue: orders
          .filter(o => o.paymentStatus === 'completed')
          .reduce((sum, order) => sum + order.total, 0)
      }))
    );
  }

  // Private helper methods
  private generateOrderId(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD-${timestamp.slice(-6)}-${random}`;
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private getOrderValue(order: Order, field: string): any {
    switch (field) {
      case 'createdAt':
        return order.createdAt.getTime();
      case 'total':
        return order.total;
      case 'status':
        return order.status;
      default:
        return order.createdAt.getTime();
    }
  }

  private initializeMockOrders(): void {
    const mockOrders: Order[] = [
      {
        id: 'ORD-123456-ABC123',
        userId: 'current-user-id',
        items: [
          {
            id: 'item1',
            productId: '1',
            productName: 'Wireless Bluetooth Headphones',
            productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
            quantity: 1,
            price: 79.99
          }
        ],
        shippingAddress: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890',
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'US'
        },
        paymentMethod: {
          type: 'card',
          cardNumber: '**** **** **** 1234'
        },
        subtotal: 79.99,
        tax: 6.40,
        shipping: 9.99,
        discount: 0,
        total: 96.38,
        status: 'delivered',
        paymentStatus: 'completed',
        trackingNumber: 'TRK123456789',
        estimatedDelivery: new Date('2024-02-15'),
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-02-14')
      }
    ];

    this.ordersSubject.next(mockOrders);
  }
}
