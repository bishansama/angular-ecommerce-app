import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { PaymentMethod, PaymentType } from '../../../shared/models/order.model';

export interface PaymentRequest {
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  orderId: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message: string;
}

export interface CardValidationResult {
  isValid: boolean;
  cardType: string;
  errors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  constructor() { }

  processPayment(request: PaymentRequest): Observable<PaymentResponse> {
    // Simulate payment processing
    return of(null).pipe(
      delay(2000), // Simulate network delay
      map(() => {
        // Simulate random success/failure for demo
        const success = Math.random() > 0.1; // 90% success rate
        
        if (success) {
          return {
            success: true,
            transactionId: this.generateTransactionId(),
            message: 'Payment processed successfully'
          };
        } else {
          throw new Error('Payment failed. Please try again.');
        }
      })
    );
  }

  validateCard(cardNumber: string, expiryDate: string, cvv: string): Observable<CardValidationResult> {
    return of(null).pipe(
      delay(500),
      map(() => {
        const errors: string[] = [];
        
        // Validate card number
        const cleanCardNumber = cardNumber.replace(/\s/g, '');
        if (!this.isValidCardNumber(cleanCardNumber)) {
          errors.push('Invalid card number');
        }
        
        // Validate expiry date
        if (!this.isValidExpiryDate(expiryDate)) {
          errors.push('Invalid expiry date');
        }
        
        // Validate CVV
        if (!this.isValidCVV(cvv)) {
          errors.push('Invalid CVV');
        }
        
        return {
          isValid: errors.length === 0,
          cardType: this.getCardType(cleanCardNumber),
          errors
        };
      })
    );
  }

  getCardType(cardNumber: string): string {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(cleanNumber)) return 'visa';
    if (/^5[1-5]/.test(cleanNumber)) return 'mastercard';
    if (/^3[47]/.test(cleanNumber)) return 'amex';
    if (/^6/.test(cleanNumber)) return 'discover';
    
    return 'unknown';
  }

  private isValidCardNumber(cardNumber: string): boolean {
    // Luhn algorithm
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber.charAt(i), 10);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  }

  private isValidExpiryDate(expiryDate: string): boolean {
    const [month, year] = expiryDate.split('/');
    if (!month || !year) return false;
    
    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10) + 2000; // Assuming YY format
    
    if (monthNum < 1 || monthNum > 12) return false;
    
    const now = new Date();
    const expiry = new Date(yearNum, monthNum - 1);
    
    return expiry > now;
  }

  private isValidCVV(cvv: string): boolean {
    return /^\d{3,4}$/.test(cvv);
  }

  private generateTransactionId(): string {
    return 'txn_' + Math.random().toString(36).substr(2, 9);
  }

  getSupportedPaymentMethods(): Observable<PaymentType[]> {
    return of(['card', 'paypal', 'apple_pay', 'google_pay']);
  }

  refundPayment(transactionId: string, amount?: number): Observable<PaymentResponse> {
    return of(null).pipe(
      delay(1500),
      map(() => ({
        success: true,
        transactionId: this.generateTransactionId(),
        message: 'Refund processed successfully'
      }))
    );
  }
}
