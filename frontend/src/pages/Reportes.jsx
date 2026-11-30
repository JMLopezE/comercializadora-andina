import { useEffect, useState } from 'react';
import { api, mensajeError } from '../api/cliente.js';
import { ErrorMessage, Loading, MetricCard, PageHeading } from '../components/ui.jsx';
import { SalesChart } from '../components/SalesChart.jsx';
import { dinero } from '../utils/formato.js';

function fechaISO(fecha) {
  return new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function inicioMes() {
  const hoy = new Date();
  return fechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
}

export function Reportes() {
  const [formulario, setFormulario] = useState({ desde: inicioMes(), hasta: fechaISO(new Date()) });
  const [rango, setRango] = useState(formulario);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setError('');
      try {
        const { data } = await api.get('/reportes/resumen', { params: rango });
        if (activo) setDatos(data);
      } catch (fallo) {
        if (activo) setError(mensajeError(fallo));
      }
    }
    cargar();
    return () => { activo = false; };
  }, [rango, intento]);

  const clases = ['segment-grains', 'segment-pantry', 'segment-drinks', 'segment-other'];
  return (
    <>
      <PageHeading eyebrow="Análisis" title="Reportes" description="Consulta el rendimiento comercial con datos almacenados en MySQL." action={<span className="heading-note">{rango.desde} a {rango.hasta}</span>} />
      <form className="panel date-filter" onSubmit={(e) => { e.preventDefault(); if (formulario.desde > formulario.hasta) return setError('La fecha inicial no puede ser posterior a la final.'); setError(''); setRango(formulario); }}>
        <label className="form-field"><span>Desde</span><input type="date" value={formulario.desde} required onChange={(e) => setFormulario({ ...formulario, desde: e.target.value })} /></label>
        <label className="form-field"><span>Hasta</span><input type="date" value={formulario.hasta} required onChange={(e) => setFormulario({ ...formulario, hasta: e.target.value })} /></label>
        <button className="action-button" type="submit">Aplicar rango</button>
      </form>
      {error && <ErrorMessage mensaje={error} onRetry={() => setIntento((valor) => valor + 1)} />}
      {!datos && !error && <Loading texto="Calculando indicadores…" />}
      {datos && <>
        <section className="metric-grid product-metrics" aria-label="Indicadores del período">
          <MetricCard label="Ventas del período" value={dinero.format(datos.pedidos.ventas)} note="COP" trend="Pedidos no cancelados" accent="mint" />
          <MetricCard label="Pedidos recibidos" value={datos.pedidos.total} note="en total" trend={`${datos.pedidos.completados || 0} completados`} accent="blue" />
          <MetricCard label="Promedio por pedido" value={dinero.format(datos.pedidos.promedio)} note="COP" trend="En el período actual" accent="amber" />
        </section>
        <section className="dashboard-grid report-grid">
          <article className="panel sales-panel report-sales-panel">
            <div className="panel-heading"><div><p className="eyebrow">Tendencia</p><h2>Ventas por día</h2></div><span className="panel-period">Rango elegido</span></div>
            <div className="sales-total"><strong>{dinero.format(datos.pedidos.ventas)}</strong><span>ventas totales</span></div>
            <SalesChart datos={datos.ventasDia} />
          </article>
          <article className="panel category-panel">
            <div className="panel-heading"><div><p className="eyebrow">Composición</p><h2>Ventas por categoría</h2></div></div>
            <div className="category-total"><strong>{dinero.format(datos.pedidos.ventas)}</strong><span>ventas totales</span></div>
            <div className="category-bar" aria-label="Distribución de ventas por categoría">{datos.categorias.map((categoria, indice) => <span key={categoria.id} className={`category-segment ${clases[indice % clases.length]}`} style={{ width: `${categoria.porcentaje}%` }} />)}</div>
            <div className="category-legend">{datos.categorias.length ? datos.categorias.map((categoria, indice) => <div key={categoria.id}><span className={`legend-dot ${clases[indice % clases.length]}`} /><span>{categoria.nombre}</span><strong>{categoria.porcentaje}%</strong></div>) : <p>Sin ventas por categoría.</p>}</div>
          </article>
        </section>
        <p className="report-note">Las cifras excluyen pedidos cancelados y cambian al registrar operaciones.</p>
      </>}
    </>
  );
}
