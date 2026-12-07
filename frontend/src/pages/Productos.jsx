import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Edit, Trash2, Search } from 'lucide-react';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [form, setForm] = useState({ id: null, nombre: '', precio: '', stock: '', stockMinimo: '', categoria: '' });
  const { usuario } = useAuth();
  const esAdmin = usuario.rol === 'ADMINISTRADOR';

  const cargar = () => {
    // Si hay búsqueda, se la pasamos a la API por URL
    const url = buscar ? `/productos?buscar=${buscar}` : '/productos';
    api.get(url).then(res => setProductos(res.data));
  };

  useEffect(() => { 
    // Usamos un pequeño delay (debounce) para no saturar el servidor mientras el usuario escribe
    const delay = setTimeout(() => { cargar(); }, 300);
    return () => clearTimeout(delay);
  }, [buscar]);

  const guardar = async (e) => {
    e.preventDefault();
    
    // Validación Frontend extra (por si acaso)
    if (form.nombre.length < 2) return toast.error('El nombre es muy corto');
    if (Number(form.precio) <= 0) return toast.error('El precio debe ser mayor a 0');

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
      toast.error(error.response?.data?.error || 'Error al guardar');
    }
  };

  const eliminar = async (id) => {
    if (window.confirm('¿Eliminar producto?')) {
      await api.delete(`/productos/${id}`);
      toast.success('Producto eliminado');
      cargar();
    }
  };

  // Función para que solo acepte números en los inputs
  const handleNumberChange = (e, campo) => {
    const valor = e.target.value.replace(/[^0-9.]/g, ''); // Quita todo lo que no sea número o punto
    setForm({ ...form, [campo]: valor });
  };

  return (
    <div className="container">
      <h2>Inventario de Productos</h2>
      
      {esAdmin && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>{form.id ? 'Editar Producto' : 'Agregar Producto'}</h3>
          <form onSubmit={guardar} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginTop: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Nombre del Producto</label>
              <input className="input" placeholder="Ej: Laptop HP" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Precio (Bs)</label>
              <input className="input" type="text" placeholder="Ej: 2500" value={form.precio} onChange={(e) => handleNumberChange(e, 'precio')} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Categoría</label>
              <input className="input" placeholder="Ej: Laptops" value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Stock Actual</label>
              <input className="input" type="text" placeholder="Ej: 10" value={form.stock} onChange={(e) => handleNumberChange(e, 'stock')} required />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>Stock Mínimo (Alerta)</label>
              <input className="input" type="text" placeholder="Ej: 3" value={form.stockMinimo} onChange={(e) => handleNumberChange(e, 'stockMinimo')} required />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button className="btn" style={{ width: '100%', height: '42px' }} type="submit">
                {form.id ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: '20px' }}>
        {/* BUSCADOR */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', background: 'var(--bg)', padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--border)' }}>
          <Search size={20} color="var(--text-muted)" />
          <input 
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '15px' }}
            placeholder="Buscar producto por nombre o categoría..." 
            value={buscar} 
            onChange={e => setBuscar(e.target.value)} 
          />
        </div>

        <table>
          <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th>{esAdmin && <th>Acciones</th>}</tr></thead>
          <tbody>
            {productos.length === 0 ? (
              <tr><td colSpan={esAdmin ? 6 : 5} style={{ textAlign: 'center', padding: '20px' }}>No se encontraron productos</td></tr>
            ) : (
              productos.map(p => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}