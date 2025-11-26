import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, HTTP_INTERCEPTORS, withInterceptorsFromDi } from '@angular/common/http';
import { TokenInterceptor } from './services/core/token.interceptor';
import { NgChartsModule } from 'ng2-charts';
import { routes } from './app.routes';

// ✅ URLs relativas - el proxy en proxy.conf.json redirige /api a http://127.0.0.1:8000
export const API_URL = '/api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
    provideRouter(routes),
    importProvidersFrom(NgChartsModule)
  ]
};

