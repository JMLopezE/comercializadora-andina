import { NavLink, Route, Routes } from 'react-router-dom';
import './App.css';
import { Loading } from './components/ui.jsx';
import { useAuth } from './context/useAuth.js';
import { Dashboard } from './pages/Dashboard.jsx';
import { Login } from './pages/Login.jsx';
import { Pedidos } from './pages/Pedidos.jsx';
import { Perfil } from './pages/Perfil.jsx';
import { Productos } from './pages/Productos.jsx';
import { Reportes } from './pages/Reportes.jsx';
import { iniciales } from './utils/formato.js';

const navigation = [
  { to: '/', label: 'Inicio', icon: '⌂', end: true },
  { to: '/productos', label: 'Productos', icon: '▦' },
  { to: '/pedidos', label: 'Pedidos', icon: '▤' },
  { to: '/reportes', label: 'Reportes', icon: '◷' },
];

function App() {
  const { usuario, validando, logout } = useAuth();
  if (validando) return <main className="session-loading"><Loading texto="Validando la sesión…" /></main>;
  if (!usuario) return <Login />;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand-lockup"><div className="brand-mark" aria-hidden="true">A</div><div><h2 className="brand">ANDINA<span>.</span></h2><p className="brand-subtitle">GESTIÓN COMERCIAL</p></div></div>
        <div className="nav-section-label">MENÚ PRINCIPAL</div>
        <nav className="nav flex-column" aria-label="Navegación principal">
          {navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className="nav-link"><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span></NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <a className="sidebar-status" href="http://localhost:3000/api/docs" target="_blank" rel="noreferrer"><span /> API y Swagger</a>
          <button className="logout-button" type="button" onClick={logout}>Cerrar sesión</button>
          <div className="sidebar-footer">Comercializadora Andina S.A.S.</div>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>ANDINA</span><i>/</i> Centro de operaciones</div>
          <NavLink className="topbar-user" to="/perfil" aria-label="Abrir perfil de usuario"><div className="user-avatar">{iniciales(usuario.nombre)}</div><div className="user-details"><strong>{usuario.nombre}</strong><span>{usuario.rol}</span></div><span className="user-chevron" aria-hidden="true">⌄</span></NavLink>
        </header>
        <section className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/productos" element={<Productos />} />
            <Route path="/pedidos" element={<Pedidos />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="*" element={<div className="not-found"><h1>Página no encontrada</h1><p>La ruta solicitada no existe.</p><NavLink className="action-button" to="/">Volver al inicio</NavLink></div>} />
          </Routes>
        </section>
        <footer className="page-footer"><span>ANDINA <i>·</i> Gestión comercial</span><span>React + Axios + Express + MySQL</span></footer>
      </main>
    </div>
  );
}

export default App;
