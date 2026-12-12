import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TripDataService } from '../services/trip-data';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-edit-trip', standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './edit-trip.html', styleUrl: './edit-trip.css',
})
export class EditTrip implements OnInit {
  editForm: FormGroup;
  submitted = false;
  errorMessage = '';
  loading = true;

  constructor(private readonly fb: FormBuilder, private readonly router: Router, private readonly trips: TripDataService) {
    this.editForm = this.fb.group({
      _id: [''],
      code: ['', Validators.required], name: ['', Validators.required], length: ['', Validators.required],
      start: ['', Validators.required], resort: ['', Validators.required],
      perPerson: [null, [Validators.required, Validators.min(0)]], image: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  get f() { return this.editForm.controls; }

  ngOnInit(): void {
    const code = localStorage.getItem('tripCode');
    if (!code) { this.router.navigate(['/']); return; }
    this.trips.getTrip(code).subscribe({
      next: (trip: Trip) => {
        this.editForm.patchValue({ ...trip, start: trip.start ? new Date(trip.start).toISOString().slice(0, 10) : '' });
        this.loading = false;
      },
      error: error => {
        this.loading = false;
        this.errorMessage = error.error?.message ?? 'The trip could not be loaded.';
      },
    });
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    if (this.editForm.invalid) { this.editForm.markAllAsTouched(); return; }
    this.trips.updateTrip(this.editForm.getRawValue()).subscribe({
      next: () => { localStorage.removeItem('tripCode'); this.router.navigate(['/']); },
      error: error => this.errorMessage = error.error?.message ?? 'The trip could not be updated.',
    });
  }
}
