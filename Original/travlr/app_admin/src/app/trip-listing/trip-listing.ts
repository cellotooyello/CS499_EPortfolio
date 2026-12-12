import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication';
import { TripDataService } from '../services/trip-data';
import { TripCard } from '../trip-card/trip-card';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, TripCard],
  styleUrl: './trip-listing.css',
  templateUrl: './trip-listing.html',
})
export class TripListing implements OnInit {
  trips: Trip[] = [];
  loading = true;
  message = 'Loading trips…';

  constructor(
    private readonly tripDataService: TripDataService,
    private readonly authenticationService: AuthenticationService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.tripDataService.getTrips().subscribe({
      next: trips => {
        this.trips = trips;
        this.loading = false;
        this.message = trips.length ? '' : 'No trips are available yet.';
      },
      error: () => {
        this.loading = false;
        this.message = 'Trips could not be loaded. Check that the API is running.';
      },
    });
  }

  isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  addTrip(): void {
    if (this.isLoggedIn()) void this.router.navigate(['/trips/add']);
  }
}
