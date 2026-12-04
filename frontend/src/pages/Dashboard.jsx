import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { usuario } = useAuth();
  const [stats, setStats] = useState({ ventasHoy: 0, cantidadHoy: 0, stockBajo: 0, desglose: [] });

  useEffect(() => {
    api.get('/ventas/resumen').then(res => setStats(res.data)).catch(console.error);
  }, []);

  return (
    <div className="container">
      <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Hola, {usuario?.nombreUsuario}</h1>
      
      <div className="grid-stats">
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--primary)' }}><DollarSign size={24}/> <span className="stat-title">Ventas de Hoy</span></div>
          <span className="stat-value">Bs {stats.ventasHoy}</span>
          <span className="stat-title">{stats.cantidadHoy} transacciones</span>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--danger)' }}><AlertTriangle size={24}/> <span className="stat-title">Stock Bajo</span></div>
          <span className="stat-value">{stats.stockBajo}</span>
          <span className="stat-title">Productos por reponer</span>
        </div>
      </div>

      {usuario.rol === 'ADMINISTRADOR' && stats.desglose.length > 0 && (
        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><TrendingUp size={20}/> Ventas Totales por Vendedor</h3>
          <table>
            <thead><tr><th>Vendedor</th><th>Total Recaudado</th></tr></thead>
            <tbody>
              {stats.desglose.map((d, i) => (
                <tr key={i}><td>{d.nombreUsuario}</td><td>Bs {d.total}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}