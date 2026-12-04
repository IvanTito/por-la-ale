import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import Ventas from './pages/Ventas';
import Historial from './pages/Historial';
import Usuarios from './pages/Usuarios';
import { LogOut } from 'lucide-react';

function Layout({ children }) {
  const { usuario, logout } = useAuth();
  const location = useLocation();

  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--primary)' }}>GestorTech</h2>
          <nav className="nav-links">
            <Link to="/" style={{ color: location.pathname === '/' ? 'var(--primary)' : '' }}>Inicio</Link>
            <Link to="/productos" style={{ color: location.pathname === '/productos' ? 'var(--primary)' : '' }}>Productos</Link>
            <Link to="/ventas" style={{ color: location.pathname === '/ventas' ? 'var(--primary)' : '' }}>Vender</Link>
            <Link to="/historial" style={{ color: location.pathname === '/historial' ? 'var(--primary)' : '' }}>Historial</Link>
            {usuario.rol === 'ADMINISTRADOR' && <Link to="/usuarios" style={{ color: location.pathname === '/usuarios' ? 'var(--primary)' : '' }}>Usuarios</Link>}
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '14px', fontWeight: '600' }}>{usuario.nombreUsuario}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{usuario.rol}</p>
          </div>
          <button onClick={logout} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 12px' }}>
            <LogOut size={16}/> Salir
          </button>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/productos" element={<Layout><Productos /></Layout>} />
        <Route path="/ventas" element={<Layout><Ventas /></Layout>} />
        <Route path="/historial" element={<Layout><Historial /></Layout>} />
        <Route path="/usuarios" element={<Layout><Usuarios /></Layout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}