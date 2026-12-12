import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/auth-response';
import { User } from '../models/user';
import { BROWSER_STORAGE } from '../storage';
import { TripDataService } from './trip-data';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly tokenKey = 'travlr-token';

  constructor(
    @Inject(BROWSER_STORAGE) private readonly storage: Storage,
    private readonly tripDataService: TripDataService,
  ) {}

  getToken(): string {
    return this.storage.getItem(this.tokenKey) ?? '';
  }

  saveToken(token: string): void {
    this.storage.setItem(this.tokenKey, token);
  }

  logout(): void {
    this.storage.removeItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = this.readPayload(token);
      return typeof payload['exp'] === 'number' && payload['exp'] > Date.now() / 1000;
    } catch {
      return false;
    }
  }

  getCurrentUser(): User {
    if (!this.isLoggedIn()) return new User();

    try {
      const payload = this.readPayload(this.getToken());
      const user = new User();
      user.email = typeof payload['email'] === 'string' ? payload['email'] : '';
      user.name = typeof payload['name'] === 'string' ? payload['name'] : '';
      return user;
    } catch {
      return new User();
    }
  }

  login(user: User, password: string): Observable<AuthResponse> {
    return this.tripDataService.login(user, password).pipe(
      tap(response => this.saveToken(response.token)),
    );
  }

  register(user: User, password: string): Observable<AuthResponse> {
    return this.tripDataService.register(user, password).pipe(
      tap(response => this.saveToken(response.token)),
    );
  }

  private readPayload(token: string): Record<string, unknown> {
    const encoded = token.split('.')[1];
    if (!encoded) throw new Error('Invalid token');

    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const json = decodeURIComponent(
      Array.from(binary, character => `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
    );
    return JSON.parse(json) as Record<string, unknown>;
  }
}
