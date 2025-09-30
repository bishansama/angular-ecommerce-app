import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, map, take, combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectIsAuthenticated, selectIsAdmin } from '../../store/auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(
    private store: Store,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return combineLatest([
      this.store.select(selectIsAuthenticated),
      this.store.select(selectIsAdmin)
    ]).pipe(
      take(1),
      map(([isAuthenticated, isAdmin]) => {
        if (isAuthenticated && isAdmin) {
          return true;
        } else if (!isAuthenticated) {
          return this.router.createUrlTree(['/auth/login']);
        } else {
          return this.router.createUrlTree(['/unauthorized']);
        }
      })
    );
  }
}
