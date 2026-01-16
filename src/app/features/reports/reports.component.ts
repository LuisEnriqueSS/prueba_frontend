import { Component } from '@angular/core';

@Component({
  selector: 'app-reports',
  standalone: true,
  template: `
    <div class="reports-container">
      <h2>Reportes</h2>
      <p>Vista de reportes (solo visible para admin)</p>
    </div>
  `,
  styles: [],
})
export class ReportsComponent {}
