# 📋 ANÁLISIS COMPLETO: FUNCIONALIDAD DE COMPRA EN LA TIENDA - CABREJO GYM

**Fecha**: 26 de Noviembre de 2025  
**Proyecto**: Cabrejo Gym - Sistema de Gestión de Gimnasio  
**Responsables**: Jesús Hernán Barreto, Juan Felipe Patiño  
**Estado**: En Análisis y Debugging

---

## 1. RESUMEN EJECUTIVO

### Problema Identificado
El sistema de compra en la tienda no funciona correctamente. Los usuarios reciben error **500 (Internal Server Error)** cuando intentan completar una compra con el mensaje:
```
SQLSTATE[23000]: Integrity constraint violation: 1452 Cannot add or modify a foreign key constraint
```

### Causa Raíz (Hipótesis)
El backend no logra obtener el `socio_id` (ID del usuario autenticado) de manera correcta. Esto ocurre porque:
1. El token **no se está pasando correctamente** en los headers
2. `$request->user()` retorna **NULL** en el controlador
3. Se intenta insertar `NULL` en la columna `socio_id` que tiene foreign key constraint

---

## 2. ARQUITECTURA DEL FLUJO DE COMPRA

### 2.1 FLUJO ESPERADO (Happy Path)

```
┌─────────────────────────────────────────────────────────────────┐
│                    CLIENTE (Angular)                             │
│  tienda.component.ts                                             │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                    procederAlPago()
                           │
         ┌─────────────────┴─────────────────┐
         │                                   │
      1. validarDatosCompra()            2. TokenInterceptor
         ├─ Carrito no vacío                 ├─ Lee token de localStorage
         ├─ Total > 0                        ├─ Inyecta en header
         ├─ Usuario autenticado              │  Authorization: Bearer {token}
         └─ Productos válidos                └─ 
         │                                       │
         └───────────┬───────────────────────────┘
                     │
              POST /api/ventas
                     │
                     ▼
        ┌────────────────────────────────┐
        │  VentaController::store()      │
        │  (Backend - Laravel)           │
        └────────────────────────────────┘
                     │
         ┌───────────┴────────────┐
         │                        │
    3. $request->user()       4. Validación
       (Obtener usuario)         - Stock
       desde token               - Datos
         │                       │
         ├─ Debe tener ID    5. DB::transaction
         └─ Debe existir          - Crear venta
             en tabla             - Crear detalles
             usuarios             - Actualizar stock
                                 │
                                 ▼
                         Respuesta 201
                    Venta registrada ✅
```

### 2.2 FLUJO ACTUAL (Broken Path)

```
┌─────────────────────────────────────────┐
│  Cliente (Angular)                      │
│  procederAlPago()                       │
└──────────────┬──────────────────────────┘
               │
        POST /api/ventas
               │
        ┌──────┴──────────┐
        │                 │
   Token presente?    ✅ SÍ
        │                 │
   ❌ NO o          Interceptor
    Inválido         inyecta
        │                 │
        └────────┬────────┘
                 │
         Authorization Header enviado
                 │
                 ▼
    ┌──────────────────────────────┐
    │ VentaController::store()     │
    └──────────────┬───────────────┘
                   │
    $request->user() retorna NULL ❌
                   │
    ┌──────────────┴──────────────┐
    │                             │
Respuesta 401                  O si pasa...
"Usuario no autenticado"       │
                               ▼
                    DB INSERT con socio_id = NULL
                               │
                               ▼
                        ❌ FK Constraint Error
                        SQLSTATE[23000]
```

---

## 3. ANÁLISIS DETALLADO DE CADA COMPONENTE

### 3.1 FRONTEND - TokenInterceptor

**Archivo**: `src/app/services/core/token.interceptor.ts`

#### ✅ Lo que ESTÁ BIEN:
```typescript
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  const token = localStorage.getItem('token');
  
  if (token) {
    // ✅ Clonar solicitud y añadir header Authorization
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    console.log(`✅ Token inyectado en: ${req.method} ${req.url}`);
    return next.handle(cloned);
  }
  return next.handle(req);
}
```

**Verificación**: 
- ✅ El token se lee de `localStorage`
- ✅ Se inyecta en header `Authorization: Bearer {token}`
- ✅ Se loguea en consola para debugging

#### ⚠️ POSIBLE PROBLEMA:
El token podría **no estar guardado** en localStorage después del login. Verificar en consola del navegador:
```javascript
// En consola del navegador (F12)
localStorage.getItem('token')  // ¿Retorna null o un valor?
```

---

### 3.2 FRONTEND - LoginComponent

**Archivo**: `src/app/features/auth/login/login.component.ts`

