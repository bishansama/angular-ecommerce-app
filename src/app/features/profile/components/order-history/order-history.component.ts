import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { OrderService } from '../../../orders/services/order.service';
import { Order, OrderSearchParams, OrderStatus, PaymentStatus } from '../../../../shared/models/order.model';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.scss']
})
export class OrderHistoryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  orders: Order[] = [];
  isLoading = true;
  currentPage = 1;
  totalPages = 1;
  totalOrders = 0;
  limit = 10;
  
  // Filter options
  selectedStatus: OrderStatus | '' = '';
  selectedPaymentStatus: PaymentStatus | '' = '';
  sortBy = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Available filter options
  orderStatuses: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
  paymentStatuses: PaymentStatus[] = ['pending', 'processing', 'completed', 'failed', 'refunded'];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrders(): void {
    this.isLoading = true;
    
    const params: OrderSearchParams = {
      page: this.currentPage,
      limit: this.limit,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection
    };
    
    if (this.selectedStatus) {
      params.status = this.selectedStatus;
    }
    
    if (this.selectedPaymentStatus) {
      params.paymentStatus = this.selectedPaymentStatus;
    }
    
    this.orderService.getUserOrders(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.orders = response.orders;
          this.totalPages = response.totalPages;
          this.totalOrders = response.total;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading orders:', error);
          this.isLoading = false;
        }
      });
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadOrders();
  }

  onSortChange(): void {
    this.loadOrders();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadOrders();
  }

  getStatusClass(status: OrderStatus): string {
    const statusClasses: Record<OrderStatus, string> = {
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'processing': 'status-processing',
      'shipped': 'status-shipped',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled',
      'returned': 'status-returned'
    };
    return statusClasses[status] || 'status-default';
  }

  getPaymentStatusClass(status: PaymentStatus): string {
    const statusClasses: Record<PaymentStatus, string> = {
      'pending': 'payment-pending',
      'processing': 'payment-processing',
      'completed': 'payment-completed',
      'failed': 'payment-failed',
      'refunded': 'payment-refunded'
    };
    return statusClasses[status] || 'payment-default';
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.selectedPaymentStatus = '';
    this.sortBy = 'createdAt';
    this.sortDirection = 'desc';
    this.currentPage = 1;
    this.loadOrders();
  }

  viewOrderDetails(orderId: string): void {
    // In a real app, navigate to order details page
    console.log('View order details:', orderId);
  }

  reorderItems(order: Order): void {
    // In a real app, add order items to cart
    console.log('Reorder items:', order);
  }

  cancelOrder(orderId: string): void {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.orderService.cancelOrder(orderId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadOrders();
          },
          error: (error) => {
            console.error('Error cancelling order:', error);
          }
        });
    }
  }
}