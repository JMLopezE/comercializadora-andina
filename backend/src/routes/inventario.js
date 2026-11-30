import { Router } from 'express';
import { pool } from '../db.js';
import { ApiError } from '../middleware/errores.js';
import { autenticar, autorizar } from '../middleware/auth.js';
import { enteroPositivo } from '../utils/validaciones.js';

const router = Router();

router.get('/alertas', async (req, res, next) => {
  try {
    const [productos] = await pool.query(
      `SELECT p.id, p.nombre, p.existencias, p.nivel_minimo, c.nombre AS categoria
       FROM productos p INNER JOIN categorias c ON c.id = p.categoria_id
       WHERE p.estado = 1 AND p.existencias <= p.nivel_minimo
       ORDER BY p.existencias ASC`,
    );
    res.json({ productos, total: productos.length });
  } catch (error) {
    next(error);
  }
});

router.get('/movimientos', autenticar, async (req, res, next) => {
  try {
    const [movimientos] = await pool.query(
      `SELECT m.id, m.producto_id, p.nombre AS producto, m.tipo, m.cantidad,
              m.motivo, m.fecha, u.nombre AS usuario
       FROM movimientos_inventario m
       INNER JOIN productos p ON p.id = m.producto_id
       INNER JOIN usuarios u ON u.id = m.usuario_id
       ORDER BY m.fecha DESC, m.id DESC LIMIT 100`,
    );
    res.json({ movimientos });
  } catch (error) {
    next(error);
  }
});

router.post('/movimientos', autenticar, autorizar('administrador'), async (req, res, next) => {
  let conexion;
  try {
    conexion = await pool.getConnection();
    const productoId = enteroPositivo(req.body.producto_id, 'producto');
    const cantidad = enteroPositivo(req.body.cantidad, 'cantidad');
    const tipo = req.body.tipo;
    const motivo = (req.body.motivo || '').toString().trim();
    if (!['entrada', 'salida'].includes(tipo)) throw new ApiError(400, 'El tipo debe ser entrada o salida.');

    await conexion.beginTransaction();
    const [filas] = await conexion.execute('SELECT id, nombre, existencias FROM productos WHERE id = ? AND estado = 1 FOR UPDATE', [productoId]);
    const producto = filas[0];
    if (!producto) throw new ApiError(404, 'Producto no encontrado o inactivo.');
    if (tipo === 'salida' && producto.existencias < cantidad) {
      throw new ApiError(409, `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.existencias}.`);
    }
    const nuevasExistencias = tipo === 'entrada' ? producto.existencias + cantidad : producto.existencias - cantidad;
    await conexion.execute('UPDATE productos SET existencias = ? WHERE id = ?', [nuevasExistencias, productoId]);
    const [resultado] = await conexion.execute(
      'INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id) VALUES (?, ?, ?, ?, ?)',
      [productoId, tipo, cantidad, motivo, req.usuario.id],
    );
    await conexion.commit();
    res.status(201).json({
      mensaje: 'Movimiento registrado y existencias actualizadas.',
      movimiento: { id: resultado.insertId, producto_id: productoId, tipo, cantidad, motivo },
      existencias: nuevasExistencias,
    });
  } catch (error) {
    if (conexion) await conexion.rollback();
    next(error);
  } finally {
    conexion?.release();
  }
});

export default router;
