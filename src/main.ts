import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AuthService } from './app/core/services/auth.service';

import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(appRoutes),
    provideHttpClient(),
    provideAnimations(),
  ],
}).then((appRef) => {
  // Inicializar autenticación al arrancar la app
  const authService = appRef.injector.get(AuthService);
  authService.initializeAuth();
}).catch((err) => console.error(err));
