import { Router } from 'express';
import { pool } from '../db.js';
import { ApiError } from '../middleware/errores.js';
import { autenticar } from '../middleware/auth.js';
import { enteroPositivo, idParametro } from '../utils/validaciones.js';

const router = Router();
const estados = ['recibido', 'en_preparacion', 'despachado', 'entregado', 'cancelado'];

async function obtenerPedido(id, conexion = pool) {
  const [pedidos] = await conexion.execute(
    `SELECT p.id, p.cliente_id, c.nombre AS cliente, p.fecha, p.estado, p.total
     FROM pedidos p INNER JOIN clientes c ON c.id = p.cliente_id WHERE p.id = ?`,
    [id],
  );
  if (!pedidos[0]) return null;
  const [detalles] = await conexion.execute(
    `SELECT d.id, d.producto_id, pr.nombre AS producto, d.cantidad,
            d.precio_unitario, d.subtotal
     FROM detalle_pedido d INNER JOIN productos pr ON pr.id = d.producto_id
     WHERE d.pedido_id = ? ORDER BY d.id`,
    [id],
  );
  return { ...pedidos[0], detalles };
}

router.get('/', async (req, res, next) => {
  try {
    const [pedidos] = await pool.query(
      `SELECT p.id, p.cliente_id, c.nombre AS cliente, p.fecha, p.estado, p.total
       FROM pedidos p INNER JOIN clientes c ON c.id = p.cliente_id
       ORDER BY p.fecha DESC, p.id DESC`,
    );
    res.json({ pedidos, total: pedidos.length });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const pedido = await obtenerPedido(idParametro(req.params.id));
    if (!pedido) throw new ApiError(404, 'Pedido no encontrado.');
    res.json({ pedido });
  } catch (error) {
    next(error);
  }
});

router.post('/', autenticar, async (req, res, next) => {
  let conexion;
  try {
    conexion = await pool.getConnection();
    const clienteId = enteroPositivo(req.body.cliente_id, 'cliente');
    if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
      throw new ApiError(400, 'El pedido debe incluir al menos un producto.');
    }

    // Se consolidan cantidades para impedir líneas duplicadas del mismo producto.
    const cantidades = new Map();
    for (const item of req.body.items) {
      const productoId = enteroPositivo(item.producto_id, 'producto');
      const cantidad = enteroPositivo(item.cantidad, 'cantidad');
      if (cantidades.has(productoId)) throw new ApiError(400, `El producto ${productoId} aparece más de una vez.`);
      cantidades.set(productoId, cantidad);
    }

    await conexion.beginTransaction();
    const [clientes] = await conexion.execute('SELECT id FROM clientes WHERE id = ?', [clienteId]);
    if (!clientes[0]) throw new ApiError(400, 'El cliente seleccionado no existe.');

    const ids = [...cantidades.keys()];
    const marcadores = ids.map(() => '?').join(',');
    const [productos] = await conexion.query(
      `SELECT id, nombre, precio, existencias FROM productos
       WHERE id IN (${marcadores}) AND estado = 1 FOR UPDATE`,
      ids,
    );
    if (productos.length !== ids.length) throw new ApiError(400, 'Uno o más productos no existen o están inactivos.');

    let total = 0;
    for (const producto of productos) {
      const cantidad = cantidades.get(producto.id);
      if (producto.existencias < cantidad) {
        throw new ApiError(409, `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.existencias}, solicitado: ${cantidad}.`);
      }
      total += Number(producto.precio) * cantidad;
    }

    const [resultado] = await conexion.execute(
      'INSERT INTO pedidos (cliente_id, estado, total) VALUES (?, ?, ?)',
      [clienteId, 'recibido', total],
    );
    const pedidoId = resultado.insertId;

    for (const producto of productos) {
      const cantidad = cantidades.get(producto.id);
      const subtotal = Number(producto.precio) * cantidad;
      await conexion.execute(
        `INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [pedidoId, producto.id, cantidad, producto.precio, subtotal],
      );
      await conexion.execute('UPDATE productos SET existencias = existencias - ? WHERE id = ?', [cantidad, producto.id]);
      await conexion.execute(
        `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id)
         VALUES (?, 'salida', ?, ?, ?)`,
        [producto.id, cantidad, `Salida por pedido #${pedidoId}`, req.usuario.id],
      );
    }

    await conexion.commit();
    const pedido = await obtenerPedido(pedidoId);
    res.status(201).json({ mensaje: 'Pedido registrado y existencias actualizadas.', pedido });
  } catch (error) {
    if (conexion) await conexion.rollback();
    next(error);
  } finally {
    conexion?.release();
  }
});

router.put('/:id/estado', autenticar, async (req, res, next) => {
  let conexion;
  try {
    conexion = await pool.getConnection();
    const id = idParametro(req.params.id);
    const nuevoEstado = req.body.estado;
    if (!estados.includes(nuevoEstado)) throw new ApiError(400, `Estado inválido. Usa: ${estados.join(', ')}.`);

    await conexion.beginTransaction();
    const [filas] = await conexion.execute('SELECT id, estado FROM pedidos WHERE id = ? FOR UPDATE', [id]);
    const pedido = filas[0];
    if (!pedido) throw new ApiError(404, 'Pedido no encontrado.');
    if (pedido.estado === 'cancelado') throw new ApiError(409, 'Un pedido cancelado no se puede reactivar.');

    if (nuevoEstado === 'cancelado' && pedido.estado !== 'cancelado') {
      const [detalles] = await conexion.execute('SELECT producto_id, cantidad FROM detalle_pedido WHERE pedido_id = ?', [id]);
      for (const detalle of detalles) {
        await conexion.execute('UPDATE productos SET existencias = existencias + ? WHERE id = ?', [detalle.cantidad, detalle.producto_id]);
        await conexion.execute(
          `INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id)
           VALUES (?, 'entrada', ?, ?, ?)`,
          [detalle.producto_id, detalle.cantidad, `Reintegro por cancelación del pedido #${id}`, req.usuario.id],
        );
      }
    }

    await conexion.execute('UPDATE pedidos SET estado = ? WHERE id = ?', [nuevoEstado, id]);
    await conexion.commit();
    res.json({ mensaje: 'Estado del pedido actualizado.', pedido: await obtenerPedido(id) });
  } catch (error) {
    if (conexion) await conexion.rollback();
    next(error);
  } finally {
    conexion?.release();
  }
});

export default router;
