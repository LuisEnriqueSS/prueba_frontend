import { Component } from '@angular/core';

@Component({
  selector: 'app-users',
  standalone: true,
  template: `
    <div class="users-container">
      <h2>Usuarios</h2>
      <p>Gestión de usuarios (solo visible para admin)</p>
    </div>
  `,
  styles: [],
})
export class UsersComponent {}
