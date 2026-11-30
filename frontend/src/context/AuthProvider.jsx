import { useEffect, useState } from 'react';
import { api } from '../api/cliente.js';
import { AuthContext } from './authContext.js';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('andina_token'));
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('andina_usuario'));
    } catch {
      return null;
    }
  });
  const [validando, setValidando] = useState(Boolean(localStorage.getItem('andina_token')));

  useEffect(() => {
    let activo = true;
    async function validarSesion() {
      if (!token) return setValidando(false);
      try {
        const { data } = await api.get('/auth/perfil');
        if (activo) setUsuario(data.usuario);
      } catch {
        if (activo) {
          setToken(null);
          setUsuario(null);
          localStorage.removeItem('andina_token');
          localStorage.removeItem('andina_usuario');
        }
      } finally {
        if (activo) setValidando(false);
      }
    }
    validarSesion();
    return () => { activo = false; };
  }, [token]);

  function guardarSesion(nuevoToken, nuevoUsuario) {
    localStorage.setItem('andina_token', nuevoToken);
    localStorage.setItem('andina_usuario', JSON.stringify(nuevoUsuario));
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  }

  async function login(credenciales) {
    const { data } = await api.post('/auth/login', credenciales);
    guardarSesion(data.token, data.usuario);
  }

  function logout() {
    localStorage.removeItem('andina_token');
    localStorage.removeItem('andina_usuario');
    setToken(null);
    setUsuario(null);
  }

  async function actualizarPerfil(datos) {
    const { data } = await api.put('/auth/perfil', datos);
    guardarSesion(data.token, data.usuario);
    return data.mensaje;
  }

  const valor = { token, usuario, validando, login, logout, actualizarPerfil };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