#### ¿CÓMO SE GUARDA EL TOKEN?

Necesitamos verificar si el login guarda el token. Busquemos:

```typescript
// DEBE CONTENER ALGO COMO:
submit() {
  this.authService.login(this.form.value).subscribe({
    next: (response) => {
      localStorage.setItem('token', response.token);  // ← CRÍTICO
      this.router.navigate(['/dashboard']);
    }
  });
}
```

**Riesgos**:
- ❌ Si no guarda el token → TokenInterceptor no lo encuentra
- ❌ Si guarda con nombre diferente → El interceptor no lo encuentra
- ❌ Si el token es inválido → Backend rechaza

---

### 3.3 FRONTEND - tienda.component.ts

**Archivo**: `src/app/components/tienda/tienda.component.ts`

#### ✅ Lo que ESTÁ BIEN:

1. **Validación pre-compra**:
```typescript
validarDatosCompra(): { valido: boolean; mensaje: string } {
  if (!this.carritoItems || this.carritoItems.length === 0) {
    return { valido: false, mensaje: 'El carrito está vacío' };
  }
  
  if (this.totalCarrito <= 0) {
    return { valido: false, mensaje: 'El total debe ser mayor a 0' };
  }
  
  const usuarioActual = this.authService.currentUserValue;
  if (!usuarioActual || !usuarioActual.id) {
    return { valido: false, mensaje: 'Error: No se pudo identificar el usuario' };
  }
  
  // Más validaciones...
  return { valido: true, mensaje: '' };
}
```

2. **Estructura correcta del objeto venta**:
```typescript
const ventaData = {
  total: this.totalCarrito,
  detalles: this.carritoItems.map(item => ({
    producto_id: item.id,
    cantidad: item.cantidad,
    precio_unitario: item.precio
  }))
  // ✅ NO ENVÍA socio_id - Correcto, el backend lo obtiene del token
};
```

3. **Manejo de errores detallado**:
```typescript
if (err.status === 422) {
  // Error de validación
  mensajeError = err.error?.message || 'Error de validación...';
} else if (err.status === 401) {
  // Sesión expirada
  mensajeError = 'Tu sesión ha expirado...';
} else if (err.status === 500) {
  // Error del servidor
  mensajeError = 'Error del servidor...';
}
```

#### ❌ PROBLEMA CRÍTICO:

En `procederAlPago()`, si `err.status === 500` con mensaje de FK violation, el usuario solo ve:
```
"Error del servidor. Por favor, intenta más tarde."
```

**No es suficiente información** para saber que es problema de autenticación.

---

### 3.4 BACKEND - VentaController::store()

**Archivo**: `cabrejo-backend/app/Http/Controllers/VentaController.php`

#### ✅ Lo que ESTÁ BIEN:

1. **Obtiene el usuario del token**:
```php
$user = $request->user();  // ← Laravel Sanctum obtiene del header Authorization

\Log::info('VentaController::store', [
    'user_id' => $user?->id,
    'user_email' => $user?->email,
    'user_exists' => $user !== null
]);
```

2. **Valida que exista usuario**:
```php
if (!$user) {
    return response()->json([
        'message' => 'Usuario no autenticado'
    ], 401);
}
```

3. **Valida stock antes de crear venta**:
```php
foreach ($validated['detalles'] as $detalle) {
    $producto = Producto::find($detalle['producto_id']);
    if ($producto->stock < $detalle['cantidad']) {
        return response()->json([
            'message' => 'Stock insuficiente para: ' . $producto->nombre
        ], 422);
    }
}
```

4. **Usa transacción para consistencia**:
```php
$venta = DB::transaction(function () use ($validated, $socio_id) {
    $venta = Venta::create([
        'socio_id' => $socio_id,
        'fecha' => now(),
        'total' => $validated['total']
    ]);
    // ...
});
```

5. **Loguea errores detalladamente**:
```php
catch (\Exception $e) {
    \Log::error('Error en VentaController::store', [
        'error' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}
```

#### ❌ PROBLEMAS ENCONTRADOS:

**Problema 1: Middleware de autenticación podría no estar activo**

En `routes/api.php`:
```php
Route::prefix('ventas')->middleware('auth:sanctum')->group(function () {
    Route::post('/', [VentaController::class, 'store'])->middleware('can:socio-only');
});
```

❓ **Pregunta crítica**: ¿El guard `'auth:sanctum'` está configurado correctamente en `config/auth.php`?

