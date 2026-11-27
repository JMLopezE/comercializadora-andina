# Comercializadora Andina

Panel administrativo construido con React y Vite.

## Desarrollo local

```bash
npm install
npm run dev
```

Comandos de validación:

```bash
npm run build
npm run lint
```

## Datos de demostración

Los valores de indicadores, productos, pedidos, ventas y perfil inicial están centralizados en `src/data/mockData.js`. Las páginas consumen estos objetos y listas para presentar las tarjetas y tablas; todavía no hay conexión a una API ni a una base de datos.

Al integrar el backend, se puede sustituir esta fuente de datos por respuestas de la API conservando el formato que usan `MetricCard`, las tablas y los gráficos.

La edición del perfil solo se mantiene en memoria durante la sesión. El cambio de contraseña está deshabilitado: debe implementarse mediante un servicio de autenticación en el backend y nunca guardarse en el navegador.
