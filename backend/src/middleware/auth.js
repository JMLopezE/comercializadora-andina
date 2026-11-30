import jwt from 'jsonwebtoken';
import { ApiError } from './errores.js';

// Verifica el token Bearer y deja los datos del usuario en req.usuario.
export function autenticar(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Debes iniciar sesión para realizar esta acción.'));
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET || 'andina_clave_secreta_2026');
    return next();
  } catch {
    return next(new ApiError(401, 'La sesión venció o el token no es válido.'));
  }
}

// Restringe una ruta a los roles indicados.
export function autorizar(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return next(new ApiError(403, 'No tienes permisos para realizar esta acción.'));
    }
    return next();
  };
}
