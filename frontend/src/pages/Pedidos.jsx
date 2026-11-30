import { useEffect, useReducer, useState } from 'react';
import { api, mensajeError } from '../api/cliente.js';
import { OrdersTable } from '../components/OrdersTable.jsx';
import { EmptyState, ErrorMessage, Loading, MetricCard, PageHeading } from '../components/ui.jsx';
import { pedidoInicial, pedidoReducer } from '../reducers/pedidoReducer.js';
import { dinero } from '../utils/formato.js';

export function Pedidos() {
  const [estado, dispatch] = useReducer(pedidoReducer, pedidoInicial);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [detalle, setDetalle] = useState(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [actualizando, setActualizando] = useState(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setError('');
      try {
        const [pedidos, productos, clientes, resumen] = await Promise.all([
          api.get('/pedidos'), api.get('/productos'), api.get('/clientes'), api.get('/reportes/resumen'),
        ]);
        if (activo) setDatos({ pedidos: pedidos.data.pedidos, productos: productos.data.productos.filter((p) => p.estado === 1), clientes: clientes.data.clientes, resumen: resumen.data });
      } catch (fallo) {
        if (activo) setError(mensajeError(fallo));
      }
    }
    cargar();
    return () => { activo = false; };
  }, [intento]);

  async function crearPedido(event) {
    event.preventDefault();
    const ids = estado.items.map((item) => item.producto_id);
    if (new Set(ids).size !== ids.length) return dispatch({ tipo: 'error', mensaje: 'No repitas el mismo producto; ajusta su cantidad en una sola línea.' });
    dispatch({ tipo: 'enviar' });
    try {
      const { data } = await api.post('/pedidos', {
        cliente_id: Number(estado.cliente_id),
        items: estado.items.map((item) => ({ producto_id: Number(item.producto_id), cantidad: Number(item.cantidad) })),
      });
      dispatch({ tipo: 'exito', mensaje: data.mensaje });
      setIntento((valor) => valor + 1);
    } catch (fallo) {
      dispatch({ tipo: 'error', mensaje: mensajeError(fallo) });
    }
  }

  async function verDetalle(id) {
    setCargandoDetalle(true);
    setError('');
    try {
      const { data } = await api.get(`/pedidos/${id}`);
      setDetalle(data.pedido);
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setCargandoDetalle(false);
    }
  }

  async function cambiarEstado(id, nuevoEstado) {
    if (nuevoEstado === 'cancelado' && !window.confirm('¿Cancelar el pedido y reintegrar sus productos al inventario?')) {
      setIntento((valor) => valor + 1);
      return;
    }
    setActualizando(id);
    setError('');
    try {
      const { data } = await api.put(`/pedidos/${id}/estado`, { estado: nuevoEstado });
      if (detalle?.id === id) setDetalle(data.pedido);
      dispatch({ tipo: 'error', mensaje: '' });
      setIntento((valor) => valor + 1);
    } catch (fallo) {
      setError(mensajeError(fallo));
      setIntento((valor) => valor + 1);
    } finally {
      setActualizando(null);
    }
  }

  return (
    <>
      <PageHeading eyebrow="Operación" title="Pedidos" description="Haz seguimiento a cada pedido desde la recepción hasta la entrega." action={<button className="action-button" type="button" onClick={() => dispatch({ tipo: 'alternar' })}>{estado.visible ? 'Cerrar formulario' : '+ Nuevo pedido'}</button>} />
      {error && <ErrorMessage mensaje={error} onRetry={() => setIntento((valor) => valor + 1)} />}
      {estado.aviso && <p className="profile-notice" role="status">{estado.aviso}</p>}
      {datos && <section className="metric-grid product-metrics" aria-label="Resumen de pedidos">
        <MetricCard label="Todos los pedidos" value={datos.resumen.pedidos.total} note="este mes" trend="Registros en MySQL" accent="blue" />
        <MetricCard label="Por gestionar" value={datos.resumen.pedidos.pendientes || 0} note="pedidos" trend="Recibidos o en preparación" accent="amber" />
        <MetricCard label="Completados" value={datos.resumen.pedidos.completados || 0} note="pedidos" trend="Entregados en el período" accent="mint" />
      </section>}
      {estado.visible && datos && (
        <form className="panel operation-form" onSubmit={crearPedido}>
          <div className="panel-heading"><div><p className="eyebrow">Nueva operación</p><h2>Registrar pedido</h2></div><span className="panel-period">Descuenta existencias al guardar</span></div>
          <label className="form-field"><span>Cliente</span><select value={estado.cliente_id} required onChange={(e) => dispatch({ tipo: 'cliente', valor: e.target.value })}><option value="">Selecciona un cliente…</option>{datos.clientes.map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nombre}</option>)}</select></label>
          <div className="order-lines">
            {estado.items.map((item, indice) => (
              <div className="order-line" key={`linea-${indice}`}>
                <label className="form-field"><span>Producto</span><select value={item.producto_id} required onChange={(e) => dispatch({ tipo: 'item', indice, campo: 'producto_id', valor: e.target.value })}><option value="">Selecciona…</option>{datos.productos.map((producto) => <option key={producto.id} value={producto.id}>{producto.nombre} — {producto.existencias} disponibles</option>)}</select></label>
                <label className="form-field quantity-field"><span>Cantidad</span><input type="number" min="1" value={item.cantidad} required onChange={(e) => dispatch({ tipo: 'item', indice, campo: 'cantidad', valor: e.target.value })} /></label>
                <button className="text-button danger-text" type="button" disabled={estado.items.length === 1} onClick={() => dispatch({ tipo: 'quitar_item', indice })}>Quitar</button>
              </div>
            ))}
          </div>
          {estado.error && <p className="form-error" role="alert">{estado.error}</p>}
          <div className="form-actions"><button className="profile-button profile-button-secondary" type="button" onClick={() => dispatch({ tipo: 'agregar_item' })}>+ Agregar producto</button><button className="action-button" type="submit" disabled={estado.enviando}>{estado.enviando ? 'Registrando…' : 'Guardar pedido'}</button></div>
        </form>
      )}
      <article className="panel table-panel orders-panel">
        <div className="panel-heading"><div><p className="eyebrow">Seguimiento</p><h2>Pedidos registrados</h2></div><span className="panel-period">Información en tiempo real</span></div>
        {!datos && !error && <Loading texto="Cargando pedidos…" />}
        {datos && <OrdersTable rows={datos.pedidos} onView={verDetalle} onStatus={cambiarEstado} actualizando={actualizando} />}
        <p className="table-footnote">Al cancelar un pedido, sus unidades regresan automáticamente al inventario.</p>
      </article>
      {cargandoDetalle && <Loading texto="Consultando detalle del pedido…" />}
      {detalle && (
        <article className="panel order-detail">
          <div className="panel-heading"><div><p className="eyebrow">Detalle del pedido</p><h2>#CA-{String(detalle.id).padStart(4, '0')} · {detalle.cliente}</h2></div><button className="text-button" type="button" onClick={() => setDetalle(null)}>Cerrar</button></div>
          {detalle.detalles.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead><tbody>{detalle.detalles.map((item) => <tr key={item.id}><td className="primary-cell">{item.producto}</td><td>{item.cantidad}</td><td>{dinero.format(item.precio_unitario)}</td><td className="amount-cell">{dinero.format(item.subtotal)}</td></tr>)}</tbody><tfoot><tr><td colSpan="3">Total</td><td>{dinero.format(detalle.total)}</td></tr></tfoot></table></div> : <EmptyState />}
        </article>
      )}
    </>
  );
}
