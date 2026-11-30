import axios from 'axios';

// Una única instancia concentra la URL, los encabezados y el manejo de errores.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('andina_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('andina_token');
      localStorage.removeItem('andina_usuario');
    }
    return Promise.reject(error);
  },
);

export function mensajeError(error) {
  if (error.code === 'ECONNABORTED') return 'La API tardó demasiado en responder. Inténtalo de nuevo.';
  return error.response?.data?.mensaje || 'No fue posible comunicarse con la API. Verifica que el backend esté activo.';
}
