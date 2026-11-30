import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import { pool, probarConexion } from './db.js';
import { errorHandler, notFound } from './middleware/errores.js';
import authRoutes from './routes/auth.js';
import productosRoutes from './routes/productos.js';
import categoriasRoutes from './routes/categorias.js';
import clientesRoutes from './routes/clientes.js';
import pedidosRoutes from './routes/pedidos.js';
import inventarioRoutes from './routes/inventario.js';
import reportesRoutes from './routes/reportes.js';

dotenv.config();
const app = express();
const puerto = Number(process.env.PORT || 3000);
const openapi = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'));
const origenes = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:7100').split(',');

app.disable('x-powered-by');
app.use(cors({ origin: origenes, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ estado: 'ok', baseDatos: 'conectada', servicio: 'API Comercializadora Andina' });
  } catch (error) {
    next(error);
  }
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Andina | Swagger' }));
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/reportes', reportesRoutes);
app.get('/', (req, res) => res.redirect('/api/docs'));
app.use(notFound);
app.use(errorHandler);

async function iniciar() {
  try {
    await probarConexion();
    app.listen(puerto, () => {
      console.log(`API Andina disponible en http://localhost:${puerto}`);
      console.log(`Documentación Swagger: http://localhost:${puerto}/api/docs`);
    });
  } catch (error) {
    console.error('No fue posible iniciar la API. Revisa MySQL y backend/.env:', error.message);
    process.exit(1);
  }
}

iniciar();
