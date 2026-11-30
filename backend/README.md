# Backend — Comercializadora Andina

API REST desarrollada con Node.js, Express y MySQL para gestionar autenticación, productos, clientes, pedidos, inventario y reportes de Comercializadora Andina S.A.S.

## Tecnologías

- Node.js y Express.
- MySQL y mysql2/promise.
- JSON Web Token para autenticación.
- bcrypt para contraseñas cifradas.
- Swagger UI y OpenAPI 3 para documentación.
- CORS y dotenv para configuración y seguridad básica.

## Requisitos

- Node.js 20 o superior.
- MySQL 8 o superior.
- Un cliente de MySQL para ejecutar `schema.sql`.

## Instalación

Desde esta carpeta:

```bash
npm install
Copy-Item .env.example .env
```

La configuración local se define en `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=andina_db
JWT_SECRET=
CORS_ORIGIN=http://localhost:5173,http://localhost:7100
```

`CORS_ORIGIN` es opcional; si no se define, se permiten los dos orígenes locales indicados. Los dominios adicionales se separan con comas.

El archivo `.env` permanece fuera del control de versiones y las credenciales se gestionan como configuración privada del entorno.

## Base de datos

Ejecuta `schema.sql` en MySQL. El archivo:

1. Crea la base `andina_db` con codificación `utf8mb4`.
2. Crea siete tablas: `usuarios`, `categorias`, `productos`, `clientes`, `pedidos`, `detalle_pedido` y `movimientos_inventario`.
3. Define llaves primarias, foráneas y relaciones entre las entidades.
4. Inserta datos académicos iniciales.

La conexión se comprueba iniciando el servidor y consultando `/api/health`.

## Ejecución

### Desarrollo con recarga automática

```bash
npm run dev
```

### Ejecución normal

```bash
npm start
```

Direcciones locales:

- API: `http://localhost:3000/api`
- Estado y conexión MySQL: `http://localhost:3000/api/health`
- Swagger UI: `http://localhost:3000/api/docs`

## Autenticación académica

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@andina.com` | `andina2026` |
| Vendedor | `vendedor@andina.com` | `andina2026` |

El inicio de sesión se realiza con `POST /api/auth/login`. La respuesta incluye un JWT que el frontend envía como:

```text
Authorization: Bearer TOKEN
```

Estas credenciales corresponden a los datos académicos iniciales incluidos en `schema.sql`.

## Recursos principales

| Recurso | Funciones |
|---|---|
| `/api/auth` | Inicio de sesión, validación y perfil del usuario. |
| `/api/productos` | Consulta, búsqueda, creación y desactivación lógica. |
| `/api/categorias` | Consulta de categorías del catálogo. |
| `/api/clientes` | Consulta de clientes registrados. |
| `/api/pedidos` | Listado, detalle, creación, cambio de estado y cancelación. |
| `/api/inventario` | Movimientos de entrada o salida y alertas de existencias. |
| `/api/reportes` | Indicadores y ventas agrupadas por fechas y categorías. |

La especificación completa de parámetros, cuerpos y respuestas está disponible en Swagger UI.

## Reglas de negocio y consistencia

La creación de pedidos utiliza transacciones y bloqueo de filas con `FOR UPDATE`. El proceso valida cliente, productos y existencias; calcula los totales con los precios almacenados; registra cabecera y detalle; descuenta inventario; y crea los movimientos correspondientes.

Si alguna operación falla, se ejecuta `rollback`. La cancelación de un pedido reintegra las cantidades y deja movimientos de entrada para conservar la trazabilidad.

La API utiliza consultas parametrizadas y respuestas JSON uniformes. Los errores se clasifican con códigos como 400, 401, 403, 404, 409, 500 y 503 según el tipo de validación o fallo.

## Comprobaciones

Valida la sintaxis del servidor:

```bash
node --check src/server.js
```

Con MySQL configurado, la comprobación se realiza mediante:

```text
GET http://localhost:3000/api/health
```

La integración de consulta fue comprobada con el frontend para autenticación, productos, pedidos, reportes y perfil. Las operaciones de escritura todavía requieren pruebas controladas de extremo a extremo, incluyendo creación y cancelación de pedidos, control de stock y reintegro de existencias.

## Despliegue

Para producción:

- Servicio ejecutado con `npm start` y un administrador de procesos persistente.
- Gestión segura de credenciales MySQL y de `JWT_SECRET`.
- Configuración de `CORS_ORIGIN` con el dominio público del frontend.
- Uso de HTTPS, copias de seguridad y registros de ejecución.
- Exclusión de archivos `.env` y credenciales del repositorio.
