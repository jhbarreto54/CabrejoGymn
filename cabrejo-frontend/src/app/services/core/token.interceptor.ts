import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    
    if (token) {
      // ✅ Clonar la solicitud y añadir el header Authorization
      const cloned = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      
      console.log(`✅ [TokenInterceptor] Token inyectado en: ${req.method} ${req.url}`);
      console.log(`   Token (primeros 20 chars): ${token.substring(0, 20)}...`);
      
      return next.handle(cloned);
    } else {
      // ⚠️ Sin token - advertencia
      console.warn(`⚠️ [TokenInterceptor] NO HAY TOKEN en localStorage para: ${req.method} ${req.url}`);
      return next.handle(req);
    }
  }
}
