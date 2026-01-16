import { Component } from '@angular/core';

@Component({
  selector: 'app-admin',
  standalone: true,
  template: `
    <div class="admin-container">
      <h2>Administración</h2>
      <p>Panel de administración (solo visible para admin)</p>
    </div>
  `,
  styles: [],
})
export class AdminComponent {}
