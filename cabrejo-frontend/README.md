# Cabrejo Gym - Frontend

## Descripción del Proyecto

Aplicación frontend desarrollada en Angular 16+ para la gestión integral de un gimnasio. El sistema permite la administración de membresías, clases, asistencia de socios y un módulo de tienda online para la venta de productos complementarios.

## Arquitectura Técnica

### Stack Tecnológico
- **Framework:** Angular 16+
- **Lenguaje:** TypeScript
- **Estilos:** SCSS
- **Gestión de Estado:** RxJS (BehaviorSubject, Observables)
- **HTTP Client:** Angular HttpClient
- **Autenticación:** Sanctum (tokens)

### Estructura del Proyecto

```
src/
├── app/
│   ├── components/           # Componentes de la interfaz
│   │   ├── tienda/          # Módulo de tienda online
│   │   ├── sidebar/         # Menú lateral
│   │   └── navbar/          # Barra de navegación
│   ├── services/            # Servicios de negocio
│   │   ├── auth/            # Autenticación
│   │   ├── productos/       # Gestión de productos
│   │   └── tienda/          # Servicios tienda
│   ├── shared/              # Componentes y pipes compartidos
│   ├── app.config.ts        # Configuración de la app
│   └── app.routes.ts        # Rutas de la aplicación
├── index.html               # Punto de entrada HTML
├── main.ts                  # Bootstrap de la aplicación
└── styles.scss              # Estilos globales
```

## Instalación y Configuración

### Requisitos Previos
- Node.js 18+
- npm o yarn
- Angular CLI 19.2.12+

### Instalación

```bash
# Clonar el repositorio
cd cabrejo-frontend

# Instalar dependencias
npm install

# Configurar proxy (si es necesario)
# El archivo proxy.conf.json mapea /api hacia el backend en localhost:8000
```

## Desarrollo

### Servidor Local

```bash
ng serve
```

La aplicación estará disponible en `http://localhost:4200`. La app se recargará automáticamente al modificar los archivos.

### Generar Componentes

```bash
ng generate component nombre-componente
ng generate service services/nombre-servicio
```

## Módulos Principales

### 1. Autenticación
- Login con credenciales
- Gestión de tokens (Sanctum)
- Rutas protegidas
- Roles: admin, socio, entrenador

### 2. Tienda Online
- Catálogo de productos
- Carrito de compras (localStorage)
- Procesar compras (integración con backend)
- Validación de datos cliente-servidor
- Manejo diferenciado de errores

### 3. Gestión de Socios
- Listado de miembros
- Membresías y planes
- Asistencia a clases

### 4. Administración
- Dashboard
- Reporte de ventas
- Gestión de inventario

## Patrones de Desarrollo

### RxJS Observables
Utilización de Observables para manejo asincrónico:

```typescript
// En servicios
return this.http.get<Data>('/api/endpoint').pipe(
  tap(data => this.actualizarEstado(data)),
  catchError(err => this.manejarError(err))
);

// En componentes
this.servicio.datos$.subscribe(datos => this.procesar(datos));
```

### Validación Cliente
Pre-validación antes de enviar datos al servidor:

```typescript
validarDatosCompra(): { valido: boolean; mensaje: string } {
  if (!this.carritoItems?.length) {
    return { valido: false, mensaje: 'Carrito vacío' };
  }
  // más validaciones...
  return { valido: true, mensaje: '' };
}
```

### Manejo de Errores
Diferenciación de errores por status HTTP:

```typescript
error: (err) => {
  if (err.status === 422) { /* Validación */ }
  else if (err.status === 401) { /* Autenticación */ }
  else if (err.status === 500) { /* Servidor */ }
}
```

## Compilación para Producción

```bash
ng build --configuration production
```

Los artefactos se almacenarán en el directorio `dist/`.

## Testing

### Tests Unitarios

```bash
ng test
```

### Tests E2E

```bash
ng e2e
```

## Configuración

### Proxy (proxy.conf.json)
```json
{
  "/api": {
    "target": "http://localhost:8000",
    "secure": false
  }
}
```

Mapea todas las llamadas a `/api/*` hacia el backend en `localhost:8000`.

## Dependencias Principales

- **chart.js**: Gráficos de datos
- **ng2-charts**: Componentes gráficos para Angular
- **rxjs**: Programación reactiva
- **@angular/common**: Módulos comunes de Angular

## Consideraciones de Diseño

1. **Componentes Standalone:** Se utilizan componentes standalone de Angular para modularidad.

2. **Gestión de Estado:** BehaviorSubjects para estado reactivo local.

3. **Autenticación:** Tokens almacenados y validados por el backend (Sanctum).

4. **Validación:** Doble validación (cliente + servidor) para seguridad y UX.

5. **Manejo de Errores:** Mensajes específicos según tipo de error HTTP.

## Documentación Relacionada

- Backend: Ver `cabrejo-backend/README.md`
- API REST: Endpoints en `cabrejo-backend/routes/api.php`

## Autor

Proyecto de gestión de gimnasio Cabrejo Gym

## Licencia

Proyecto académico - Todos los derechos reservados

---

**Última actualización:** Noviembre 2025
