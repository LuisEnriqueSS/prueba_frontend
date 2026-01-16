import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type UserRole = 'admin' | 'user';

export interface User {
  username: string;
  role: UserRole;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Simulación de usuarios válidos
  private validUsers = [
    { username: 'admin', password: 'admin123', role: 'admin' as UserRole },
    { username: 'user', password: 'user123', role: 'user' as UserRole },
  ];

  login(username: string, password: string): boolean {
    const user = this.validUsers.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      const userData: User = {
        username: user.username,
        role: user.role,
      };
      this.currentUserSubject.next(userData);
      localStorage.setItem('currentUser', JSON.stringify(userData));
      return true;
    }

    return false;
  }

  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  hasRole(role: UserRole): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === role;
  }

  initializeAuth(): void {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser) as User;
        this.currentUserSubject.next(user);
      } catch {
        localStorage.removeItem('currentUser');
      }
    }
  }
}
