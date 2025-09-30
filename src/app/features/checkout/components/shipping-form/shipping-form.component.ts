import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ShippingAddress } from '../../../../shared/models/order.model';

@Component({
  selector: 'app-shipping-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './shipping-form.component.html',
  styleUrls: ['./shipping-form.component.scss']
})
export class ShippingFormComponent implements OnInit {
  @Input() form!: FormGroup;
  @Input() loading = false;
  @Output() formSubmit = new EventEmitter<ShippingAddress>();

  countries = [
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'AU', name: 'Australia' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'IT', name: 'Italy' },
    { code: 'ES', name: 'Spain' },
    { code: 'JP', name: 'Japan' },
    { code: 'KR', name: 'South Korea' }
  ];

  states = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
    'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
    'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
    'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
    'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  ngOnInit(): void {
    // Auto-fill with saved address if available
    this.loadSavedAddress();
  }

  onSubmit(): void {
    if (this.form.valid && !this.loading) {
      const formValue = this.form.value;
      const shippingAddress: ShippingAddress = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        phone: formValue.phone,
        address: formValue.address,
        city: formValue.city,
        state: formValue.state,
        zipCode: formValue.zipCode,
        country: formValue.country
      };
      
      this.formSubmit.emit(shippingAddress);
    }
  }

  private loadSavedAddress(): void {
    // In a real app, this would load from user profile or local storage
    const savedAddress = localStorage.getItem('shippingAddress');
    if (savedAddress) {
      try {
        const address = JSON.parse(savedAddress);
        this.form.patchValue(address);
      } catch (error) {
        console.error('Error loading saved address:', error);
      }
    }
  }

  saveAddress(): void {
    if (this.form.valid) {
      localStorage.setItem('shippingAddress', JSON.stringify(this.form.value));
    }
  }

  getFieldError(fieldName: string): string | null {
    const field = this.form.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      const errors = field.errors;
      if (errors) {
        if (errors['required']) return `${this.getFieldLabel(fieldName)} is required`;
        if (errors['email']) return 'Please enter a valid email address';
        if (errors['minlength']) return `${this.getFieldLabel(fieldName)} is too short`;
        if (errors['pattern']) {
          if (fieldName === 'phone') return 'Please enter a valid phone number';
          if (fieldName === 'zipCode') return 'Please enter a valid ZIP code';
        }
      }
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email',
      phone: 'Phone',
      address: 'Address',
      city: 'City',
      state: 'State',
      zipCode: 'ZIP code',
      country: 'Country'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}