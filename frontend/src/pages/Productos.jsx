import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Edit, Trash2 } from 'lucide-react';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({ id: null, nombre: '', precio: '', stock: '', stockMinimo: '', categoria: '' });
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === 'ADMINISTRADOR';

  const cargar = () => api.get('/productos').then(res => setProductos(res.data));
  useEffect(() => { cargar(); }, []);

  const guardar = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await api.put(`/productos/${form.id}`, form);
        toast.success('Producto actualizado');
      } else {
        await api.post('/productos', form);
        toast.success('Producto creado');
      }
      setForm({ id: null, nombre: '', precio: '', stock: '', stockMinimo: '', categoria: '' });
      cargar();
    } catch (error) {
      toast.error('Error al guardar');
    }
  };

  const eliminar = async (id) => {
    if (window.confirm('¿Eliminar producto?')) {
      await api.delete(`/productos/${id}`);
      toast.success('Producto eliminado');
      cargar();
    }
  };

  return (
    <div className="container">
      <h2>Inventario de Productos</h2>
      
      {esAdmin && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>{form.id ? 'Editar Producto' : 'Agregar Producto'}</h3>
          <form onSubmit={guardar} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginTop: '15px' }}>
            
            {/* CAMPO NOMBRE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Nombre del Producto</label>
              <input className="input" placeholder="Ej: Laptop HP" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
            </div>

            {/* CAMPO PRECIO */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Precio (Bs)</label>
              <input className="input" type="number" placeholder="Ej: 2500" value={form.precio} onChange={e => setForm({...form, precio: e.target.value})} required />
            </div>

            {/* CAMPO CATEGORÍA */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Categoría</label>
              <input className="input" placeholder="Ej: Laptops" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} required />
            </div>

            {/* CAMPO STOCK ACTUAL */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Stock Actual</label>
              <input className="input" type="number" placeholder="Ej: 10" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} required />
            </div>

            {/* CAMPO STOCK MÍNIMO */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Stock Mínimo (Alerta)</label>
              <input className="input" type="number" placeholder="Ej: 3" value={form.stockMinimo} onChange={e => setForm({...form, stockMinimo: e.target.value})} required />
            </div>

            {/* BOTÓN DE GUARDAR (Alineado con los inputs) */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button className="btn" style={{ width: '100%', height: '42px' }} type="submit">
                {form.id ? 'Actualizar Producto' : 'Agregar Producto'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: '20px' }}>
        <table>
          <thead><tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Estado</th>{esAdmin && <th>Acciones</th>}</tr></thead>
          <tbody>
            {productos.map(p => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>Bs {p.precio}</td>
                <td>{p.stock}</td>
                <td>
                  {p.stock === 0 ? <span className="badge badge-danger">Agotado</span> : p.stock <= p.stockMinimo ? <span className="badge" style={{background:'#fef3c7', color:'#b45309'}}>Stock Bajo</span> : <span className="badge badge-success">OK</span>}
                </td>
                {esAdmin && (
                  <td style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-outline" onClick={() => setForm(p)} style={{ padding: '5px' }}><Edit size={16}/></button>
                    <button className="btn btn-danger" onClick={() => eliminar(p.id)} style={{ padding: '5px' }}><Trash2 size={16}/></button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}