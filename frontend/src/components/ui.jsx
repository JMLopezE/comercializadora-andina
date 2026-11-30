export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function MetricCard({ label, value, note, trend, accent = 'mint' }) {
  return (
    <article className={`metric-card metric-${accent}`}>
      <div className="metric-topline">
        <span className="metric-label">{label}</span>
        <span className="metric-indicator" aria-hidden="true" />
      </div>
      <p className="metric-value">{value}</p>
      <div className="metric-bottomline">
        <span className="metric-trend">{trend}</span>
        <span className="metric-note">{note}</span>
      </div>
    </article>
  );
}

export function StatusBadge({ children }) {
  const clase = children.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll(' ', '-');
  return <span className={`status-badge status-${clase}`}>{children}</span>;
}

export function Loading({ texto = 'Consultando información…' }) {
  return <div className="feedback feedback-loading" role="status"><span className="spinner" />{texto}</div>;
}

export function ErrorMessage({ mensaje, onRetry }) {
  return (
    <div className="feedback feedback-error" role="alert">
      <span>{mensaje}</span>
      {onRetry && <button className="text-button" type="button" onClick={onRetry}>Reintentar</button>}
    </div>
  );
}

export function EmptyState({ children = 'No hay registros para mostrar.' }) {
  return <p className="empty-state">{children}</p>;
}
