# Cabrejo Gym - Sistema de Gestión de Gimnasio

**Proyecto Universitario - Quinto Semestre**

---

## 📋 Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Autores](#autores)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Características Principales](#características-principales)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Uso de la Aplicación](#uso-de-la-aplicación)

---

## 📝 Descripción General

**Cabrejo Gym** es una plataforma integral de gestión para gimnasios, desarrollada como proyecto académico. El sistema permite la administración completa de membresías, clases, usuarios, ventas de productos y reportes operacionales. Implementa un modelo de arquitectura modular con separación clara entre frontend y backend, siguiendo principios de **REST API** y **autenticación basada en tokens**.

---

## 👥 Autores

| Nombre | Rol |
|--------|-----|
| **Jesús Hernán Barreto** | Desarrollador Full-Stack |
| **Juan Felipe Patiño** | Desarrollador Full-Stack |

---

## 🛠 Tecnologías Utilizadas

### **Backend**
- **Framework**: Laravel 12.28.1 (PHP 8.2+)
- **Autenticación**: Laravel Sanctum (Token-based)
- **Base de Datos**: SQLite / MySQL
- **ORM**: Eloquent

### **Frontend**
- **Framework**: Angular 19+
- **Lenguaje**: TypeScript
- **Estilos**: SCSS
- **Componentes**: Standalone Components

---

## ✨ Características Principales

### 1. **Autenticación y Autorización**
- Login/Registro de usuarios
- Tokens JWT con Sanctum
- Roles: Admin, Entrenador, Usuario
- Guards automáticos por rutas

### 2. **Gestión de Membresías**
- Creación y configuración de planes
- Asociación de usuarios a membresías
- Histórico de membresías activas

### 3. **Sistema de Tienda**
- Catálogo de productos (suplementos, ropa, etc.)
- Carrito de compras funcional
- Proceso de checkout automático
- Gestión de stock en tiempo real

### 4. **Gestión de Clases**
- Creación de horarios de clases
- Asignación de entrenadores
- Registro de asistencia automático
- Cupos limitados por clase

### 5. **Panel Administrativo**
- Dashboard con estadísticas (KPIs)
- Gestión de usuarios y permisos
- Reporte de ventas detallado
- Códigos de invitación para nuevos usuarios

### 6. **Reportes**
- Ventas por período
- Asistencia por usuario
- Ingresos mensuales
- Análisis de membresías activas

---

## 📋 Requisitos Previos

```bash
# Backend
- PHP >= 8.2
- Composer
- SQLite o MySQL

# Frontend
- Node.js >= 18.x
- npm >= 9.x

# General
- Git
- VS Code (recomendado)
```

---

## 🚀 Instalación y Configuración

### **1. Clonar el Repositorio**

```bash
git clone https://github.com/jhbarreto54/CabrejoGymn.git
cd CabrejoGymn
```

### **2. Configurar Backend (Laravel)**

```bash
cd cabrejo-backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

### **3. Configurar Frontend (Angular)**

```bash
cd cabrejo-frontend
npm install
ng serve -o
```

### **4. Acceder a la Aplicación**

```
Backend:  http://localhost:8000
Frontend: http://localhost:4200
API:      http://localhost:8000/api
```

---

## 📁 Estructura del Proyecto

```
CabrejoGymn/
├── cabrejo-backend/
│   ├── app/Http/Controllers/
│   ├── app/Models/
│   ├── database/migrations/
│   ├── routes/api.php
│   ├── .env
│   └── composer.json
│
├── cabrejo-frontend/
│   ├── src/app/components/
│   ├── src/app/services/
│   ├── src/assets/
│   ├── package.json
│   └── angular.json
│
└── README.md
```

---

## 🔌 API Endpoints Principales

```
POST   /api/register          - Crear nueva cuenta
POST   /api/login             - Iniciar sesión
GET    /api/productos         - Listar productos
POST   /api/ventas            - Crear venta
GET    /api/planes            - Listar planes
GET    /api/clases            - Listar clases
```

---

## 💻 Uso de la Aplicación

### **Para Usuarios**
1. Registrarse/Iniciar sesión
2. Ver planes y membresías
3. Acceder a tienda de productos
4. Realizar compras
5. Ver historial de asistencia

### **Para Administradores**
1. Acceso panel admin
2. Gestionar usuarios
3. Ver reportes de ventas
4. Generar códigos de invitación

---

## 🔒 Variables de Entorno

### **Backend (.env)**
```env
APP_NAME=CabrejoGym
DB_CONNECTION=sqlite
SANCTUM_STATEFUL_DOMAINS=localhost:4200
```

---

## 🧪 Testing

```bash
# Backend tests
cd cabrejo-backend && php artisan test

# Frontend tests
cd cabrejo-frontend && ng test

# Build producción
ng build --configuration production
```

---

## 📚 Documentación

- [Laravel Docs](https://laravel.com/docs)
- [Angular Docs](https://angular.io/docs)
- [REST API Best Practices](https://restfulapi.net/)

---

## 📝 Notas Académicas

Este proyecto demuestra competencias en:
- ✅ Desarrollo Full-Stack
- ✅ Arquitectura RESTful
- ✅ Autenticación y autorización
- ✅ Gestión de bases de datos
- ✅ Control de versiones Git
- ✅ Principios SOLID

---

## 📄 Licencia

Proyecto académico - Derechos reservados © 2025

---

**Última actualización**: 26 de Noviembre de 2025  
**Versión**: 1.0.0
