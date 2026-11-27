import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import './App.css';
import {
  dashboardMetrics,
  initialAdminProfile,
  monthlySalesSummary,
  orderMetrics,
  orders,
  pendingActivities,
  productMetrics,
  products,
  reportMetrics,
  sales,
  salesCategories,
  weeklySalesSummary,
} from './data/mockData.js';

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action && <span className="heading-note">{action}</span>}
    </div>
  );
}

function MetricCard({ label, value, note, trend, accent = 'mint' }) {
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

function SalesSummary() {
  return (
    <div className="sales-total">
      <strong>{weeklySalesSummary.total}</strong>
      <span><b>↗ {weeklySalesSummary.trend}</b> {weeklySalesSummary.comparison}</span>
    </div>
  );
}

function StatusBadge({ children }) {
  const statusClass = children.toLowerCase().replaceAll(' ', '-');
  return <span className={`status-badge status-${statusClass}`}>{children}</span>;
}

function OrdersTable({ rows }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((order) => (
            <tr key={order.id}>
              <td className="primary-cell">{order.id}</td>
              <td>{order.customer}</td>
              <td className="muted-cell">{order.date}</td>
              <td className="amount-cell">{order.amount}</td>
              <td><StatusBadge>{order.status}</StatusBadge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <PageHeading
        eyebrow="Resumen general"
        title="Buenos días, equipo"
        description="Esto es lo que está pasando hoy en Comercializadora Andina."
        action="Viernes, 27 de noviembre"
      />

      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="welcome-tag"><span /> OPERACIÓN ACTIVA</span>
          <h2>Todo en orden para<br />un gran día.</h2>
          <p>Revisa tus pedidos, mantén el inventario al día y sigue el ritmo de tu negocio desde un solo lugar.</p>
        </div>
        <div className="welcome-visual" aria-hidden="true">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-core"><span>CA</span></div>
          <span className="visual-spark spark-one" />
          <span className="visual-spark spark-two" />
        </div>
      </section>

      <section className="metric-grid" aria-label="Indicadores principales">
        {dashboardMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>

      <section className="dashboard-grid">
        <article className="panel sales-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Rendimiento</p>
              <h2>Ventas de la semana</h2>
            </div>
            <span className="panel-period">Últimos 7 días</span>
          </div>
          <SalesSummary />
          <div className="chart" role="img" aria-label="Gráfico de ventas: sábado fue el día de mayores ventas">
            <div className="chart-guides"><span /><span /><span /></div>
            {sales.map((item) => (
              <div className="chart-column" key={item.day}>
                <span className="chart-tooltip">{item.amount}</span>
                <div className={`chart-bar ${item.day === 'Sáb' ? 'chart-bar-highlight' : ''}`} style={{ height: `${item.height}%` }} />
                <span className="chart-label">{item.day}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Para hoy</p>
              <h2>Actividad pendiente</h2>
            </div>
            <span className="activity-count">{pendingActivities.length}</span>
          </div>
          <div className="activity-list">
            {pendingActivities.map((activity) => (
              <div className="activity-item" key={activity.title}>
                <span className={`activity-icon activity-icon-${activity.tone}`}>{activity.icon}</span>
                <div><strong>{activity.title}</strong><p>{activity.description}</p></div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <article className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Seguimiento</p>
            <h2>Pedidos recientes</h2>
          </div>
          <NavLink className="text-link" to="/pedidos">Ver todos <span aria-hidden="true">→</span></NavLink>
        </div>
        <OrdersTable rows={orders.slice(0, 3)} />
      </article>
    </>
  );
}

function Productos() {
  return (
    <>
      <PageHeading
        eyebrow="Catálogo"
        title="Productos"
        description="Consulta tus productos y mantén el inventario bajo control."
        action="120 productos registrados"
      />
      <section className="metric-grid product-metrics" aria-label="Resumen del inventario">
        {productMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>
      <article className="panel table-panel products-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Inventario</p>
            <h2>Todos los productos</h2>
          </div>
          <span className="panel-period">Valores en COP</span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Producto</th><th>Categoría</th><th>SKU</th><th>Existencias</th><th>Precio unitario</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.sku}>
                  <td className="primary-cell">{product.name}</td>
                  <td>{product.category}</td>
                  <td className="muted-cell">{product.sku}</td>
                  <td className={`stock-cell ${product.stock < 10 ? 'stock-low' : ''}`}>{product.stock} un.</td>
                  <td className="amount-cell">{product.price}</td>
                  <td><StatusBadge>{product.status}</StatusBadge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-footnote">Mostrando una selección de productos de ejemplo.</p>
      </article>
    </>
  );
}

function Pedidos() {
  return (
    <>
      <PageHeading
        eyebrow="Operación"
        title="Pedidos"
        description="Haz seguimiento a cada pedido desde la recepción hasta la entrega."
        action="Actualizado hace unos minutos"
      />
      <section className="metric-grid product-metrics" aria-label="Resumen de pedidos">
        {orderMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>
      <article className="panel table-panel orders-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Seguimiento</p>
            <h2>Pedidos recientes</h2>
          </div>
          <span className="panel-period">Noviembre 2026</span>
        </div>
        <OrdersTable rows={orders} />
        <p className="table-footnote">Datos de demostración para la vista previa del sistema.</p>
      </article>
    </>
  );
}

function Reportes() {
  return (
    <>
      <PageHeading
        eyebrow="Análisis"
        title="Reportes"
        description="Una mirada rápida al rendimiento comercial de este mes."
        action="Noviembre 2026"
      />
      <section className="metric-grid product-metrics" aria-label="Indicadores del período">
        {reportMetrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>
      <section className="dashboard-grid report-grid">
        <article className="panel sales-panel report-sales-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Tendencia</p><h2>Ventas por día</h2></div>
            <span className="panel-period">Esta semana</span>
          </div>
          <SalesSummary />
          <div className="chart" role="img" aria-label="Gráfico de ventas: sábado fue el día de mayores ventas">
            <div className="chart-guides"><span /><span /><span /></div>
            {sales.map((item) => (
              <div className="chart-column" key={item.day}>
                <span className="chart-tooltip">{item.amount}</span>
                <div className={`chart-bar ${item.day === 'Sáb' ? 'chart-bar-highlight' : ''}`} style={{ height: `${item.height}%` }} />
                <span className="chart-label">{item.day}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel category-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">Composición</p><h2>Ventas por categoría</h2></div>
          </div>
          <div className="category-total"><strong>{monthlySalesSummary.total}</strong><span>{monthlySalesSummary.label}</span></div>
          <div className="category-bar" aria-label="Distribución de ventas por categoría">
            {salesCategories.map((category) => (
              <span
                key={category.name}
                className={`category-segment ${category.className}`}
                style={{ width: `${category.percentage}%` }}
              />
            ))}
          </div>
          <div className="category-legend">
            {salesCategories.map((category) => (
              <div key={category.name}>
                <span className={`legend-dot ${category.className}`} />
                <span>{category.name}</span>
                <strong>{category.percentage}%</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
      <p className="report-note">Las cifras de esta vista son datos de demostración.</p>
    </>
  );
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function Perfil({ profile, onSave }) {
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');

  function startEditing() {
    setDraft(profile);
    setNotice('');
    setEditing(true);
  }

  function cancelEditing() {
    setDraft(profile);
    setEditing(false);
    setNotice('');
  }

  function saveProfile(event) {
    event.preventDefault();
    onSave(draft);
    setEditing(false);
    setNotice('Cambios aplicados en esta sesión. Para conservarlos al volver, falta conectar un servicio backend.');
  }

  function updateField(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  }

  return (
    <>
      <PageHeading
        eyebrow="Cuenta"
        title="Perfil del administrador"
        description="Consulta y actualiza la información de tu cuenta."
        action="Cuenta de demostración"
      />
      <div className="profile-layout">
        <div className="profile-main-column">
          <article className="panel profile-panel" id="datos">
            <div className="profile-card-heading">
              <div className="profile-identity">
                <div className="profile-avatar">{getInitials(profile.fullName)}</div>
                <div>
                  <p className="eyebrow">Información personal</p>
                  <h2>{profile.fullName}</h2>
                  <span>{profile.role}</span>
                </div>
              </div>
              {!editing && (
                <button className="profile-button profile-button-secondary" type="button" onClick={startEditing}>
                  Editar perfil
                </button>
              )}
            </div>

            <form className="profile-form" onSubmit={saveProfile}>
              <div className="profile-fields">
                <label className="profile-field">
                  <span>Nombre completo</span>
                  <input name="fullName" value={draft.fullName} onChange={updateField} disabled={!editing} required />
                </label>
                <label className="profile-field">
                  <span>Correo electrónico</span>
                  <input name="email" type="email" value={draft.email} onChange={updateField} disabled={!editing} required />
                </label>
                <label className="profile-field">
                  <span>Teléfono</span>
                  <input name="phone" type="tel" value={draft.phone} onChange={updateField} disabled={!editing} />
                </label>
                <label className="profile-field">
                  <span>Área</span>
                  <input name="department" value={draft.department} onChange={updateField} disabled={!editing} />
                </label>
                <label className="profile-field">
                  <span>Rol de cuenta</span>
                  <input value={profile.role} disabled readOnly />
                  <small>El rol se administra desde el sistema de usuarios.</small>
                </label>
                <label className="profile-field">
                  <span>Ubicación y zona horaria</span>
                  <input value={profile.location} disabled readOnly />
                </label>
              </div>
              {editing && (
                <div className="profile-form-actions">
                  <button className="profile-button profile-button-secondary" type="button" onClick={cancelEditing}>
                    Cancelar
                  </button>
                  <button className="profile-button profile-button-primary" type="submit">
                    Guardar cambios
                  </button>
                </div>
              )}
              {notice && <p className="profile-notice" role="status">{notice}</p>}
            </form>
          </article>

          <article className="panel security-panel" id="seguridad">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Acceso a la cuenta</p>
                <h2>Contraseña y seguridad</h2>
              </div>
              <span className="security-pending">Backend pendiente</span>
            </div>
            <p className="security-description">
              El cambio de contraseña requiere autenticación segura en el servidor. Estos campos son una vista previa y todavía no aceptan ni guardan contraseñas.
            </p>
            <div className="password-fields" aria-label="Vista previa del formulario de cambio de contraseña">
              <label className="profile-field">
                <span>Contraseña actual</span>
                <input type="password" placeholder="Disponible al conectar autenticación" disabled />
              </label>
              <div className="password-field-row">
                <label className="profile-field">
                  <span>Nueva contraseña</span>
                  <input type="password" placeholder="No disponible todavía" disabled />
                </label>
                <label className="profile-field">
                  <span>Confirmar contraseña</span>
                  <input type="password" placeholder="No disponible todavía" disabled />
                </label>
              </div>
              <button className="profile-button profile-button-disabled" type="button" disabled>
                Cambiar contraseña
              </button>
            </div>
          </article>
        </div>

        <aside className="profile-side-column">
          <article className="panel account-panel">
            <p className="eyebrow">Estado de la cuenta</p>
            <div className="account-status"><span /> Cuenta activa</div>
            <div className="account-detail"><span>Tipo de acceso</span><strong>Administrador</strong></div>
            <div className="account-detail"><span>Último acceso</span><strong>{profile.lastAccess}</strong></div>
          </article>
          <article className="profile-security-note">
            <span className="security-note-icon" aria-hidden="true">i</span>
            <div>
              <strong>Tu información, protegida</strong>
              <p>La contraseña no debe guardarse en el navegador. Al conectar el backend se podrá validar y actualizar de forma segura.</p>
            </div>
          </article>
        </aside>
      </div>
    </>
  );
}

const navigation = [
  { to: '/', label: 'Inicio', icon: '⌂', end: true },
  { to: '/productos', label: 'Productos', icon: '▦' },
  { to: '/pedidos', label: 'Pedidos', icon: '▤' },
  { to: '/reportes', label: 'Reportes', icon: '◷' },
];

function App() {
  const [adminProfile, setAdminProfile] = useState(initialAdminProfile);

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">A</div>
          <div>
            <h2 className="brand">ANDINA<span>.</span></h2>
            <p className="brand-subtitle">GESTIÓN COMERCIAL</p>
          </div>
        </div>

        <div className="nav-section-label">MENÚ PRINCIPAL</div>
        <nav className="nav flex-column" aria-label="Navegación principal">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              {item.to === '/pedidos' && <span className="nav-count">4</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status"><span /> Sistema operativo</div>
          <div className="sidebar-footer">Comercializadora Andina S.A.S.</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>ANDINA</span><i>/</i> Centro de operaciones</div>
          <NavLink className="topbar-user" to="/perfil" aria-label="Abrir perfil de administrador">
            <div className="user-avatar">{getInitials(adminProfile.fullName)}</div>
            <div className="user-details"><strong>{adminProfile.fullName}</strong><span>Cuenta principal</span></div>
            <span className="user-chevron" aria-hidden="true">⌄</span>
          </NavLink>
        </header>

        <section className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/productos" element={<Productos />} />
            <Route path="/pedidos" element={<Pedidos />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/perfil" element={<Perfil profile={adminProfile} onSave={setAdminProfile} />} />
          </Routes>
        </section>
        <footer className="page-footer"><span>ANDINA <i>·</i> Gestión comercial</span><span>Datos de demostración</span></footer>
      </main>
    </div>
  );
}

export default App;
