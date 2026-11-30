import { useState } from 'react';
import { mensajeError } from '../api/cliente.js';
import { PageHeading } from '../components/ui.jsx';
import { useAuth } from '../context/useAuth.js';
import { iniciales } from '../utils/formato.js';

export function Perfil() {
  const { usuario, actualizarPerfil } = useAuth();
  const [draft, setDraft] = useState({ nombre: usuario.nombre, correo: usuario.correo });
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function saveProfile(event) {
    event.preventDefault();
    setEnviando(true);
    setError('');
    try {
      const mensaje = await actualizarPerfil(draft);
      setEditing(false);
      setNotice(mensaje);
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="Cuenta" title="Perfil del usuario" description="Consulta y actualiza la información de tu cuenta." action={<span className="heading-note">Sesión protegida con JWT</span>} />
      <div className="profile-layout">
        <div className="profile-main-column">
          <article className="panel profile-panel">
            <div className="profile-card-heading">
              <div className="profile-identity"><div className="profile-avatar">{iniciales(usuario.nombre)}</div><div><p className="eyebrow">Información personal</p><h2>{usuario.nombre}</h2><span>{usuario.rol}</span></div></div>
              {!editing && <button className="profile-button profile-button-secondary" type="button" onClick={() => { setEditing(true); setNotice(''); }}>Editar perfil</button>}
            </div>
            <form className="profile-form" onSubmit={saveProfile}>
              <div className="profile-fields">
                <label className="profile-field"><span>Nombre completo</span><input name="nombre" value={draft.nombre} onChange={(e) => setDraft({ ...draft, nombre: e.target.value })} disabled={!editing} required /></label>
                <label className="profile-field"><span>Correo electrónico</span><input name="correo" type="email" value={draft.correo} onChange={(e) => setDraft({ ...draft, correo: e.target.value })} disabled={!editing} required /></label>
                <label className="profile-field"><span>Rol de cuenta</span><input value={usuario.rol} disabled readOnly /><small>El rol determina los permisos en la API.</small></label>
                <label className="profile-field"><span>Identificador</span><input value={`Usuario #${usuario.id}`} disabled readOnly /></label>
              </div>
              {editing && <div className="profile-form-actions"><button className="profile-button profile-button-secondary" type="button" onClick={() => { setDraft({ nombre: usuario.nombre, correo: usuario.correo }); setEditing(false); }}>Cancelar</button><button className="profile-button profile-button-primary" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar cambios'}</button></div>}
              {notice && <p className="profile-notice" role="status">{notice}</p>}
              {error && <p className="form-error" role="alert">{error}</p>}
            </form>
          </article>
          <article className="panel security-panel">
            <div className="panel-heading"><div><p className="eyebrow">Acceso a la cuenta</p><h2>Autenticación y seguridad</h2></div><span className="security-pending">Demo académica</span></div>
            <p className="security-description">La API valida el token en cada operación de escritura y no expone las contraseñas en sus respuestas. Las contraseñas se almacenan como hash bcrypt; una versión productiva también debe configurar HTTPS, variables secretas seguras y un mecanismo de recuperación de acceso.</p>
          </article>
        </div>
        <aside className="profile-side-column">
          <article className="panel account-panel"><p className="eyebrow">Estado de la cuenta</p><div className="account-status"><span /> Cuenta activa</div><div className="account-detail"><span>Tipo de acceso</span><strong>{usuario.rol}</strong></div><div className="account-detail"><span>Vigencia de la sesión</span><strong>8 horas</strong></div></article>
          <article className="profile-security-note"><span className="security-note-icon" aria-hidden="true">i</span><div><strong>Datos centralizados</strong><p>Los cambios de nombre y correo se guardan en la tabla usuarios de MySQL.</p></div></article>
        </aside>
      </div>
    </>
  );
}
