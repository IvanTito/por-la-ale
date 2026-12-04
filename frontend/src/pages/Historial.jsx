import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Historial() {
  const [ventas, setVentas] = useState([]);
  const { usuario } = useAuth();

  const cargar = () => api.get('/ventas').then(res => setVentas(res.data));
  useEffect(() => { cargar(); }, []);

  const anular = async (id) => {
    if (!window.confirm('¿Anular esta venta? El stock será devuelto.')) return;
    try {
      await api.put(`/ventas/${id}/anular`);
      toast.success('Venta anulada');
      cargar();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al anular');
    }
  };

  return (
    <div className="container">
      <h2>Historial de Ventas</h2>
      <div className="card" style={{ marginTop: '20px' }}>
        <table>
          <thead>
            <tr><th>ID</th><th>Fecha</th><th>Vendedor</th><th>Total</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {ventas.map(v => (
              <tr key={v.id}>
                <td>#{v.id}</td>
                <td>{new Date(v.fecha).toLocaleString()}</td>
                <td>{v.vendedor}</td>
                <td>Bs {v.total}</td>
                <td>
                  <span className={`badge ${v.estado === 'COMPLETADA' ? 'badge-success' : 'badge-danger'}`}>
                    {v.estado}
                  </span>
                </td>
                <td>
                  {v.estado === 'COMPLETADA' && (usuario.rol === 'ADMINISTRADOR' || usuario.nombreUsuario === v.vendedor) && (
                    <button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '12px' }} onClick={() => anular(v.id)}>
                      Anular Venta
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}