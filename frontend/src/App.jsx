
import { Routes, Route, NavLink } from 'react-router-dom';
import './App.css';

function Dashboard() {
  return (
    <>
      <h2 className="mb-4"> Pantalla principal </h2>

      <p className="text-secondary">
        Bienvenido al sistema de gestión de la Comercializadora Andina S.A.S.
      </p>

      <div className="row g-4 mt-2">
        <div className="col-md-4">
          <div className="card dashboard-card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-secondary">Total de productos</h6>
              <h2>120</h2>
              <span>Productos registrados</span>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dashboard-card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-secondary">Pedidos pendientes</h6>
              <h2>15</h2>
              <span>Pedidos por gestionar</span>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dashboard-card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-secondary">Stock bajo</h6>
              <h2>8</h2>
              <span>Productos por reponer</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mt-4">
        <div className="card-body">
          <h5>Bienvenido a Comercializadora Andina</h5>
          <p className="text-secondary mb-0">
            Desde este sistema podrás administrar productos,
            controlar inventarios, gestionar pedidos y consultar reportes.
          </p>
        </div>
      </div>
    </>
  );
}

function Productos() {
  return <h2>Gestión de productos</h2>;
}

function Pedidos() {
  return <h2>Gestión de pedidos</h2>;
}

function Reportes() {
  return <h2>Reportes y estadísticas</h2>;
}

function App() {
  return (
    <div className="app-container">
      <aside className="sidebar">
        <h4 className="brand">ANDINA</h4>
        <p className="brand-subtitle">Sistema de gestión</p>

        <hr />

        <nav className="nav flex-column">
          <NavLink to="/" end className="nav-link">
            Inicio
          </NavLink>

          <NavLink to="/productos" className="nav-link">
            Productos
          </NavLink>

          <NavLink to="/pedidos" className="nav-link">
            Pedidos
          </NavLink>

          <NavLink to="/reportes" className="nav-link">
            Reportes
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          Comercializadora Andina S.A.S.
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Panel de administración</span>
          <span className="user-label">Administrador</span>
        </header>

        <section className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/productos" element={<Productos />} />
            <Route path="/pedidos" element={<Pedidos />} />
            <Route path="/reportes" element={<Reportes />} />
          </Routes>
        </section>
      </main>
    </div>
  );
}

export default App;
