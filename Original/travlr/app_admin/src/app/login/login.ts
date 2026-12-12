import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { AuthenticationService } from '../services/authentication';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  formError = '';
  submitting = false;
  credentials = { name: '', email: '', password: '' };

  constructor(
    private readonly router: Router,
    private readonly authenticationService: AuthenticationService,
  ) {}

  onLoginSubmit(): void {
    this.formError = '';
    const { name, email, password } = this.credentials;
    if (!name.trim() || !email.trim() || !password) {
      this.formError = 'All fields are required, please try again.';
      return;
    }

    const user = new User();
    user.name = name.trim();
    user.email = email.trim();
    this.submitting = true;

    this.authenticationService.login(user, password).subscribe({
      next: () => {
        this.submitting = false;
        void this.router.navigate(['/']);
      },
      error: error => {
        this.submitting = false;
        this.formError = error.error?.message ?? 'Login failed. Check your email and password.';
      },
    });
  }
}
