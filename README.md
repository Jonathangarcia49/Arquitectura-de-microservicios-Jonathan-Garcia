# Arquitectura de Microservicios - Proyecto Jonathan

## 📋 Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Servicios](#servicios)
- [Instalación y Configuración](#instalación-y-configuración)
- [Ejecución](#ejecución)
- [API Endpoints](#api-endpoints)
- [Variables de Entorno](#variables-de-entorno)
- [Base de Datos](#base-de-datos)

---

## 🎯 Descripción General

Este proyecto implementa una **arquitectura de microservicios** para un sistema de gestión de productos y pedidos. La solución utiliza un patrón de **API Gateway** que actúa como punto de entrada único para todas las solicitudes de clientes, orquestando la comunicación entre múltiples servicios independientes especializados.

El proyecto está completamente containerizado con **Docker** y utiliza **Docker Compose** para la orquestación de servicios.

---

## 🛠️ Stack Tecnológico

### Backend

| Componente | Tecnología | Versión |
|-----------|-----------|---------|
| **API Gateway** | Node.js + Express | 4.19.2 |
| **Auth Service** | Python + FastAPI | - |
| **Catalog Service** | Node.js + Express | 4.19.2 |
| **Orders Service** | Python + FastAPI | - |

### Bases de Datos

| Servicio | Base de Datos | Versión |
|---------|--------------|---------|
| Auth Service | MongoDB | 7 |
| Catalog Service | MongoDB | 7 |
| Orders Service | MongoDB | 7 |

### Herramientas Adicionales

- **Docker** - Containerización
- **Docker Compose** - Orquestación
- **JWT** - Autenticación y autorización
- **Morgan** - Logging de HTTP

---

## 🏗️ Arquitectura

La arquitectura sigue el patrón de **microservicios con API Gateway**:

```
┌────────────────────────────────────────┐
│           Cliente (HTTP)               │
└────────────────┬───────────────────────┘
                 │
         ┌───────▼────────┐
         │  API Gateway   │ Puerto: 8080
         │  (Express.js)  │
         └────┬──┬──┬─────┘
              │  │  │
         ┌────▼─┐│  │
         │      ││  │
    ┌────────┐  │  │  ┌──────────┐
    │ Auth   │  │  │  │ Catalog  │
    │Service │  │  │  │ Service  │
    └────────┘  │  │  └──────────┘
   (FastAPI)    │  │  (Express.js)
                │  │
        ┌───────▼──▼────┐
        │ Orders Service │
        │   (FastAPI)    │
        └────────────────┘

        ┌─────┐  ┌──────┐  ┌────────┐
        │ DB  │  │ DB   │  │ DB     │
        │Auth │  │Catalog│ │Orders  │
        └────┘   └──────┘  └────────┘
     (MongoDB) (MongoDB)  (MongoDB)
```

### Flujo de Comunicación

1. **Autenticación**: El cliente se registra o inicia sesión a través del API Gateway
2. **Obtención de Token**: El servicio de autenticación genera un JWT
3. **Acceso a Recursos**: Con el token, el cliente puede acceder a productos y crear pedidos
4. **Autorización**: El API Gateway valida el token en cada solicitud

---

## 📁 Estructura del Proyecto

```
microservicio-jonathan/
├── docker-compose.yml          # Configuración de contenedores
├── README.md                   # Este archivo
│
├── api-gateway/                # API Gateway - Punto de entrada
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
│
├── auth-service/               # Servicio de Autenticación
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── db.py
│       └── security.py
│
├── catalog-service/            # Servicio de Catálogo
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
│
└── orders-service/             # Servicio de Pedidos
    ├── Dockerfile
    ├── requirements.txt
    └── app/
        ├── main.py
        └── db.py
```

---

## 🚀 Servicios

### 1. **API Gateway** (Puerto 8080)

**Responsabilidad**: Punto de entrada único que enruta las solicitudes al servicio correspondiente.

**Funcionalidades**:
- ✅ Validación de tokens JWT
- ✅ Enrutamiento de solicitudes
- ✅ Registrar logs de HTTP
- ✅ Inyección del usuario autenticado en las solicitudes

**Stack**: Express.js + Axios + JSONWebToken + Morgan

**Variables de Entorno Requeridas**:
- `JWT_SECRET` - Clave secreta para firmar y verificar JWT
- `AUTH_URL` - URL del servicio de autenticación
- `CATALOG_URL` - URL del servicio de catálogo
- `ORDERS_URL` - URL del servicio de pedidos

---

### 2. **Auth Service** (Autenticación)

**Responsabilidad**: Gestionar usuarios, autenticación y generación de tokens JWT.

**Funcionalidades**:
- ✅ Registro de nuevos usuarios
- ✅ Login con email y contraseña
- ✅ Generación de JWT
- ✅ Encriptación de contraseñas con bcrypt

**Stack**: FastAPI + MongoDB + python-jose + passlib

**Endpoints**:
- `POST /register` - Registrar nuevo usuario
- `POST /login` - Obtener token de autenticación

**Base de Datos**: MongoDB (colección `users`)

---

### 3. **Catalog Service** (Catálogo de Productos)

**Responsabilidad**: Gestionar y servir el catálogo de productos.

**Funcionalidades**:
- ✅ Listar todos los productos
- ✅ Almacenamiento de productos en MongoDB

**Stack**: Express.js + MongoDB

**Endpoints**:
- `GET /products` - Obtener todos los productos (requiere autenticación)

**Base de Datos**: MongoDB (colección `products`)

---

### 4. **Orders Service** (Gestión de Pedidos)

**Responsabilidad**: Crear y gestionar pedidos de clientes.

**Funcionalidades**:
- ✅ Crear nuevos pedidos
- ✅ Asociar pedidos a usuarios
- ✅ Registrar fecha de creación

**Stack**: FastAPI + MongoDB

**Endpoints**:
- `POST /orders` - Crear nuevo pedido (requiere autenticación)

**Base de Datos**: MongoDB (colección `orders`)

---

## 💻 Instalación y Configuración

### Requisitos Previos

- Docker (versión 20.10 o superior)
- Docker Compose (versión 1.29 o superior)
- Git

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd microservicio-jonathan
   ```

2. **Crear archivo `.env`** en la raíz del proyecto
   ```bash
   cp .env.example .env
   ```

3. **Configurar variables de entorno** (ver sección [Variables de Entorno](#variables-de-entorno))

### Verificar Docker

```bash
docker --version
docker-compose --version
```

---

## ▶️ Ejecución

### Iniciar todos los servicios

```bash
docker-compose up
```

Para ejecutar en segundo plano:
```bash
docker-compose up -d
```

### Detener los servicios

```bash
docker-compose down
```

### Ver logs en tiempo real

```bash
docker-compose logs -f
```

### Ver logs de un servicio específico

```bash
docker-compose logs -f api-gateway
docker-compose logs -f auth-service
docker-compose logs -f catalog-service
docker-compose logs -f orders-service
```

---

## 🔌 API Endpoints

### Headers Requeridos

```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>  (no requerido para /auth/register y /auth/login)
```

### Autenticación

#### Registro
```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Respuesta**: 
```json
{
  "msg": "registered"
}
```

---

#### Login
```http
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

**Respuesta**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Catálogo de Productos

#### Obtener Productos
```http
GET http://localhost:8080/products
Authorization: Bearer <JWT_TOKEN>
```

**Respuesta**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Laptop",
    "price": 999.99,
    "stock": 10
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Mouse",
    "price": 29.99,
    "stock": 50
  }
]
```

---

### Gestión de Pedidos

#### Crear Pedido
```http
POST http://localhost:8080/orders
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "quantity": 1,
      "price": 999.99
    }
  ],
  "total": 999.99
}
```

**Respuesta**:
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "userId": "507f1f77bcf86cd799439010",
  "items": [...],
  "total": 999.99,
  "createdAt": "2026-02-10T12:00:00"
}
```

---

## 🔐 Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# API Gateway
JWT_SECRET=tu_clave_secreta_super_segura_aqui
AUTH_URL=http://auth-service:8001
CATALOG_URL=http://catalog-service:3001
ORDERS_URL=http://orders-service:8002

# Auth Service
MONGO_AUTH_URI=mongodb://mongo-auth:27017/auth_db

# Catalog Service
MONGO_CATALOG_URI=mongodb://mongo-catalog:27017/catalog_db

# Orders Service
MONGO_ORDERS_URI=mongodb://mongo-orders:27017/orders_db

# MongoDB
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password123
```

### Variables Clave

| Variable | Descripción | Ejemplo |
|----------|-----------|---------|
| `JWT_SECRET` | Clave para firmar tokens JWT | `mi_clave_secreta_123456` |
| `AUTH_URL` | URL interna del servicio de auth | `http://auth-service:8001` |
| `CATALOG_URL` | URL interna del catálogo | `http://catalog-service:3001` |
| `ORDERS_URL` | URL interna de pedidos | `http://orders-service:8002` |
| `MONGO_*_URI` | URLs de conexión MongoDB | `mongodb://host:27017/db_name` |

---

## 💾 Base de Datos

### MongoDB

Cada servicio tiene su propia instancia de MongoDB para asegurar independencia.

### Colecciones

#### Auth Service (`auth_db`)
- **Colección: `users`**
  ```javascript
  {
    "_id": ObjectId,
    "email": "string",
    "password": "string (hashed)"
  }
  ```

#### Catalog Service (`catalog_db`)
- **Colección: `products`**
  ```javascript
  {
    "_id": ObjectId,
    "name": "string",
    "price": "number",
    "stock": "number",
    "description": "string"
  }
  ```

#### Orders Service (`orders_db`)
- **Colección: `orders`**
  ```javascript
  {
    "_id": ObjectId,
    "userId": "string",
    "items": [
      {
        "productId": "string",
        "quantity": "number",
        "price": "number"
      }
    ],
    "total": "number",
    "createdAt": "ISO 8601 timestamp"
  }
  ```

### Acceso a MongoDB

Para acceder a MongoDB desde MongoDB Compass o línea de comandos:

```bash
# Acceder a mongo-auth
docker exec -it mongo-auth mongosh

# Ver bases de datos
show dbs

# Usar base de datos específica
use auth_db

# Ver colecciones
show collections

# Consultar documentos
db.users.find()
```

---

## 🔒 Seguridad

### Autenticación
- ✅ Contraseñas encriptadas con bcrypt
- ✅ Tokens JWT con expiración
- ✅ Validación de tokens en el API Gateway

### Buenas Prácticas
- ✅ Variables de entorno para credenciales
- ✅ Separación de responsabilidades por servicio
- ✅ Bases de datos independientes por servicio

### Recomendaciones de Mejora
- 🔧 Implementar rate limiting en API Gateway
- 🔧 Agregar expiración a los tokens JWT
- 🔧 Utilizar HTTPS en producción
- 🔧 Implementar autorización basada en roles (RBAC)
- 🔧 Agregar validación de entrada en todos los endpoints

---

## 📊 Monitoreo y Logs

### Logs en Tiempo Real

```bash
# Ver todos los logs
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f api-gateway

# Ver últimas N líneas
docker-compose logs --tail=100 api-gateway
```

### Morgan Middleware

El API Gateway usa Morgan para registrar todas las solicitudes HTTP en formato desarrollo:

```
GET /products 200 5.234 ms
POST /orders 201 12.450 ms
POST /auth/login 200 45.120 ms
```

---

## 🧪 Testing

### Requisitos
- Postman o cURL
- Token JWT válido (obtenido después de login)

### Ejemplo con cURL

```bash
# 1. Registrar usuario
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@ejemplo.com",
    "password": "password123"
  }'

# 2. Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@ejemplo.com",
    "password": "password123"
  }'

# 3. Usar el token para obtener productos
curl -X GET http://localhost:8080/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. Crear pedido
curl -X POST http://localhost:8080/orders \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{"productId": "123", "quantity": 1, "price": 99.99}],
    "total": 99.99
  }'
```

---

## 🔧 Troubleshooting

### Puerto ya en uso

```bash
# Windows
netstat -ano | findstr ":8080"
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :8080
kill -9 <PID>
```

### Contenedores no se inician

```bash
# Verificar logs
docker-compose logs

# Reconstruir imágenes
docker-compose build --no-cache

# Eliminar volúmenes y reinicar
docker-compose down -v
docker-compose up
```

### Error de conexión entre servicios

- Verificar que el nombre del servicio en `docker-compose.yml` coincida con URLs en `.env`
- Los servicios deben accederse entre sí usando el nombre del contenedor (no `localhost`)
- Ejemplo: `http://auth-service:8001` (no `http://localhost:8001`)

---

## 📚 Referencias

- [Express.js Documentation](https://expressjs.com/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Docker Documentation](https://docs.docker.com/)
- [JWT Introduction](https://jwt.io/)

---


## 👨‍💻 Autor

**Jonathan Garcia** - Proyecto de Microservicios
