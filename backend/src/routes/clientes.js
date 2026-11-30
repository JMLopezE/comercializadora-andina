import { Router } from 'express';
import { pool } from '../db.js';
import { autenticar } from '../middleware/auth.js';
import { textoObligatorio } from '../utils/validaciones.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const [clientes] = await pool.query('SELECT id, nombre, telefono, correo, direccion FROM clientes ORDER BY nombre');
    res.json({ clientes });
  } catch (error) {
    next(error);
  }
});

router.post('/', autenticar, async (req, res, next) => {
  try {
    const nombre = textoObligatorio(req.body.nombre, 'nombre');
    const telefono = (req.body.telefono || '').toString().trim();
    const correo = (req.body.correo || '').toString().trim().toLowerCase();
    const direccion = (req.body.direccion || '').toString().trim();
    const [resultado] = await pool.execute(
      'INSERT INTO clientes (nombre, telefono, correo, direccion) VALUES (?, ?, ?, ?)',
      [nombre, telefono, correo, direccion],
    );
    res.status(201).json({ mensaje: 'Cliente creado correctamente.', cliente: { id: resultado.insertId, nombre, telefono, correo, direccion } });
  } catch (error) {
    next(error);
  }
});

export default router;
