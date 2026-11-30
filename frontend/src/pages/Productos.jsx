import { useEffect, useState } from 'react';
import { api, mensajeError } from '../api/cliente.js';
import { EmptyState, ErrorMessage, Loading, MetricCard, PageHeading, StatusBadge } from '../components/ui.jsx';
import { useAuth } from '../context/useAuth.js';
import { dinero, estadoProducto } from '../utils/formato.js';

const productoVacio = { nombre: '', descripcion: '', categoria_id: '', precio: '', existencias: 0, nivel_minimo: 10 };

export function Productos() {
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === 'administrador';
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [intento, setIntento] = useState(0);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [consulta, setConsulta] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [nuevo, setNuevo] = useState(productoVacio);
  const [enviando, setEnviando] = useState(false);
  const [reposicion, setReposicion] = useState(null);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setError('');
      try {
        const [productos, categorias, resumen] = await Promise.all([
          api.get('/productos', { params: consulta ? { q: consulta } : {} }),
          api.get('/categorias'),
          api.get('/reportes/resumen'),
        ]);
        if (activo) setDatos({ productos: productos.data.productos, categorias: categorias.data.categorias, resumen: resumen.data });
      } catch (fallo) {
        if (activo) setError(mensajeError(fallo));
      }
    }
    cargar();
    return () => { activo = false; };
  }, [consulta, intento]);

  function actualizarNuevo(event) {
    setNuevo({ ...nuevo, [event.target.name]: event.target.value });
  }

  async function crearProducto(event) {
    event.preventDefault();
    setEnviando(true);
    setError('');
    setAviso('');
    try {
      const { data } = await api.post('/productos', { ...nuevo, categoria_id: Number(nuevo.categoria_id) });
      setNuevo(productoVacio);
      setFormVisible(false);
      setAviso(data.mensaje);
      setIntento((valor) => valor + 1);
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  async function desactivar(producto) {
    if (!window.confirm(`¿Desactivar “${producto.nombre}”? El historial de pedidos se conservará.`)) return;
    setError('');
    try {
      const { data } = await api.delete(`/productos/${producto.id}`);
      setAviso(data.mensaje);
      setIntento((valor) => valor + 1);
    } catch (fallo) {
      setError(mensajeError(fallo));
    }
  }

  async function registrarEntrada(event) {
    event.preventDefault();
    setEnviando(true);
    setError('');
    try {
      const { data } = await api.post('/inventario/movimientos', {
        producto_id: reposicion.id,
        tipo: 'entrada',
        cantidad: Number(reposicion.cantidad),
        motivo: reposicion.motivo,
      });
      setAviso(`${data.mensaje} Nuevo stock: ${data.existencias}.`);
      setReposicion(null);
      setIntento((valor) => valor + 1);
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Catálogo"
        title="Productos"
        description="Consulta tus productos y mantén el inventario bajo control."
        action={esAdmin && <button className="action-button" type="button" onClick={() => setFormVisible(!formVisible)}>{formVisible ? 'Cerrar formulario' : '+ Nuevo producto'}</button>}
      />
      {error && <ErrorMessage mensaje={error} onRetry={() => setIntento((valor) => valor + 1)} />}
      {aviso && <p className="profile-notice" role="status">{aviso}</p>}
      {datos && (
        <section className="metric-grid product-metrics" aria-label="Resumen del inventario">
          <MetricCard label="Total de productos" value={datos.resumen.productos.total} note="activos" trend="Catálogo en MySQL" accent="mint" />
          <MetricCard label="Stock saludable" value={datos.resumen.productos.saludables || 0} note="productos" trend="Por encima del mínimo" accent="blue" />
          <MetricCard label="Necesitan reposición" value={datos.resumen.productos.bajos || 0} note="productos" trend="Atención recomendada" accent="rose" />
        </section>
      )}
      {formVisible && datos && (
        <form className="panel operation-form" onSubmit={crearProducto}>
          <div className="panel-heading"><div><p className="eyebrow">Nuevo registro</p><h2>Crear producto</h2></div></div>
          <div className="form-grid">
            <label className="form-field"><span>Nombre</span><input name="nombre" value={nuevo.nombre} maxLength="120" required onChange={actualizarNuevo} /></label>
            <label className="form-field"><span>Categoría</span><select name="categoria_id" value={nuevo.categoria_id} required onChange={actualizarNuevo}><option value="">Selecciona…</option>{datos.categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
            <label className="form-field form-field-wide"><span>Descripción</span><input name="descripcion" value={nuevo.descripcion} maxLength="255" onChange={actualizarNuevo} /></label>
            <label className="form-field"><span>Precio COP</span><input name="precio" type="number" min="1" step="0.01" value={nuevo.precio} required onChange={actualizarNuevo} /></label>
            <label className="form-field"><span>Existencias iniciales</span><input name="existencias" type="number" min="0" value={nuevo.existencias} required onChange={actualizarNuevo} /></label>
            <label className="form-field"><span>Nivel mínimo</span><input name="nivel_minimo" type="number" min="0" value={nuevo.nivel_minimo} required onChange={actualizarNuevo} /></label>
          </div>
          <button className="action-button" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar producto'}</button>
        </form>
      )}
      {reposicion && (
        <form className="panel operation-form" onSubmit={registrarEntrada}>
          <div className="panel-heading"><div><p className="eyebrow">Movimiento de inventario</p><h2>Reponer: {reposicion.nombre}</h2></div><button className="text-button" type="button" onClick={() => setReposicion(null)}>Cancelar</button></div>
          <div className="form-grid form-grid-compact">
            <label className="form-field"><span>Cantidad de entrada</span><input type="number" min="1" value={reposicion.cantidad} required onChange={(e) => setReposicion({ ...reposicion, cantidad: e.target.value })} /></label>
            <label className="form-field"><span>Motivo</span><input value={reposicion.motivo} maxLength="150" required onChange={(e) => setReposicion({ ...reposicion, motivo: e.target.value })} /></label>
          </div>
          <button className="action-button" type="submit" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar entrada'}</button>
        </form>
      )}
      <article className="panel table-panel products-panel">
        <div className="panel-heading">
          <div><p className="eyebrow">Inventario</p><h2>Todos los productos</h2></div>
          <form className="search-form" onSubmit={(e) => { e.preventDefault(); setConsulta(textoBusqueda.trim()); }}>
            <label className="sr-only" htmlFor="buscar-producto">Buscar producto</label>
            <input id="buscar-producto" placeholder="Buscar producto o categoría" value={textoBusqueda} onChange={(e) => setTextoBusqueda(e.target.value)} />
            <button className="profile-button profile-button-secondary" type="submit">Buscar</button>
          </form>
        </div>
        {!datos && !error && <Loading texto="Cargando catálogo…" />}
        {datos && (datos.productos.length ? (
          <div className="table-scroll"><table className="data-table">
            <thead><tr><th>Producto</th><th>Categoría</th><th>SKU</th><th>Existencias</th><th>Mínimo</th><th>Precio unitario</th><th>Estado</th>{esAdmin && <th>Acciones</th>}</tr></thead>
            <tbody>{datos.productos.map((producto) => (
              <tr key={producto.id}>
                <td className="primary-cell">{producto.nombre}</td><td>{producto.categoria}</td><td className="muted-cell">{producto.sku}</td>
                <td className={`stock-cell ${Number(producto.existencias) <= Number(producto.nivel_minimo) ? 'stock-low' : ''}`}>{producto.existencias} un.</td>
                <td>{producto.nivel_minimo}</td><td className="amount-cell">{dinero.format(producto.precio)}</td><td><StatusBadge>{estadoProducto(producto)}</StatusBadge></td>
                {esAdmin && <td className="table-actions"><button className="text-button" type="button" onClick={() => setReposicion({ id: producto.id, nombre: producto.nombre, cantidad: Math.max(1, producto.nivel_minimo - producto.existencias + 1), motivo: 'Compra a proveedor' })}>Reponer</button>{producto.estado === 1 && <button className="text-button danger-text" type="button" onClick={() => desactivar(producto)}>Desactivar</button>}</td>}
              </tr>
            ))}</tbody>
          </table></div>
        ) : <EmptyState>No se encontraron productos con ese criterio.</EmptyState>)}
        <p className="table-footnote">Los cambios de existencias quedan asociados a movimientos de inventario.</p>
      </article>
    </>
  );
}
