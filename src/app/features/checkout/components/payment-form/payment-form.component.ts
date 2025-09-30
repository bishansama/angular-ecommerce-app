import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { PaymentMethod } from '../../../../shared/models/order.model';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './payment-form.component.html',
  styleUrls: ['./payment-form.component.scss']
})
export class PaymentFormComponent implements OnInit {
  @Input() form!: FormGroup;
  @Input() loading = false;
  @Input() shippingAddress: any = null;
  @Output() formSubmit = new EventEmitter<PaymentMethod>();

  paymentMethods = [
    { id: 'credit_card', name: 'Credit Card', icon: '💳' },
    { id: 'debit_card', name: 'Debit Card', icon: '💳' },
    { id: 'paypal', name: 'PayPal', icon: '🅿️' },
    { id: 'apple_pay', name: 'Apple Pay', icon: '🍎' },
    { id: 'google_pay', name: 'Google Pay', icon: '🔵' }
  ];

  cardTypes = [
    { type: 'visa', pattern: /^4/, icon: 'visa' },
    { type: 'mastercard', pattern: /^5[1-5]/, icon: 'mastercard' },
    { type: 'amex', pattern: /^3[47]/, icon: 'amex' },
    { type: 'discover', pattern: /^6(?:011|5)/, icon: 'discover' }
  ];

  selectedPaymentMethod = 'credit_card';
  detectedCardType = '';

  ngOnInit(): void {
    this.selectedPaymentMethod = this.form.get('paymentMethod')?.value || 'credit_card';
    this.setupCardNumberValidation();
  }

  onSubmit(): void {
    if (this.form.valid && !this.loading) {
      const formValue = this.form.value;
      const paymentMethod: PaymentMethod = {
        type: formValue.paymentMethod,
        cardNumber: formValue.cardNumber ? this.maskCardNumber(formValue.cardNumber) : undefined,
        expiryMonth: formValue.expiryMonth,
        expiryYear: formValue.expiryYear,
        cvv: formValue.cvv,
        cardholderName: formValue.cardholderName,
        billingAddress: formValue.billingAddress
      };
      
      this.formSubmit.emit(paymentMethod);
    }
  }

  onPaymentMethodChange(method: string): void {
    this.selectedPaymentMethod = method;
    this.form.patchValue({ paymentMethod: method });
    
    // Clear card fields if not using card payment
    if (!this.isCardPayment(method)) {
      this.form.patchValue({
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        cardholderName: ''
      });
    }
  }

  isCardPayment(method?: string): boolean {
    const paymentMethod = method || this.selectedPaymentMethod;
    return paymentMethod === 'credit_card' || paymentMethod === 'debit_card';
  }

  private setupCardNumberValidation(): void {
    const cardNumberControl = this.form.get('cardNumber');
    if (cardNumberControl) {
      cardNumberControl.valueChanges.subscribe(value => {
        if (value) {
          this.detectCardType(value);
          // Format card number with spaces
          const formatted = this.formatCardNumber(value);
          if (formatted !== value) {
            cardNumberControl.setValue(formatted, { emitEvent: false });
          }
        } else {
          this.detectedCardType = '';
        }
      });
    }
  }

  private detectCardType(cardNumber: string): void {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    const cardType = this.cardTypes.find(type => type.pattern.test(cleanNumber));
    this.detectedCardType = cardType ? cardType.type : '';
  }

  private formatCardNumber(value: string): string {
    // Remove all non-digits
    const cleanValue = value.replace(/\D/g, '');
    
    // Add spaces every 4 digits
    const formatted = cleanValue.replace(/(\d{4})(?=\d)/g, '$1 ');
    
    // Limit to 19 characters (16 digits + 3 spaces)
    return formatted.substring(0, 19);
  }

  private maskCardNumber(cardNumber: string): string {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    if (cleanNumber.length < 4) return cardNumber;
    
    const lastFour = cleanNumber.slice(-4);
    const masked = '*'.repeat(cleanNumber.length - 4) + lastFour;
    return this.formatCardNumber(masked);
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    event.target.value = value;
    
    // Update form control
    if (value.length === 5) {
      const [month, year] = value.split('/');
      this.form.patchValue({
        expiryMonth: month,
        expiryYear: '20' + year
      });
    }
  }

  getFieldError(fieldName: string): string | null {
    const field = this.form.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      const errors = field.errors;
      if (errors) {
        if (errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
        if (errors['pattern']) {
          if (fieldName === 'cardNumber') return 'Please enter a valid card number';
          if (fieldName === 'cvv') return 'Please enter a valid CVV';
        }
        if (errors['minlength']) return `${this.getFieldLabel(fieldName)} is too short`;
        if (errors['maxlength']) return `${this.getFieldLabel(fieldName)} is too long`;
      }
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      paymentMethod: 'Payment method',
      cardNumber: 'Card number',
      expiryMonth: 'Expiry month',
      expiryYear: 'Expiry year',
      cvv: 'CVV',
      cardholderName: 'Cardholder name'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getCardTypeIcon(): string {
    const cardType = this.cardTypes.find(type => type.type === this.detectedCardType);
    return cardType ? cardType.icon : '';
  }

  getExpiryYears(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 15; i++) {
      years.push(currentYear + i);
    }
    return years;
  }

  getExpiryMonths(): string[] {
    return Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      return month.toString().padStart(2, '0');
    });
  }

  getSelectedPaymentMethodName(): string {
    const method = this.paymentMethods.find(m => m.id === this.selectedPaymentMethod);
    return method?.name || '';
  }

  getSelectedPaymentMethodIcon(): string {
    const method = this.paymentMethods.find(m => m.id === this.selectedPaymentMethod);
    return method?.icon || '';
  }
}