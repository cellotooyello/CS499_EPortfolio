import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Trip } from '../models/trip';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';

function normalizeTrip(trip: any): Trip {
  const amount = Number(String(trip.perPerson ?? 0).replace(/[^\d.-]/g, ''));
  return { ...trip, perPerson: Number.isFinite(amount) ? amount : 0 } as Trip;
}

@Injectable({ providedIn: 'root' })
export class TripDataService {
  private readonly baseUrl = 'http://localhost:3000/api';

  constructor(private readonly http: HttpClient) {}

  private get tripsUrl(): string {
    return `${this.baseUrl}/trips`;
  }

  getTrips(): Observable<Trip[]> {
    return this.http.get<any[]>(this.tripsUrl).pipe(map(trips => trips.map(normalizeTrip)));
  }

  getTrip(code: string): Observable<Trip> {
    return this.http.get<any[]>(`${this.tripsUrl}/${encodeURIComponent(code)}`).pipe(map(trips => normalizeTrip(trips[0])));
  }

  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<any>(this.tripsUrl, trip).pipe(map(normalizeTrip));
  }

  updateTrip(trip: Trip): Observable<Trip> {
    return this.http.put<any>(`${this.tripsUrl}/${encodeURIComponent(trip.code)}`, trip).pipe(map(normalizeTrip));
  }

  login(user: User, password: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('login', user, password);
  }

  register(user: User, password: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('register', user, password);
  }

  private handleAuthAPICall(endpoint: string, user: User, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/${endpoint}`, {
      name: user.name,
      email: user.email,
      password,
    });
  }
}