Verificar en `cabrejo-backend/config/auth.php`:
```php
'guards' => [
    'web' => [...],
    'sanctum' => [
        'driver' => 'sanctum',
        'provider' => 'users',  // ← DEBE SER 'users' O 'usuarios'?
    ],
],

'providers' => [
    'users' => [
        'driver' => 'eloquent',
        'model' => App\Models\User::class,  // ← AQUÍ ESTÁ EL PROBLEMA
    ],
],
```

**⚠️ PROBLEMA CRÍTICO ENCONTRADO**:
- El modelo de autenticación está usando `App\Models\User`
- Pero los usuarios en BD están en tabla `usuarios` con modelo `App\Models\Usuario`
- **MISMATCH**: Sanctum no encuentra al usuario porque busca en modelo `User`

---

### 3.5 BACKEND - Rutas API

**Archivo**: `cabrejo-backend/routes/api.php`

```php
Route::post('/login', function (Request $request) {
    $user = Usuario::where('email', $request->email)->first();  // ← Busca en Usuario
    
    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json(['message' => 'Credenciales inválidas'], 401);
    }

    return response()->json([
        'token' => $user->createToken('app-token')->plainTextToken,  // ← Token de Usuario
        'user'  => $user
    ]);
});

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();  // ← Pero aquí Sanctum busca en User (config/auth.php)
});
```

**⚠️ PROBLEMA**: Hay dos modelos de usuario conflictivos:
- `App\Models\User` (usado por Sanctum)
- `App\Models\Usuario` (usado en login)

---

## 4. DIAGNÓSTICO DE FALLOS

### Escenario 1: Token no se guarda después del login

**Síntomas**:
- TokenInterceptor loguea: `⚠️ NO HAY TOKEN en localStorage`
- Backend recibe solicitud sin header `Authorization`
- `$request->user()` retorna NULL

**Verificar**:
1. ¿Login guarda el token en localStorage?
2. Inspeccionar consola: `localStorage.getItem('token')`

---

### Escenario 2: Token existe pero es rechazado

**Síntomas**:
- TokenInterceptor loguea: `✅ Token inyectado en: POST /api/ventas`
- Backend recibe header `Authorization: Bearer {token}`
- Pero `$request->user()` retorna NULL

**Causa probable**:
- El guard Sanctum está buscando en modelo `User`
- Pero el usuario está registrado en modelo `Usuario`
- Sanctum no encuentra coincidencia

**Verificar**:
1. Revisar `config/auth.php` - ¿Qué modelo usa Sanctum?
2. Revisar tabla `personal_access_tokens` - ¿Tiene registros?

---

### Escenario 3: Token válido pero usuario_id no existe en `usuarios`

**Síntomas**:
- `$request->user()` retorna el usuario
- Pero `socio_id = NULL` en la BD
- FK constraint violation en tabla `ventas`

**Causa probable**:
- `$request->user()` retorna ID de tabla `users` (si existe)
- Pero la FK de `ventas` apunta a tabla `usuarios`
- ID no existe en `usuarios`

---

## 5. PROBLEMAS IDENTIFICADOS Y SOLUCIONES

### ⚠️ PROBLEMA #1: Conflicto de Modelos de Usuario

**Ubicación**: `cabrejo-backend/config/auth.php`

**Problema**:
```php
'providers' => [
    'users' => [
        'driver' => 'eloquent',
        'model' => App\Models\User::class,  // ← Incorrecto
    ],
],
```

**Solución**:
Cambiar a usar el modelo correcto:
```php
'providers' => [
    'users' => [
        'driver' => 'eloquent',
        'model' => App\Models\Usuario::class,  // ← Correcto
    ],
],
```

---

### ⚠️ PROBLEMA #2: Tabla de Foreign Key Mismatch

**Ubicación**: `cabrejo-backend/database/migrations/*_create_ventas_table.php`

**Problema**:
```php
$table->foreignId('socio_id')->constrained('usuarios')->onDelete('cascade');
```

La migración dice que `socio_id` debe existir en tabla `usuarios`, pero:
- Sanctum crea token para modelo `User`
- El controller intenta usar `$request->user()->id` que apunta a `users`

---

### ✅ SOLUCIÓN COMPLETA

#### Paso 1: Unificar modelo de autenticación

**Archivo**: `cabrejo-backend/config/auth.php`

```php
<?php

return [
    'defaults' => [
        'guard' => 'sanctum',
        'passwords' => 'usuarios',
    ],

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'usuarios',
        ],
        'sanctum' => [
            'driver' => 'sanctum',
            'provider' => 'usuarios',  // ← CAMBIAR A 'usuarios'
        ],
    ],

    'providers' => [
        'usuarios' => [
            'driver' => 'eloquent',
            'model' => App\Models\Usuario::class,  // ← CAMBIAR A Usuario
        ],
    ],

    'passwords' => [
        'usuarios' => [
            'provider' => 'usuarios',
            'table' => 'password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],
    ],
];
```

