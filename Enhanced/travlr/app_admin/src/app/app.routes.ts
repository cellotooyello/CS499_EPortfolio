import { Routes } from '@angular/router';
import { TripListing } from './trip-listing/trip-listing';
import { AddTrip } from './add-trip/add-trip';
import { EditTrip } from './edit-trip/edit-trip';
import { Login } from './login/login';

export const routes: Routes = [
  { path: '', component: TripListing, title: 'Travlr Getaways | Trips' },
  { path: 'trips/add', component: AddTrip, title: 'Travlr Getaways | Add Trip' },
  { path: 'trips/edit', component: EditTrip, title: 'Travlr Getaways | Edit Trip' },
  { path: 'login', component: Login, title: 'Travlr Getaways | Log In' },
  { path: '**', redirectTo: '' },
];
