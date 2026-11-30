import { Router } from 'express';
import { pool } from '../db.js';
import { ApiError } from '../middleware/errores.js';

const router = Router();
const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;

function rangoFechas(req) {
  const desde = req.query.desde || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const hasta = req.query.hasta || new Date().toISOString().slice(0, 10);
  if (!formatoFecha.test(desde) || !formatoFecha.test(hasta) || desde > hasta) {
    throw new ApiError(400, 'El rango de fechas es inválido. Usa AAAA-MM-DD y verifica que desde no sea posterior a hasta.');
  }
  return { desde: `${desde} 00:00:00`, hasta: `${hasta} 23:59:59` };
}

router.get('/resumen', async (req, res, next) => {
  try {
    const { desde, hasta } = rangoFechas(req);
    const [productos] = await pool.query(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN existencias > nivel_minimo THEN 1 ELSE 0 END) AS saludables,
              SUM(CASE WHEN existencias <= nivel_minimo THEN 1 ELSE 0 END) AS bajos
       FROM productos WHERE estado = 1`,
    );
    const [pedidos] = await pool.execute(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN estado IN ('recibido', 'en_preparacion') THEN 1 ELSE 0 END) AS pendientes,
              SUM(CASE WHEN estado = 'entregado' THEN 1 ELSE 0 END) AS completados,
              COALESCE(SUM(CASE WHEN estado <> 'cancelado' THEN total ELSE 0 END), 0) AS ventas,
              COALESCE(AVG(CASE WHEN estado <> 'cancelado' THEN total END), 0) AS promedio
       FROM pedidos WHERE fecha BETWEEN ? AND ?`,
      [desde, hasta],
    );
    const [ventasDia] = await pool.execute(
      `SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, SUM(total) AS total
       FROM pedidos WHERE estado <> 'cancelado' AND fecha BETWEEN ? AND ?
       GROUP BY DATE_FORMAT(fecha, '%Y-%m-%d')
       ORDER BY DATE_FORMAT(fecha, '%Y-%m-%d')`, 
      [desde, hasta],
    );
    const [ventasCategoria] = await pool.execute(
      `SELECT c.id, c.nombre, SUM(d.subtotal) AS total
       FROM detalle_pedido d
       INNER JOIN pedidos p ON p.id = d.pedido_id
       INNER JOIN productos pr ON pr.id = d.producto_id
       INNER JOIN categorias c ON c.id = pr.categoria_id
       WHERE p.estado <> 'cancelado' AND p.fecha BETWEEN ? AND ?
       GROUP BY c.id, c.nombre ORDER BY total DESC`,
      [desde, hasta],
    );

    const totalCategorias = ventasCategoria.reduce((suma, item) => suma + Number(item.total), 0);
    const categorias = ventasCategoria.map((item) => ({
      ...item,
      porcentaje: totalCategorias ? Math.round((Number(item.total) / totalCategorias) * 100) : 0,
    }));
    res.json({ productos: productos[0], pedidos: pedidos[0], ventasDia, categorias, rango: { desde: desde.slice(0, 10), hasta: hasta.slice(0, 10) } });
  } catch (error) {
    next(error);
  }
});

export default router;
