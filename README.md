# Comercializadora Andina S.A.S.

Sistema web académico para la gestión de productos, inventarios, pedidos y reportes de una comercializadora de papelería y útiles escolares.

El proyecto integra un frontend desarrollado con React, una API REST construida con Node.js y Express, y una base de datos relacional MySQL. Forma parte de la asignatura **Electiva – Desarrollo de Aplicaciones Web** de la Corporación Universitaria Iberoamericana.

## Funcionalidades

- Autenticación mediante JSON Web Token y contraseñas cifradas con bcrypt.
- Roles de administrador y vendedor.
- Dashboard con indicadores obtenidos desde MySQL.
- Consulta y búsqueda de productos y categorías.
- Creación y desactivación de productos por parte del administrador.
- Registro de movimientos de inventario y alertas de existencias bajas.
- Consulta, registro y seguimiento de pedidos y sus detalles.
- Cambio de estado y cancelación de pedidos con reintegro de existencias.
- Reportes de ventas por fechas y categorías.
- Consulta y actualización del perfil autenticado.
- Documentación interactiva de la API con Swagger UI.

## Arquitectura

```text
comercializadora-andina/
├── backend/
│   ├── src/
│   │   ├── middleware/     # Autenticación y tratamiento de errores
│   │   ├── routes/         # Recursos y endpoints de la API
│   │   ├── utils/          # Validaciones
│   │   ├── db.js           # Pool de conexiones MySQL
│   │   ├── openapi.json    # Especificación OpenAPI
│   │   └── server.js       # Configuración y arranque de Express
│   ├── .env.example
│   ├── package.json
│   └── schema.sql          # Estructura y datos iniciales
└── frontend/
    ├── src/
    │   ├── api/            # Cliente Axios e interceptores
    │   ├── components/     # Componentes reutilizables
    │   ├── context/        # Sesión compartida con Context API
    │   ├── pages/          # Dashboard y vistas principales
    │   ├── reducers/       # Estado del formulario de pedidos
    │   └── utils/          # Formato y utilidades
    ├── .env.example
    └── package.json
```

La comunicación se realiza mediante solicitudes HTTP con Axios y respuestas JSON. El backend valida los datos, aplica las reglas de negocio y ejecuta consultas parametrizadas. Las operaciones de pedidos e inventario utilizan transacciones para mantener la consistencia de la información.

## Tecnologías

- **Frontend:** React, Vite, JavaScript, React Router, Context API, Hooks, Axios, Bootstrap y CSS.
- **Backend:** Node.js, Express, JWT, bcrypt y Swagger UI/OpenAPI.
- **Base de datos:** MySQL y mysql2.
- **Control de versiones:** Git y GitHub.

## Requisitos

- Node.js 20 o superior.
- npm.
- MySQL 8 o superior.
- Un cliente de MySQL para ejecutar `backend/schema.sql`.

## Instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/JMLopezE/comercializadora-andina.git
cd comercializadora-andina
```

### 2. Configurar el backend

```bash
cd backend
npm install
Copy-Item .env.example .env
```

El archivo `backend/.env` contiene la configuración local de MySQL y de JWT y permanece fuera del control de versiones.

Ejecuta `backend/schema.sql` en MySQL para crear la base `andina_db`, sus siete tablas y los datos académicos iniciales. Después inicia la API:

```bash
npm run dev
```

Para producción se utiliza `npm start`.

### 3. Configurar el frontend

En una segunda terminal:

```bash
cd comercializadora-andina/frontend
npm install
Copy-Item .env.example .env
npm run dev
```

El archivo `.env` debe contener:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 4. Abrir la aplicación

- Aplicación web: `http://localhost:5173/`
- Estado de la API: `http://localhost:3000/api/health`
- Documentación Swagger: `http://localhost:3000/api/docs`

El backend debe permanecer en ejecución mientras se utiliza el frontend.

## Usuarios académicos de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@andina.com` | `andina2026` |
| Vendedor | `vendedor@andina.com` | `andina2026` |

Estas credenciales corresponden a los datos académicos iniciales incluidos en `backend/schema.sql`.

## Comprobaciones

### Backend

```bash
cd backend
node --check src/server.js
```

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

Durante el desarrollo se verificaron el inicio de sesión, el Dashboard, la consulta y búsqueda de productos, el listado y detalle de pedidos, los reportes y el perfil con datos de MySQL. Las operaciones de escritura todavía requieren una prueba controlada de extremo a extremo.

## Estado actual

- [x] Proyecto frontend con React y Vite.
- [x] API REST con Node.js y Express.
- [x] Base de datos MySQL y relaciones entre siete tablas.
- [x] Autenticación JWT y control por roles.
- [x] Context API, Hooks y reducer para el estado de la interfaz.
- [x] Conexión del frontend con la API mediante Axios.
- [x] Dashboard, Productos, Pedidos, Reportes y Perfil conectados a datos reales.
- [x] Documentación de la API con Swagger.
- [x] Validación con ESLint y compilación de producción con Vite.
- [ ] Pruebas controladas de creación, actualización y cancelación de registros.
- [ ] Pruebas automatizadas de componentes e integración.
- [ ] Despliegue en un entorno público de producción.

## Seguridad y archivos excluidos

`node_modules`, `dist` y los archivos `.env` permanecen fuera del control de versiones. Los ejemplos `.env.example` sí se incluyen porque no contienen credenciales reales. Un despliegue en producción contempla HTTPS, gestión segura de secretos, copias de seguridad y configuración de los orígenes permitidos por CORS.

## Información académica

- **Institución:** Corporación Universitaria Iberoamericana.
- **Facultad:** Ingeniería de Software.
- **Asignatura:** Electiva – Desarrollo de Aplicaciones Web.
- **Docente:** Diana Marcela Toquica Rodríguez.
- **Integrantes:** Juan Felipe Cano Vargas, Nicolas Cueca Carpeta y Julia López.
- **Versión:** 1.1 – Integración frontend/backend.

Proyecto académico orientado al desarrollo de soluciones web para la gestión empresarial.
