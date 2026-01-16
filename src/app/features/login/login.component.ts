import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <h1>Iniciar Sesión</h1>
        <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="form-group">
            <label for="username">Usuario</label>
            <input
              type="text"
              id="username"
              name="username"
              [(ngModel)]="username"
              required
              #usernameInput="ngModel"
              [class.error]="usernameInput.invalid && usernameInput.touched"
            />
            <span class="error-message" *ngIf="usernameInput.invalid && usernameInput.touched">
              Usuario requerido
            </span>
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <input
              type="password"
              id="password"
              name="password"
              [(ngModel)]="password"
              required
              #passwordInput="ngModel"
              [class.error]="passwordInput.invalid && passwordInput.touched"
            />
            <span class="error-message" *ngIf="passwordInput.invalid && passwordInput.touched">
              Contraseña requerida
            </span>
          </div>

          <div class="error-message" *ngIf="loginError">
            Credenciales incorrectas
          </div>

          <button type="submit" [disabled]="loginForm.invalid" class="btn-primary">
            Entrar
          </button>
        </form>

        <div class="login-hint">
          <p><strong>Admin:</strong> admin / admin123</p>
          <p><strong>Usuario:</strong> user / user123</p>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  username = '';
  password = '';
  loginError = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.loginError = false;
    if (this.authService.login(this.username, this.password)) {
      this.router.navigate(['/dashboard']);
    } else {
      this.loginError = true;
    }
  }
}
