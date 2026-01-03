import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StorageService } from './storage.service';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
  TokenPair,
  ApiResponse,
  ChangePasswordRequest,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private storage = inject(StorageService);

  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // Signals for reactive state
  private currentUserSignal = signal<User | null>(null);
  private isAuthenticatedSignal = signal<boolean>(false);
  private isLoadingSignal = signal<boolean>(false);

  // Public readonly signals
  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();
  readonly isLoading = this.isLoadingSignal.asReadonly();

  // Computed signals
  readonly userFullName = computed(() => {
    const user = this.currentUserSignal();
    if (!user) return '';
    return user.displayName || `${user.firstName} ${user.lastName || ''}`.trim();
  });

  readonly userRole = computed(() => {
    const user = this.currentUserSignal();
    return user?.role?.code || '';
  });

  // Observable for components that need it
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = this.storage.getAccessToken();
    const user = this.storage.getUser<User>();

    if (token && user) {
      this.currentUserSignal.set(user);
      this.currentUserSubject.next(user);
      this.isAuthenticatedSignal.set(true);
    }
  }

  login(credentials: LoginRequest): Observable<ApiResponse<{ user: User; tokens: TokenPair }>> {
    this.isLoadingSignal.set(true);

    return this.http.post<ApiResponse<{ user: User; tokens: TokenPair }>>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.handleAuthSuccess(response.data.user, response.data.tokens);
        }
      }),
      catchError((error) => {
        this.isLoadingSignal.set(false);
        return throwError(() => error);
      }),
      tap(() => this.isLoadingSignal.set(false))
    );
  }

  register(data: RegisterRequest): Observable<ApiResponse<{ user: User }>> {
    this.isLoadingSignal.set(true);

    return this.http.post<ApiResponse<{ user: User }>>(
      `${this.apiUrl}/register`,
      data
    ).pipe(
      catchError((error) => {
        this.isLoadingSignal.set(false);
        return throwError(() => error);
      }),
      tap(() => this.isLoadingSignal.set(false))
    );
  }

  refreshToken(): Observable<ApiResponse<TokenPair>> {
    const refreshToken = this.storage.getRefreshToken();

    return this.http.post<ApiResponse<TokenPair>>(
      `${this.apiUrl}/refresh-token`,
      { refreshToken }
    ).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.storage.setAccessToken(response.data.accessToken);
          this.storage.setRefreshToken(response.data.refreshToken);
        }
      }),
      catchError((error) => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    const refreshToken = this.storage.getRefreshToken();

    // Call logout API (fire and forget)
    if (this.storage.getAccessToken()) {
      this.http.post(`${this.apiUrl}/logout`, { refreshToken }).subscribe({
        error: () => {} // Ignore errors on logout
      });
    }

    // Clear local state
    this.storage.clearAll();
    this.currentUserSignal.set(null);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSignal.set(false);

    // Navigate to login
    this.router.navigate(['/auth/login']);
  }

  getProfile(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/profile`).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.currentUserSignal.set(response.data);
          this.currentUserSubject.next(response.data);
          this.storage.setUser(response.data);
        }
      })
    );
  }

  changePassword(data: ChangePasswordRequest): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(
      `${this.apiUrl}/change-password`,
      data
    );
  }

  private handleAuthSuccess(user: User, tokens: TokenPair): void {
    this.storage.setAccessToken(tokens.accessToken);
    this.storage.setRefreshToken(tokens.refreshToken);
    this.storage.setUser(user);

    this.currentUserSignal.set(user);
    this.currentUserSubject.next(user);
    this.isAuthenticatedSignal.set(true);
  }

  // Permission checks
  hasRole(role: string): boolean {
    return this.userRole() === role;
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.includes(this.userRole());
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUserSignal();
    if (!user?.role?.permissions) return false;

    return user.role.permissions.some(
      (p) => p.permission.code === permission && p.canRead
    );
  }

  canCreate(module: string): boolean {
    return this.checkPermission(module, 'canCreate');
  }

  canUpdate(module: string): boolean {
    return this.checkPermission(module, 'canUpdate');
  }

  canDelete(module: string): boolean {
    return this.checkPermission(module, 'canDelete');
  }

  canExport(module: string): boolean {
    return this.checkPermission(module, 'canExport');
  }

  canApprove(module: string): boolean {
    return this.checkPermission(module, 'canApprove');
  }

  private checkPermission(module: string, action: 'canCreate' | 'canRead' | 'canUpdate' | 'canDelete' | 'canExport' | 'canApprove'): boolean {
    const user = this.currentUserSignal();
    if (!user?.role?.permissions) return false;

    const permission = user.role.permissions.find(
      (p) => p.permission.module === module
    );

    return permission ? permission[action] === true : false;
  }
}
