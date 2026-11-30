import { ApiError } from '../middleware/errores.js';

export function textoObligatorio(valor, campo, maximo = 120) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new ApiError(400, `El campo ${campo} es obligatorio.`);
  }
  const texto = valor.trim();
  if (texto.length > maximo) {
    throw new ApiError(400, `El campo ${campo} no puede superar ${maximo} caracteres.`);
  }
  return texto;
}

export function enteroPositivo(valor, campo, { permitirCero = false } = {}) {
  const numero = Number(valor);
  const minimo = permitirCero ? 0 : 1;
  if (!Number.isInteger(numero) || numero < minimo) {
    throw new ApiError(400, `El campo ${campo} debe ser un entero ${permitirCero ? 'mayor o igual a cero' : 'mayor que cero'}.`);
  }
  return numero;
}

export function dineroPositivo(valor, campo = 'precio') {
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) {
    throw new ApiError(400, `El campo ${campo} debe ser un número mayor que cero.`);
  }
  return Math.round(numero * 100) / 100;
}

export function idParametro(valor) {
  return enteroPositivo(valor, 'id');
}