#### Paso 2: Verificar modelo `Usuario`

**Archivo**: `cabrejo-backend/app/Models/Usuario.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;  // ← IMPORTANTE
use Laravel\Sanctum\HasApiTokens;  // ← IMPORTANTE

class Usuario extends Authenticatable
{
    use HasApiTokens;  // ← Para soporte Sanctum
    
    protected $table = 'usuarios';
    protected $fillable = ['nombre', 'email', 'password', 'rol', ...];
    protected $hidden = ['password'];
    
    // ...
}
```

#### Paso 3: Verificar FK en migraciones

**Archivo**: `cabrejo-backend/database/migrations/*_create_ventas_table.php`

```php
Schema::create('ventas', function (Blueprint $table) {
    $table->id();
    $table->foreignId('socio_id')->constrained('usuarios')->onDelete('cascade');
    $table->decimal('total', 10, 2);
    $table->timestamps();
});
```

✅ Correcto: `constrained('usuarios')` apunta a tabla `usuarios`

#### Paso 4: Limpiar y reiniciar

```bash
cd cabrejo-backend

# Limpiar base de datos
php artisan migrate:fresh --seed

# Reiniciar servidor
php artisan serve --port=8000
```

---

## 6. CHECKLIST DE VERIFICACIÓN

### Frontend
- [ ] ¿Token se guarda después de login?
  ```javascript
  localStorage.getItem('token')  // No debe ser null
  ```
  
- [ ] ¿TokenInterceptor loguea token inyectado?
  ```
  ✅ [TokenInterceptor] Token inyectado en: POST /api/ventas
  ```
  
- [ ] ¿Usuario autenticado en currentUserValue?
  ```javascript
  authService.currentUserValue  // Debe tener id
  ```

### Backend
- [ ] ¿config/auth.php usa modelo Usuario?
  ```php
  'model' => App\Models\Usuario::class
  ```
  
- [ ] ¿Usuario model extiende Authenticatable?
  ```php
  class Usuario extends Authenticatable { use HasApiTokens; }
  ```
  
- [ ] ¿BD migrada correctamente?
  ```bash
  php artisan migrate --seed
  ```
  
- [ ] ¿Logs muestran user_id presente?
  ```
  [VentaController] user_id: 1, user_exists: true
  ```

---

## 7. TESTING MANUAL

### Test 1: Verificar Token en Storage

1. Abrir DevTools (F12)
2. Login con credenciales válidas
3. Ir a Console y ejecutar:
```javascript
console.log('Token:', localStorage.getItem('token'));
console.log('User:', localStorage.getItem('currentUser'));
```

### Test 2: Verificar Headers en Network

1. Abrir DevTools (F12) → Network
2. Hacer click en "Proceder al Pago"
3. Buscar solicitud `POST /api/ventas`
4. Revisar Request Headers:
```
Authorization: Bearer eyJhbGciOi...
```

### Test 3: Verificar Backend Logs

```bash
# En otra terminal
tail -f cabrejo-backend/storage/logs/laravel.log | grep VentaController
```

Debería mostrar:
```
[2025-11-26 20:45:10] local.INFO: VentaController::store [] {"user_id":1,"user_email":"usuario@email.com","user_exists":true}
```

---

## 8. CONCLUSIÓN

### Causa Raíz del Error 500

El error de **Integrity Constraint Violation** ocurre porque:

1. ❌ `$request->user()` retorna `NULL`
2. ❌ Se asigna `socio_id = NULL` a la venta
3. ❌ FK constraint en tabla `ventas` rechaza `NULL`
4. ❌ Base de datos lanza error SQLSTATE[23000]

### Por qué `$request->user()` es NULL

**Hipótesis 1** (Más probable): 
- Sanctum está configurado para buscar en modelo `User`
- Pero usuarios están en tabla `usuarios`
- No encuentra coincidencia

**Hipótesis 2**:
- Token no se guarda en localStorage después de login
- TokenInterceptor no lo inyecta
- Backend recibe solicitud sin autenticación

### Acción Recomendada

✅ **Ejecutar estos pasos EN ORDEN**:

1. Actualizar `config/auth.php` para usar `Usuario`
2. Verificar `Usuario` model tiene `HasApiTokens`
3. Ejecutar `php artisan migrate:fresh --seed`
4. Reiniciar backend: `php artisan serve --port=8000`
5. Probar login y compra nuevamente
6. Revisar logs para verificar `user_id` presente

---

**Documento preparado por**: GitHub Copilot  
**Última actualización**: 26 de Noviembre de 2025

