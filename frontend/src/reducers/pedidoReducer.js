export const pedidoInicial = {
  visible: false,
  cliente_id: '',
  items: [{ producto_id: '', cantidad: 1 }],
  enviando: false,
  error: '',
  aviso: '',
};

// useReducer centraliza las transiciones del formulario de pedidos.
export function pedidoReducer(estado, accion) {
  switch (accion.tipo) {
    case 'alternar':
      return { ...pedidoInicial, visible: !estado.visible, aviso: estado.aviso };
    case 'cliente':
      return { ...estado, cliente_id: accion.valor };
    case 'item': {
      const items = estado.items.map((item, indice) => (
        indice === accion.indice ? { ...item, [accion.campo]: accion.valor } : item
      ));
      return { ...estado, items };
    }
    case 'agregar_item':
      return { ...estado, items: [...estado.items, { producto_id: '', cantidad: 1 }] };
    case 'quitar_item':
      return { ...estado, items: estado.items.filter((_, indice) => indice !== accion.indice) };
    case 'enviar':
      return { ...estado, enviando: true, error: '', aviso: '' };
    case 'exito':
      return { ...pedidoInicial, aviso: accion.mensaje };
    case 'error':
      return { ...estado, enviando: false, error: accion.mensaje };
    default:
      return estado;
  }
}
