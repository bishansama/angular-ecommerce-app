import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { ShippingAddress } from '../../../shared/models/order.model';

export interface ShippingOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: number;
  carrier: string;
}

export interface ShippingRate {
  option: ShippingOption;
  cost: number;
  currency: string;
}

export interface AddressValidationResult {
  isValid: boolean;
  suggestions?: ShippingAddress[];
  errors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ShippingService {

  constructor() { }

  getShippingOptions(address: ShippingAddress, weight?: number): Observable<ShippingOption[]> {
    // Mock shipping options based on location
    const baseOptions: ShippingOption[] = [
      {
        id: 'standard',
        name: 'Standard Shipping',
        description: 'Delivered in 5-7 business days',
        price: 5.99,
        estimatedDays: 7,
        carrier: 'USPS'
      },
      {
        id: 'express',
        name: 'Express Shipping',
        description: 'Delivered in 2-3 business days',
        price: 12.99,
        estimatedDays: 3,
        carrier: 'FedEx'
      },
      {
        id: 'overnight',
        name: 'Overnight Shipping',
        description: 'Delivered next business day',
        price: 24.99,
        estimatedDays: 1,
        carrier: 'UPS'
      }
    ];

    return of(baseOptions).pipe(
      delay(800),
      map(options => {
        // Adjust pricing based on location (mock logic)
        if (address.country !== 'US') {
          return options.map(option => ({
            ...option,
            price: option.price * 1.5, // International shipping surcharge
            estimatedDays: option.estimatedDays + 3
          }));
        }
        return options;
      })
    );
  }

  calculateShippingCost(address: ShippingAddress, items: any[], selectedOption: string): Observable<number> {
    return this.getShippingOptions(address).pipe(
      map(options => {
        const option = options.find(opt => opt.id === selectedOption);
        if (!option) return 0;
        
        // Calculate based on weight/quantity (mock logic)
        const basePrice = option.price;
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
        const weightSurcharge = itemCount > 5 ? 2.99 : 0;
        
        return basePrice + weightSurcharge;
      })
    );
  }

  validateAddress(address: ShippingAddress): Observable<AddressValidationResult> {
    return of(null).pipe(
      delay(1000),
      map(() => {
        const errors: string[] = [];
        
        // Basic validation
        if (!address.address || address.address.trim().length < 5) {
          errors.push('Address is too short');
        }
        
        if (!address.city || address.city.trim().length < 2) {
          errors.push('City is required');
        }
        
        if (!address.zipCode || !/^\d{5}(-\d{4})?$/.test(address.zipCode)) {
          errors.push('Invalid ZIP code format');
        }
        
        if (!address.state || address.state.length !== 2) {
          errors.push('State code must be 2 characters');
        }
        
        // Mock address suggestions for invalid addresses
        const suggestions: ShippingAddress[] = errors.length > 0 ? [
          {
            ...address,
            address: '123 Main St',
            city: 'Anytown',
            state: 'CA',
            zipCode: '90210'
          }
        ] : [];
        
        return {
          isValid: errors.length === 0,
          suggestions: suggestions.length > 0 ? suggestions : undefined,
          errors
        };
      })
    );
  }

  trackShipment(trackingNumber: string): Observable<any> {
    return of({
      trackingNumber,
      status: 'in_transit',
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      updates: [
        {
          date: new Date(Date.now() - 24 * 60 * 60 * 1000),
          status: 'shipped',
          location: 'Origin Facility',
          description: 'Package has been shipped'
        },
        {
          date: new Date(),
          status: 'in_transit',
          location: 'Distribution Center',
          description: 'Package is in transit'
        }
      ]
    }).pipe(delay(500));
  }

  getCountries(): Observable<string[]> {
    return of([
      'United States',
      'Canada',
      'United Kingdom',
      'Germany',
      'France',
      'Australia',
      'Japan'
    ]);
  }

  getStates(country: string): Observable<string[]> {
    const statesByCountry: { [key: string]: string[] } = {
      'United States': [
        'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
        'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
        'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
        'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
        'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
      ],
      'Canada': [
        'AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'
      ]
    };
    
    return of(statesByCountry[country] || []);
  }
}
