import { useState } from 'react';
import { mensajeError } from '../api/cliente.js';
import { useAuth } from '../context/useAuth.js';

export function Login() {
  const { login } = useAuth();
  const [formulario, setFormulario] = useState({ correo: 'admin@andina.com', contrasena: 'andina2026' });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function enviar(event) {
    event.preventDefault();
    setEnviando(true);
    setError('');
    try {
      await login(formulario);
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-intro">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">A</div>
          <div><h2 className="brand">ANDINA<span>.</span></h2><p className="brand-subtitle">GESTIÓN COMERCIAL</p></div>
        </div>
        <p className="eyebrow">Comercializadora Andina S.A.S.</p>
        <h1>La operación de tu papelería, en un solo lugar.</h1>
        <p>Controla productos, existencias y pedidos con información compartida entre el frontend React y la API REST.</p>
        <a href="http://localhost:3000/api/docs" target="_blank" rel="noreferrer">Abrir documentación Swagger <span aria-hidden="true">↗</span></a>
      </section>
      <section className="login-card" aria-labelledby="login-title">
        <p className="eyebrow">Acceso al sistema</p>
        <h2 id="login-title">Bienvenido de nuevo</h2>
        <p className="login-description">Usa la cuenta de demostración para explorar el sistema.</p>
        <form onSubmit={enviar}>
          <label className="form-field"><span>Correo electrónico</span><input type="email" name="correo" value={formulario.correo} autoComplete="username" required onChange={(e) => setFormulario({ ...formulario, correo: e.target.value })} /></label>
          <label className="form-field"><span>Contraseña</span><input type="password" name="contrasena" value={formulario.contrasena} autoComplete="current-password" required onChange={(e) => setFormulario({ ...formulario, contrasena: e.target.value })} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="action-button login-button" type="submit" disabled={enviando}>{enviando ? 'Validando…' : 'Ingresar al panel'}</button>
        </form>
        <div className="demo-credentials"><strong>Cuenta de demostración</strong><span>admin@andina.com</span><span>andina2026</span></div>
      </section>
    </main>
  );
}
