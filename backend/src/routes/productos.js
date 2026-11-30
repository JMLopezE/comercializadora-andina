import { Router } from 'express';
import { pool } from '../db.js';
import { ApiError } from '../middleware/errores.js';
import { autenticar, autorizar } from '../middleware/auth.js';
import { dineroPositivo, enteroPositivo, idParametro, textoObligatorio } from '../utils/validaciones.js';

const router = Router();
const consultaBase = `
  SELECT p.id, p.nombre, p.descripcion, p.categoria_id, c.nombre AS categoria,
         p.precio, p.existencias, p.nivel_minimo, p.estado,
         CONCAT('AND-', LPAD(p.id, 3, '0')) AS sku
  FROM productos p
  INNER JOIN categorias c ON c.id = p.categoria_id
`;

router.get('/', async (req, res, next) => {
  try {
    const busqueda = (req.query.q || '').toString().trim();
    const parametros = [];
    let where = '';
    if (busqueda) {
      where = 'WHERE (p.nombre LIKE ? OR c.nombre LIKE ?)';
      parametros.push(`%${busqueda}%`, `%${busqueda}%`);
    }
    const [productos] = await pool.query(`${consultaBase} ${where} ORDER BY p.id DESC`, parametros);
    res.json({ productos, total: productos.length });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = idParametro(req.params.id);
    const [filas] = await pool.execute(`${consultaBase} WHERE p.id = ?`, [id]);
    if (!filas[0]) throw new ApiError(404, 'Producto no encontrado.');
    res.json({ producto: filas[0] });
  } catch (error) {
    next(error);
  }
});

router.post('/', autenticar, autorizar('administrador'), async (req, res, next) => {
  try {
    const nombre = textoObligatorio(req.body.nombre, 'nombre');
    const descripcion = (req.body.descripcion || '').toString().trim();
    const categoriaId = enteroPositivo(req.body.categoria_id, 'categoría');
    const precio = dineroPositivo(req.body.precio);
    const existencias = enteroPositivo(req.body.existencias ?? 0, 'existencias', { permitirCero: true });
    const nivelMinimo = enteroPositivo(req.body.nivel_minimo ?? 10, 'nivel mínimo', { permitirCero: true });
    const [resultado] = await pool.execute(
      `INSERT INTO productos (nombre, descripcion, categoria_id, precio, existencias, nivel_minimo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, descripcion, categoriaId, precio, existencias, nivelMinimo],
    );
    const [filas] = await pool.execute(`${consultaBase} WHERE p.id = ?`, [resultado.insertId]);
    res.status(201).json({ mensaje: 'Producto creado correctamente.', producto: filas[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', autenticar, autorizar('administrador'), async (req, res, next) => {
  try {
    const id = idParametro(req.params.id);
    const nombre = textoObligatorio(req.body.nombre, 'nombre');
    const descripcion = (req.body.descripcion || '').toString().trim();
    const categoriaId = enteroPositivo(req.body.categoria_id, 'categoría');
    const precio = dineroPositivo(req.body.precio);
    const nivelMinimo = enteroPositivo(req.body.nivel_minimo ?? 10, 'nivel mínimo', { permitirCero: true });
    const estado = req.body.estado === undefined ? 1 : (req.body.estado ? 1 : 0);
    const [resultado] = await pool.execute(
      `UPDATE productos
       SET nombre = ?, descripcion = ?, categoria_id = ?, precio = ?, nivel_minimo = ?, estado = ?
       WHERE id = ?`,
      [nombre, descripcion, categoriaId, precio, nivelMinimo, estado, id],
    );
    if (!resultado.affectedRows) throw new ApiError(404, 'Producto no encontrado.');
    const [filas] = await pool.execute(`${consultaBase} WHERE p.id = ?`, [id]);
    res.json({ mensaje: 'Producto actualizado correctamente.', producto: filas[0] });
  } catch (error) {
    next(error);
  }
});

// Eliminación lógica: conserva la trazabilidad de pedidos y movimientos.
router.delete('/:id', autenticar, autorizar('administrador'), async (req, res, next) => {
  try {
    const id = idParametro(req.params.id);
    const [resultado] = await pool.execute('UPDATE productos SET estado = 0 WHERE id = ?', [id]);
    if (!resultado.affectedRows) throw new ApiError(404, 'Producto no encontrado.');
    res.json({ mensaje: 'Producto desactivado correctamente; su historial se conservó.' });
  } catch (error) {
    next(error);
  }
});

export default router;
