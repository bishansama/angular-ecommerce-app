import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, timeout, map, switchMap, debounceTime } from 'rxjs/operators';
import { ErrorHandlerService } from './error-handler.service';

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'https://api.ecommerce-app.com/v1';
  private readonly defaultTimeout = 10000;

  constructor(
    private http: HttpClient,
    private errorHandler: ErrorHandlerService
  ) {}

  get<T>(endpoint: string, params?: HttpParams): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, { params })
      .pipe(
        timeout(this.defaultTimeout),
        retry(2),
        map(response => response.data),
        catchError(error => this.handleError(error))
      );
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.defaultTimeout),
      map(response => response.data),
      catchError(error => this.handleError(error))
    );
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.defaultTimeout),
      map(response => response.data),
      catchError(error => this.handleError(error))
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders()
    }).pipe(
      timeout(this.defaultTimeout),
      map(response => response.data),
      catchError(error => this.handleError(error))
    );
  }

  // Debounced search with switchMap
  search<T>(searchTerm$: Observable<string>, endpoint: string): Observable<T[]> {
    return searchTerm$.pipe(
      debounceTime(300),
      switchMap(term => 
        term.length > 2 
          ? this.get<T[]>(`${endpoint}?search=${term}`)
          : []
      ),
      catchError(error => this.handleError(error))
    );
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  private handleError(error: any): Observable<never> {
    this.errorHandler.handleError(error);
    return throwError(() => error);
  }
}
