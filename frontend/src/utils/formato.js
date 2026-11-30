export const dinero = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export function fechaLegible(valor) {
  if (!valor) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  }).format(new Date(valor));
}

export const etiquetasEstado = {
  recibido: 'Pendiente',
  en_preparacion: 'En proceso',
  despachado: 'Despachado',
  entregado: 'Completado',
  cancelado: 'Cancelado',
};

export function estadoProducto(producto) {
  if (!producto.estado) return 'Inactivo';
  return Number(producto.existencias) <= Number(producto.nivel_minimo) ? 'Stock bajo' : 'Disponible';
}

export function iniciales(nombre = '') {
  return nombre.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase();
}
