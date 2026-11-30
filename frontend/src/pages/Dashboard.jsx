import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { api, mensajeError } from '../api/cliente.js';
import { MetricCard, PageHeading, Loading, ErrorMessage } from '../components/ui.jsx';
import { OrdersTable } from '../components/OrdersTable.jsx';
import { SalesChart } from '../components/SalesChart.jsx';
import { dinero } from '../utils/formato.js';

function fechaISO(fecha) {
  const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setError('');
      try {
        const hoy = new Date();
        const haceSeisDias = new Date();
        haceSeisDias.setDate(hoy.getDate() - 6);
        const rangoSemana = { desde: fechaISO(haceSeisDias), hasta: fechaISO(hoy) };
        const [pedidos, resumen, semana, alertas] = await Promise.all([
          api.get('/pedidos'),
          api.get('/reportes/resumen'),
          api.get('/reportes/resumen', { params: rangoSemana }),
          api.get('/inventario/alertas'),
        ]);
        if (activo) setDatos({ pedidos: pedidos.data.pedidos, resumen: resumen.data, semana: semana.data, alertas: alertas.data.productos });
      } catch (fallo) {
        if (activo) setError(mensajeError(fallo));
      }
    }
    cargar();
    return () => { activo = false; };
  }, [intento]);

  const fechaHoy = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full' }).format(new Date());
  return (
    <>
      <PageHeading eyebrow="Resumen general" title="Buenos días, equipo" description="Esto es lo que está pasando hoy en Comercializadora Andina." action={<span className="heading-note">{fechaHoy}</span>} />
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="welcome-tag"><span /> OPERACIÓN ACTIVA</span>
          <h2>Todo en orden para<br />un gran día.</h2>
          <p>Revisa tus pedidos, mantén el inventario al día y sigue el ritmo de tu negocio desde un solo lugar.</p>
        </div>
        <div className="welcome-visual" aria-hidden="true"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-core"><span>CA</span></div><span className="visual-spark spark-one" /><span className="visual-spark spark-two" /></div>
      </section>
      {error && <ErrorMessage mensaje={error} onRetry={() => setIntento((valor) => valor + 1)} />}
      {!datos && !error && <Loading texto="Cargando el resumen comercial…" />}
      {datos && (
        <>
          <section className="metric-grid" aria-label="Indicadores principales">
            <MetricCard label="Productos activos" value={datos.resumen.productos.total} note="en catálogo" trend="Inventario conectado" accent="mint" />
            <MetricCard label="Pedidos pendientes" value={datos.resumen.pedidos.pendientes || 0} note="por gestionar" trend={`${datos.resumen.pedidos.total} en el período`} accent="amber" />
            <MetricCard label="Inventario bajo" value={datos.alertas.length} note="productos" trend="Revisar existencias" accent="rose" />
            <MetricCard label="Ventas del mes" value={dinero.format(datos.resumen.pedidos.ventas)} note="COP" trend="Pedidos no cancelados" accent="blue" />
          </section>
          <section className="dashboard-grid">
            <article className="panel sales-panel">
              <div className="panel-heading"><div><p className="eyebrow">Rendimiento</p><h2>Ventas de la semana</h2></div><span className="panel-period">Últimos 7 días</span></div>
              <div className="sales-total"><strong>{dinero.format(datos.semana.pedidos.ventas)}</strong><span>ventas registradas</span></div>
              <SalesChart datos={datos.semana.ventasDia} />
            </article>
            <article className="panel activity-panel">
              <div className="panel-heading"><div><p className="eyebrow">Para hoy</p><h2>Actividad pendiente</h2></div><span className="activity-count">{datos.alertas.length + Number(datos.resumen.pedidos.pendientes || 0)}</span></div>
              <div className="activity-list">
                <div className="activity-item"><span className="activity-icon activity-icon-amber">!</span><div><strong>Reponer inventario</strong><p>{datos.alertas.length} productos están en o por debajo del mínimo.</p></div></div>
                <div className="activity-item"><span className="activity-icon activity-icon-blue">↗</span><div><strong>Gestionar pedidos</strong><p>{datos.resumen.pedidos.pendientes || 0} pedidos esperan preparación o despacho.</p></div></div>
                <div className="activity-item"><span className="activity-icon activity-icon-mint">✓</span><div><strong>Pedidos completados</strong><p>{datos.resumen.pedidos.completados || 0} pedidos fueron entregados en el período.</p></div></div>
              </div>
            </article>
          </section>
          <article className="panel table-panel">
            <div className="panel-heading"><div><p className="eyebrow">Seguimiento</p><h2>Pedidos recientes</h2></div><NavLink className="text-link" to="/pedidos">Ver todos <span aria-hidden="true">→</span></NavLink></div>
            <OrdersTable rows={datos.pedidos.slice(0, 3)} />
          </article>
        </>
      )}
    </>
  );
}
