import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { CartSummary } from '../../../../shared/models/cart.model';

@Component({
  selector: 'app-cart-summary',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './cart-summary.component.html',
  styleUrls: ['./cart-summary.component.scss']
})
export class CartSummaryComponent {
  @Input() summary: CartSummary | null = null;
  @Input() loading = false;
  @Input() showDiscountInput = true;
  @Input() showCheckoutButton = true;

  @Output() applyDiscount = new EventEmitter<string>();
  @Output() removeDiscount = new EventEmitter<void>();
  @Output() proceedToCheckout = new EventEmitter<void>();

  discountForm: FormGroup;
  discountApplied = false;
  discountCode = '';

  constructor(private fb: FormBuilder) {
    this.discountForm = this.fb.group({
      discountCode: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  get freeShippingThreshold(): number {
    return 50; // $50 for free shipping
  }

  get freeShippingProgress(): number {
    if (!this.summary) return 0;
    return Math.min((this.summary.subtotal / this.freeShippingThreshold) * 100, 100);
  }

  get remainingForFreeShipping(): number {
    if (!this.summary) return this.freeShippingThreshold;
    return Math.max(this.freeShippingThreshold - this.summary.subtotal, 0);
  }

  get qualifiesForFreeShipping(): boolean {
    return this.freeShippingProgress >= 100;
  }

  onApplyDiscount(): void {
    if (this.discountForm.valid && !this.loading) {
      const discountCode = this.discountForm.get('discountCode')?.value;
      this.applyDiscount.emit(discountCode);
      this.discountApplied = true;
    }
  }

  onRemoveDiscount(): void {
    this.removeDiscount.emit();
    this.discountForm.reset();
    this.discountApplied = false;
  }

  onCheckout(): void {
    if (this.summary && this.summary.itemCount > 0 && !this.loading) {
      this.proceedToCheckout.emit();
    }
  }

  get isDiscountFormValid(): boolean {
    return this.discountForm.valid;
  }

  get hasDiscount(): boolean {
    return this.summary?.discount ? this.summary.discount > 0 : false;
  }

  get hasItems(): boolean {
    return this.summary ? this.summary.itemCount > 0 : false;
  }

  get isFreeShipping(): boolean {
    return this.qualifiesForFreeShipping;
  }

  get freeShippingRemaining(): number {
    return this.remainingForFreeShipping;
  }

  onDiscountInputKeyup(event: any): void {
    if (event.key === 'Enter') {
      this.onApplyDiscount();
    }
  }
}
