import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

import { AdminGuard } from './admin.guard';

describe('AdminGuard', () => {
  let guard: AdminGuard;
  let store: jasmine.SpyObj<Store>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const storeSpy = jasmine.createSpyObj('Store', ['select']);
    const routerSpy = jasmine.createSpyObj('Router', ['createUrlTree']);

    TestBed.configureTestingModule({
      providers: [
        AdminGuard,
        { provide: Store, useValue: storeSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });
    
    guard = TestBed.inject(AdminGuard);
    store = TestBed.inject(Store) as jasmine.SpyObj<Store>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow access when authenticated and admin', () => {
    store.select.and.returnValues(of(true), of(true));
    
    guard.canActivate().subscribe(result => {
      expect(result).toBe(true);
    });
  });

  it('should redirect to login when not authenticated', () => {
    const urlTree = {} as any;
    store.select.and.returnValues(of(false), of(false));
    router.createUrlTree.and.returnValue(urlTree);
    
    guard.canActivate().subscribe(result => {
      expect(result).toBe(urlTree);
      expect(router.createUrlTree).toHaveBeenCalledWith(['/auth/login']);
    });
  });

  it('should redirect to unauthorized when authenticated but not admin', () => {
    const urlTree = {} as any;
    store.select.and.returnValues(of(true), of(false));
    router.createUrlTree.and.returnValue(urlTree);
    
    guard.canActivate().subscribe(result => {
      expect(result).toBe(urlTree);
      expect(router.createUrlTree).toHaveBeenCalledWith(['/unauthorized']);
    });
  });
});
