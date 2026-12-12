import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { TripDataService } from '../services/trip-data';

@Component({
  selector: 'app-add-trip', standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './add-trip.html', styleUrl: './add-trip.css',
})
export class AddTrip {
  addForm: FormGroup;
  submitted = false;
  errorMessage = '';

  constructor(private readonly fb: FormBuilder, private readonly router: Router, private readonly trips: TripDataService) {
    this.addForm = this.fb.group({
      _id: [''],
      code: ['', Validators.required], name: ['', Validators.required], length: ['', Validators.required],
      start: ['', Validators.required], resort: ['', Validators.required],
      perPerson: [null, [Validators.required, Validators.min(0)]], image: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  get f() { return this.addForm.controls; }
  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    if (this.addForm.invalid) { this.addForm.markAllAsTouched(); return; }
    this.trips.addTrip(this.addForm.getRawValue()).subscribe({
      next: () => this.router.navigate(['/']),
      error: error => this.errorMessage = error.error?.message ?? 'The trip could not be saved.',
    });
  }
}
