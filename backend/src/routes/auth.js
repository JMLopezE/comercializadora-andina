import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { ApiError } from '../middleware/errores.js';
import { autenticar } from '../middleware/auth.js';
import { textoObligatorio } from '../utils/validaciones.js';

const router = Router();

function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
  };
}

router.post('/login', async (req, res, next) => {
  try {
    const correo = textoObligatorio(req.body.correo, 'correo', 100).toLowerCase();
    const contrasena = textoObligatorio(req.body.contrasena, 'contraseña', 255);
    const [filas] = await pool.execute(
      'SELECT * FROM usuarios WHERE correo = ? AND estado = 1 LIMIT 1',
      [correo],
    );
    const usuario = filas[0];
    const claveValida = usuario ? await bcrypt.compare(contrasena, usuario.contrasena) : false;
    if (!claveValida) throw new ApiError(401, 'El correo o la contraseña son incorrectos.');

    const datos = usuarioPublico(usuario);
    const token = jwt.sign(datos, process.env.JWT_SECRET || 'andina_clave_secreta_2026', { expiresIn: '8h' });
    res.json({ token, usuario: datos });
  } catch (error) {
    next(error);
  }
});

router.get('/perfil', autenticar, async (req, res, next) => {
  try {
    const [filas] = await pool.execute(
      'SELECT id, nombre, correo, rol FROM usuarios WHERE id = ? AND estado = 1',
      [req.usuario.id],
    );
    if (!filas[0]) throw new ApiError(404, 'Usuario no encontrado.');
    res.json({ usuario: filas[0] });
  } catch (error) {
    next(error);
  }
});

router.put('/perfil', autenticar, async (req, res, next) => {
  try {
    const nombre = textoObligatorio(req.body.nombre, 'nombre', 100);
    const correo = textoObligatorio(req.body.correo, 'correo', 100).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      throw new ApiError(400, 'Escribe un correo electrónico válido.');
    }
    await pool.execute('UPDATE usuarios SET nombre = ?, correo = ? WHERE id = ?', [nombre, correo, req.usuario.id]);
    const datos = { id: req.usuario.id, nombre, correo, rol: req.usuario.rol };
    const token = jwt.sign(datos, process.env.JWT_SECRET || 'andina_clave_secreta_2026', { expiresIn: '8h' });
    res.json({ mensaje: 'Perfil actualizado correctamente.', token, usuario: datos });
  } catch (error) {
    next(error);
  }
});

export default router;
