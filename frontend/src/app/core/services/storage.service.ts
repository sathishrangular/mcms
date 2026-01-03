import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  // Token methods
  getAccessToken(): string | null {
    return localStorage.getItem(environment.tokenKey);
  }

  setAccessToken(token: string): void {
    localStorage.setItem(environment.tokenKey, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(environment.refreshTokenKey);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem(environment.refreshTokenKey, token);
  }

  clearTokens(): void {
    localStorage.removeItem(environment.tokenKey);
    localStorage.removeItem(environment.refreshTokenKey);
  }

  // User methods
  getUser<T>(): T | null {
    const userStr = localStorage.getItem(environment.userKey);
    if (userStr) {
      try {
        return JSON.parse(userStr) as T;
      } catch {
        return null;
      }
    }
    return null;
  }

  setUser<T>(user: T): void {
    localStorage.setItem(environment.userKey, JSON.stringify(user));
  }

  clearUser(): void {
    localStorage.removeItem(environment.userKey);
  }

  // Clear all auth data
  clearAll(): void {
    this.clearTokens();
    this.clearUser();
  }

  // Generic storage methods
  get<T>(key: string): T | null {
    const value = localStorage.getItem(key);
    if (value) {
      try {
        return JSON.parse(value) as T;
      } catch {
        return value as unknown as T;
      }
    }
    return null;
  }

  set<T>(key: string, value: T): void {
    if (typeof value === 'string') {
      localStorage.setItem(key, value);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    localStorage.clear();
  }
}
