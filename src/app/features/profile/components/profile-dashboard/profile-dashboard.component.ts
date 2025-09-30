import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthService, User } from '../../../../core/services/auth.service';
import { OrderService } from '../../../orders/services/order.service';

@Component({
  selector: 'app-profile-dashboard',
  standalone: true,
  imports: [CommonModule, TitleCasePipe],
  templateUrl: './profile-dashboard.component.html',
  styleUrls: ['./profile-dashboard.component.scss']
})
export class ProfileDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  user: User | null = null;
  orderStats: any = null;
  isLoading = true;

  constructor(
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadOrderStats();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUserData(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.user = user;
      });
  }

  private loadOrderStats(): void {
    this.orderService.getOrderStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => {
          this.orderStats = stats;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading order stats:', error);
          this.isLoading = false;
        }
      });
  }

  navigateToOrders(): void {
    this.router.navigate(['/profile/orders']);
  }

  navigateToSettings(): void {
    this.router.navigate(['/profile/settings']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}