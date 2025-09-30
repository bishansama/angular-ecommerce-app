import { Injectable, signal, computed } from '@angular/core';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError, tap, switchMap } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'customer';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user_data';

  // Using Angular 19 signals for reactive state management
  private userSignal = signal<User | null>(null);
  private isLoadingSignal = signal<boolean>(false);

  // Computed signals
  public readonly user = this.userSignal.asReadonly();
  public readonly isAuthenticated = computed(() => !!this.userSignal());
  public readonly isLoading = this.isLoadingSignal.asReadonly();
  public readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');

  // Legacy Observable for compatibility
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.getToken();
    const userData = localStorage.getItem(this.USER_KEY);
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        this.setUser(user);
      } catch (error) {
        this.logout();
      }
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    this.isLoadingSignal.set(true);
    
    return this.apiService.post<AuthResponse>('/auth/login', credentials)
      .pipe(
        tap(response => {
          this.setToken(response.token);
          this.setRefreshToken(response.refreshToken);
          this.setUser(response.user);
          localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        }),
        catchError(error => {
          this.isLoadingSignal.set(false);
          return throwError(() => error);
        }),
        tap(() => this.isLoadingSignal.set(false))
      );
  }

  register(userData: any): Observable<AuthResponse> {
    this.isLoadingSignal.set(true);
    
    return this.apiService.post<AuthResponse>('/auth/register', userData)
      .pipe(
        tap(response => {
          this.setToken(response.token);
          this.setRefreshToken(response.refreshToken);
          this.setUser(response.user);
          localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
        }),
        catchError(error => {
          this.isLoadingSignal.set(false);
          return throwError(() => error);
        }),
        tap(() => this.isLoadingSignal.set(false))
      );
  }

  logout(): void {
    this.clearTokens();
    this.setUser(null);
    localStorage.removeItem(this.USER_KEY);
    
    // Optional: Call logout endpoint
    this.apiService.post('/auth/logout', {}).subscribe({
      error: (error) => console.warn('Logout API call failed:', error)
    });
  }

  refreshToken(): Observable<string> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    return this.apiService.post<{ token: string }>('/auth/refresh', { refreshToken })
      .pipe(
        map(response => response.token),
        tap(newToken => this.setToken(newToken)),
        catchError(error => {
          this.logout();
          return throwError(() => error);
        })
      );
  }

  // Token management
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  private setRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  private clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }

  private setUser(user: User | null): void {
    this.userSignal.set(user);
    this.currentUserSubject.next(user);
  }

  // Utility methods
  hasRole(role: string): boolean {
    return this.userSignal()?.role === role;
  }

  hasPermission(permission: string): boolean {
    // Implement permission logic based on user role
    const user = this.userSignal();
    if (!user) return false;
    
    // Simple role-based permissions
    if (user.role === 'admin') return true;
    
    // Add more granular permission logic here
    return false;
  }
}
