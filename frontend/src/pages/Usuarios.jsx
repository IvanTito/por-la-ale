import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Edit } from 'lucide-react';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({ id: null, nombreUsuario: '', password: '', rol: 'VENDEDOR' });

  const cargar = () => api.get('/auth/usuarios').then(res => setUsuarios(res.data));
  useEffect(() => { cargar(); }, []);

  const guardar = async (e) => {
    e.preventDefault();

    // VALIDACIONES ESTRICTAS
    if (form.nombreUsuario.includes(' ')) return toast.error('El nombre de usuario no puede tener espacios');
    if (!form.id && form.password.length < 4) return toast.error('La contraseña debe tener al menos 4 caracteres');
    if (form.id && form.password && form.password.length < 4) return toast.error('La nueva contraseña es muy corta');

    try {
      if (form.id) {
        await api.put(`/auth/usuarios/${form.id}`, form);
        toast.success('Usuario actualizado');
      } else {
        await api.post('/auth/registro', form);
        toast.success('Usuario creado');
      }
      setForm({ id: null, nombreUsuario: '', password: '', rol: 'VENDEDOR' });
      cargar();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al guardar');
    }
  };

  const cambiarEstado = async (id) => {
    if(!window.confirm('¿Seguro que querés cambiar el acceso a este usuario?')) return;
    try {
      await api.put(`/auth/usuarios/${id}/estado`);
      toast.success('Estado actualizado');
      cargar();
    } catch (error) {
      toast.error('Error al cambiar estado');
    }
  };

  const prepararEdicion = (user) => {
    setForm({ id: user.id, nombreUsuario: user.nombreUsuario, password: '', rol: user.rol });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container">
      <h2>Gestión de Usuarios</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        
        <div className="card">
          <h3>{form.id ? 'Editar Usuario' : 'Crear Nuevo Usuario'}</h3>
          <form onSubmit={guardar} style={{ marginTop: '15px' }}>
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Nombre de Usuario (Login)</label>
            <input className="input" placeholder="Ej: juan_perez" value={form.nombreUsuario} onChange={e => setForm({...form, nombreUsuario: e.target.value})} required />
            
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Contraseña {form.id && <span style={{fontWeight: 'normal', color: 'var(--primary)'}}>(dejar en blanco para no cambiar)</span>}
            </label>
            <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required={!form.id} />
            
            <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Rol del Usuario</label>
            <select className="input" value={form.rol} onChange={e => setForm({...form, rol: e.target.value})}>
              <option value="VENDEDOR">Vendedor</option>
              <option value="ADMINISTRADOR">Administrador</option>
            </select>

            <button className="btn" style={{ width: '100%', marginTop: '10px' }} type="submit">
              {form.id ? 'Guardar Cambios' : 'Registrar Usuario'}
            </button>
            
            {form.id && (
              <button className="btn btn-outline" style={{ width: '100%', marginTop: '10px' }} onClick={() => setForm({ id: null, nombreUsuario: '', password: '', rol: 'VENDEDOR' })}>
                Cancelar Edición
              </button>
            )}
          </form>
        </div>

        <div className="card">
          <h3>Usuarios del Sistema</h3>
          <table>
            <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.id}>
                  <td>{u.nombreUsuario}</td>
                  <td><span className={`badge ${u.rol === 'ADMINISTRADOR' ? 'badge-success' : 'badge-danger'}`}>{u.rol}</span></td>
                  <td>
                    {u.activo ? <span className="badge badge-success">Activo</span> : <span className="badge badge-danger">Inactivo</span>}
                  </td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-outline" onClick={() => prepararEdicion(u)} style={{ padding: '5px' }} title="Editar usuario">
                      <Edit size={16}/>
                    </button>
                    <button className={`btn ${u.activo ? 'btn-danger' : 'btn-outline'}`} style={{ padding: '5px 10px', fontSize: '12px' }} onClick={() => cambiarEstado(u.id)}>
                      {u.activo ? 'Inhabilitar' : 'Habilitar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}