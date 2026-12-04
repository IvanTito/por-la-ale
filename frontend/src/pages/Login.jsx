import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Login() {
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(nombreUsuario, password);
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="container" style={{ marginTop: '100px', maxWidth: '400px' }}>
      <div className="card">
        <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>GestorTech</h2>
        <form onSubmit={handleSubmit}>
          <input className="input" type="text" placeholder="Nombre de usuario" value={nombreUsuario} onChange={e => setNombreUsuario(e.target.value)} required />
          <input className="input" type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="btn" style={{ width: '100%' }} type="submit">Ingresar</button>
        </form>
        <div style={{ marginTop: '15px', fontSize: '12px', textAlign: 'center', color: '#666' }}>
          <p>Admin: admin / admin123</p>
          <p>Vendedor: vendedor / vendedor123</p>
        </div>
      </div>
    </div>
  );
}