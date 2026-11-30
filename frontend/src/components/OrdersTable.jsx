import { dinero, etiquetasEstado, fechaLegible } from '../utils/formato.js';
import { EmptyState, StatusBadge } from './ui.jsx';

export function OrdersTable({ rows, onView, onStatus, actualizando }) {
  if (!rows.length) return <EmptyState>No hay pedidos registrados en el período.</EmptyState>;
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th>{onView && <th>Acciones</th>}</tr></thead>
        <tbody>
          {rows.map((pedido) => (
            <tr key={pedido.id}>
              <td className="primary-cell">#CA-{String(pedido.id).padStart(4, '0')}</td>
              <td>{pedido.cliente}</td>
              <td className="muted-cell">{fechaLegible(pedido.fecha)}</td>
              <td className="amount-cell">{dinero.format(pedido.total)}</td>
              <td><StatusBadge>{etiquetasEstado[pedido.estado] || pedido.estado}</StatusBadge></td>
              {onView && (
                <td className="table-actions">
                  <button className="text-button" type="button" onClick={() => onView(pedido.id)}>Ver detalle</button>
                  {onStatus && (
                    <select
                      aria-label={`Cambiar estado del pedido ${pedido.id}`}
                      value={pedido.estado}
                      disabled={actualizando === pedido.id || pedido.estado === 'cancelado'}
                      onChange={(event) => onStatus(pedido.id, event.target.value)}
                    >
                      {Object.entries(etiquetasEstado).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                    </select>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
