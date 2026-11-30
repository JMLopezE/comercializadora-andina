# Frontend — Comercializadora Andina

Panel administrativo desarrollado con React y Vite. La interfaz consume la API REST del backend y presenta información almacenada en MySQL; ya no depende de datos simulados para sus vistas principales.

## Tecnologías

- React y JavaScript.
- Vite.
- React Router para rutas y navegación.
- Context API y Hooks (`useState`, `useContext`, `useEffect` y `useReducer`).
- Axios para solicitudes HTTP.
- Bootstrap y CSS para la presentación.

## Requisitos previos

- Node.js 20 o superior.
- Backend configurado y ejecutándose en `http://localhost:3000`.
- Base de datos `andina_db` disponible.

La preparación de esos componentes se documenta en el README general y en el README de `backend`.

## Configuración

Desde esta carpeta:

```bash
npm install
Copy-Item .env.example .env
```

La dirección de la API se define en `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Si la variable no está definida, el cliente utiliza esa misma dirección local como valor predeterminado.

## Ejecución

```bash
npm run dev
```

La aplicación queda disponible en `http://localhost:5173/`. Las credenciales académicas incluidas son:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@andina.com` | `andina2026` |
| Vendedor | `vendedor@andina.com` | `andina2026` |

## Scripts disponibles

| Comando | Función |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo de Vite. |
| `npm run lint` | Ejecuta las comprobaciones de ESLint. |
| `npm run build` | Genera la compilación optimizada en `dist/`. |
| `npm run preview` | Permite revisar localmente la compilación de producción. |

## Estructura principal

```text
src/
├── api/          # Instancia de Axios, token y manejo de errores
├── components/   # Tablas, indicadores, formularios y elementos comunes
├── context/      # AuthProvider y contexto de sesión
├── pages/        # Login, Dashboard, Productos, Pedidos, Reportes y Perfil
├── reducers/     # Transiciones del formulario de pedidos
├── utils/        # Formatos de moneda, fechas y estados
├── App.jsx       # Navegación y rutas principales
└── main.jsx      # BrowserRouter y AuthProvider
```

## Rutas de la interfaz

| Ruta | Vista |
|---|---|
| `/` | Dashboard con indicadores y actividad reciente. |
| `/productos` | Catálogo, búsqueda y operaciones de inventario. |
| `/pedidos` | Listado, detalle, registro y seguimiento de pedidos. |
| `/reportes` | Indicadores, ventas por fechas y categorías. |
| `/perfil` | Información del usuario autenticado. |

Las vistas requieren una sesión activa. El token se almacena localmente como `andina_token` y Axios lo agrega al encabezado `Authorization`. Una respuesta 401 elimina la sesión almacenada, excepto durante el intento de inicio de sesión.

## Datos de demostración

`src/data/mockData.js` se conserva como parte de la primera versión visual del proyecto, pero **no se importa en la aplicación integrada**. Dashboard, Productos, Pedidos, Reportes y Perfil obtienen sus datos mediante la API.

## Validación y alcance de las pruebas

Se comprobaron correctamente:

- `npm run lint`.
- `npm run build`.
- Inicio de sesión.
- Dashboard con datos reales.
- Consulta y búsqueda de productos.
- Listado y detalle de pedidos.
- Reportes y perfil.

Las operaciones de escritura —crear productos o pedidos, modificar existencias, cancelar pedidos y actualizar el perfil— aún requieren una prueba controlada de extremo a extremo.

## Despliegue

En un despliegue, `VITE_API_BASE_URL` contiene la URL pública de la API. La compilación se genera con:

```bash
npm run build
```

El contenido de `dist/` corresponde a los archivos estáticos que se alojan en el servicio de publicación. El backend admite el dominio del frontend mediante `CORS_ORIGIN` y utiliza HTTPS en producción.
