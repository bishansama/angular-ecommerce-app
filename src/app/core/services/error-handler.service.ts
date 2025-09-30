import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  constructor() { }

  handleError(error: any): void {
    let errorMessage = 'An unknown error occurred';
    
    if (error instanceof HttpErrorResponse) {
      // Server-side error
      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Client Error: ${error.error.message}`;
      } else {
        // Server-side error
        errorMessage = `Server Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    } else if (error instanceof Error) {
      // Generic error
      errorMessage = error.message;
    }

    console.error('Error occurred:', errorMessage);
    
    // Here you could integrate with a logging service
    // this.logError(errorMessage, error);
    
    // Show user-friendly message
    this.showUserMessage(this.getUserFriendlyMessage(error));
  }

  private getUserFriendlyMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 400:
          return 'Invalid request. Please check your input.';
        case 401:
          return 'You are not authorized. Please log in.';
        case 403:
          return 'Access denied.';
        case 404:
          return 'Resource not found.';
        case 500:
          return 'Server error. Please try again later.';
        default:
          return 'Something went wrong. Please try again.';
      }
    }
    return 'An unexpected error occurred.';
  }

  private showUserMessage(message: string): void {
    // In a real app, you might use a toast service or modal
    console.warn('User Message:', message);
  }

  private logError(message: string, error: any): void {
    // Implement logging to external service
    console.log('Logging error:', { message, error, timestamp: new Date() });
  }
}
