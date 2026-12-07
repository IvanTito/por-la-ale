import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ShoppingCart, Plus, Minus, Trash2, Search } from 'lucide-react';

export default function Ventas() {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [buscar, setBuscar] = useState('');

  // Cargar catálogo (con filtro de búsqueda)
  useEffect(() => {
    const delay = setTimeout(() => {
      const url = buscar ? `/productos?buscar=${buscar}` : '/productos';
      api.get(url).then(res => setProductos(res.data));
    }, 300);
    return () => clearTimeout(delay);
  }, [buscar]);

  const agregar = (prod) => {
    const existe = carrito.find(i => i.productoId === prod.id);
    if (existe) {
      if (existe.cantidad >= prod.stock) return toast.error('No hay más stock');
      setCarrito(carrito.map(i => i.productoId === prod.id ? { ...i, cantidad: i.cantidad + 1 } : i));
    } else {
      if (prod.stock === 0) return toast.error('Producto agotado');
      setCarrito([...carrito, { productoId: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: 1, stockMax: prod.stock }]);
    }
  };

  const restar = (prod) => {
    const existe = carrito.find(i => i.productoId === prod.productoId);
    if (existe.cantidad > 1) {
      setCarrito(carrito.map(i => i.productoId === prod.productoId ? { ...i, cantidad: i.cantidad - 1 } : i));
    } else {
      eliminar(prod.productoId);
    }
  };

  const eliminar = (id) => setCarrito(carrito.filter(i => i.productoId !== id));

  const confirmarVenta = async () => {
    if (carrito.length === 0) return toast.error('El carrito está vacío');
    try {
      await api.post('/ventas', { items: carrito.map(c => ({ productoId: c.productoId, cantidad: c.cantidad })) });
      toast.success('Venta registrada con éxito');
      setCarrito([]);
      // Recargamos productos para actualizar el stock visualmente
      const url = buscar ? `/productos?buscar=${buscar}` : '/productos';
      api.get(url).then(res => setProductos(res.data));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al vender');
    }
  };

  const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

  return (
    <div className="container">
      <h2 style={{ marginBottom: '20px' }}>Punto de Venta</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '20px' }}>
        
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3>Catálogo</h3>
            {/* BUSCADOR EN VENTAS */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', width: '250px' }}>
              <Search size={16} color="var(--text-muted)" />
              <input 
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px' }}
                placeholder="Buscar producto..." 
                value={buscar} 
                onChange={e => setBuscar(e.target.value)} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            {productos.length === 0 ? (
               <p style={{ color: 'var(--text-muted)' }}>No se encontraron productos.</p>
            ) : productos.map(p => (
              <div key={p.id} style={{ border: '1px solid var(--border)', padding: '15px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <h4 style={{ fontSize: '16px' }}>{p.nombre}</h4>
                  <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Bs {p.precio} | Stock: {p.stock}</span>
                </div>
                <button className="btn btn-outline" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '5px' }} onClick={() => agregar(p)} disabled={p.stock === 0}>
                  <Plus size={16}/> Agregar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CARRITO (Se queda igual) */}
        <div className="card" style={{ height: 'fit-content', position: 'sticky', top: '20px' }}>
          <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}><ShoppingCart size={20}/> Carrito</h3>
          {carrito.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', margin: '30px 0' }}>No hay productos</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {carrito.map(c => (
                <div key={c.productoId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: '500' }}>{c.nombre}</p>
                    <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{c.cantidad} x Bs {c.precio}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '15px' }}>
                    <button onClick={() => restar(c)} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', padding: '4px' }}><Minus size={14}/></button>
                    <span style={{ fontSize: '14px', width: '15px', textAlign: 'center' }}>{c.cantidad}</span>
                    <button onClick={() => agregar({ id: c.productoId, nombre: c.nombre, precio: c.precio, stock: c.stockMax })} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', padding: '4px' }}><Plus size={14}/></button>
                  </div>
                  <button onClick={() => eliminar(c.productoId)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={18}/></button>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '18px', fontWeight: 'bold' }}>
                <span>Total:</span>
                <span>Bs {total}</span>
              </div>
              <button className="btn" style={{ width: '100%', padding: '15px' }} onClick={confirmarVenta}>Confirmar Venta</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}