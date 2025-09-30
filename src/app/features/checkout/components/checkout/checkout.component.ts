import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { Cart, CartSummary } from '../../../../shared/models/cart.model';
import { CreateOrderRequest, PaymentMethod, ShippingAddress } from '../../../../shared/models/order.model';
import { CartService } from '../../../../shared/services/cart.service';
import { OrderService } from '../../../orders/services/order.service';
import { PaymentService } from '../../../payment/services/payment.service';
import { ShippingService } from '../../../shipping/services/shipping.service';
import { OrderSummaryComponent } from '../order-summary/order-summary.component';
import { PaymentFormComponent } from '../payment-form/payment-form.component';
import { ShippingFormComponent } from '../shipping-form/shipping-form.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, OrderSummaryComponent, ShippingFormComponent, PaymentFormComponent],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  cartSummary: CartSummary | null = null;
  loading = false;
  error: string | null = null;
  
  // Checkout steps
  currentStep = 1;
  totalSteps = 3;
  
  // Forms
  shippingForm: FormGroup;
  paymentForm: FormGroup;
  
  // Data
  shippingAddress: ShippingAddress | null = null;
  paymentMethod: PaymentMethod | null = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private cartService: CartService,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private shippingService: ShippingService
  ) {
    this.shippingForm = this.createShippingForm();
    this.paymentForm = this.createPaymentForm();
  }

  ngOnInit(): void {
    this.loadCartData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCartData(): void {
    this.loading = true;
    this.error = null;

    combineLatest([
      this.cartService.cart$,
      this.cartService.getCartSummary()
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: ([cart, summary]) => {
        this.cart = cart;
        this.cartSummary = summary;
        this.loading = false;
        
        // Redirect if cart is empty
        if (!cart || !cart.items || cart.items.length === 0) {
          this.router.navigate(['/cart']);
        }
      },
      error: (error) => {
        this.error = error.message || 'Failed to load cart data';
        this.loading = false;
        console.error('Load cart error:', error);
      }
    });
  }

  private createShippingForm(): FormGroup {
    return this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[\d\s\-\(\)]+$/)]],
      address: ['', [Validators.required, Validators.minLength(5)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]],
      country: ['US', [Validators.required]]
    });
  }

  private createPaymentForm(): FormGroup {
    return this.fb.group({
      paymentType: ['card', [Validators.required]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryMonth: ['', [Validators.required, Validators.min(1), Validators.max(12)]],
      expiryYear: ['', [Validators.required, Validators.min(new Date().getFullYear())]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      cardholderName: ['', [Validators.required, Validators.minLength(2)]],
      billingAddressSame: [true]
    });
  }

  // Step navigation
  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      if (this.validateCurrentStep()) {
        this.currentStep++;
      }
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  goToStep(step: number): void {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep = step;
    }
  }

  private validateCurrentStep(): boolean {
    switch (this.currentStep) {
      case 1: // Shipping
        return this.shippingForm.valid;
      case 2: // Payment
        return this.paymentForm.valid;
      default:
        return true;
    }
  }

  // Form handlers
  onShippingFormSubmit(shippingData: ShippingAddress): void {
    this.shippingAddress = shippingData;
    this.nextStep();
  }

  onPaymentFormSubmit(paymentData: PaymentMethod): void {
    this.paymentMethod = paymentData;
    this.nextStep();
  }

  // Order placement
  placeOrder(): void {
    if (!this.cart || !this.shippingAddress || !this.paymentMethod) {
      this.error = 'Missing required information';
      return;
    }

    this.loading = true;
    this.error = null;

    const orderRequest: CreateOrderRequest = {
      items: this.cart.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        selectedVariant: item.selectedVariant
      })),
      shippingAddress: this.shippingAddress,
      paymentMethod: this.paymentMethod,
      subtotal: this.cartSummary?.subtotal || 0,
      tax: this.cartSummary?.tax || 0,
      shipping: this.cartSummary?.shipping || 0,
      discount: this.cartSummary?.discount || 0,
      total: this.cartSummary?.total || 0
    };

    this.orderService.createOrder(orderRequest).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (order) => {
        this.loading = false;
        // Clear cart after successful order
        this.cartService.clearCart().subscribe();
        // Navigate to order confirmation
        this.router.navigate(['/orders', order.id, 'confirmation']);
      },
      error: (error) => {
        this.error = error.message || 'Failed to place order';
        this.loading = false;
        console.error('Place order error:', error);
      }
    });
  }

  // Getters
  get isFirstStep(): boolean {
    return this.currentStep === 1;
  }

  get isLastStep(): boolean {
    return this.currentStep === this.totalSteps;
  }

  get canProceed(): boolean {
    return this.validateCurrentStep() && !this.loading;
  }

  get stepTitle(): string {
    switch (this.currentStep) {
      case 1: return 'Shipping Information';
      case 2: return 'Payment Information';
      case 3: return 'Review & Place Order';
      default: return 'Checkout';
    }
  }

  get progressPercentage(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }
}