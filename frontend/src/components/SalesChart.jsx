import { dinero } from '../utils/formato.js';
import { EmptyState } from './ui.jsx';

export function SalesChart({ datos = [] }) {
  const valores = datos.map((item) => Number(item.total));
  const maximo = Math.max(...valores, 0);
  if (!datos.length || maximo === 0) return <EmptyState>Aún no hay ventas en el período seleccionado.</EmptyState>;

  return (
    <div className="chart" role="img" aria-label="Gráfico de barras con las ventas por día">
      <div className="chart-guides"><span /><span /><span /></div>
      {datos.map((item, indice) => {
        const altura = Math.max(8, Math.round((Number(item.total) / maximo) * 100));
        const dia = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric' })
          .format(new Date(`${item.fecha}T12:00:00`));
        return (
          <div className="chart-column" key={item.fecha} tabIndex="0" aria-label={`${dia}: ${dinero.format(item.total)}`}>
            <span className="chart-tooltip">{dinero.format(item.total)}</span>
            <div className={`chart-bar ${indice === datos.length - 1 ? 'chart-bar-highlight' : ''}`} style={{ height: `${altura}%` }} />
            <span className="chart-label">{dia}</span>
          </div>
        );
      })}
    </div>
  );
}
