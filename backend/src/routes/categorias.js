import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const [categorias] = await pool.query('SELECT id, nombre, descripcion FROM categorias ORDER BY nombre');
    res.json({ categorias });
  } catch (error) {
    next(error);
  }
});

export default router;
