import { useEffect, useState } from 'react';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import { useSesion } from '../../context/SesionContext';
import { obtenerProductos } from '../../services/productoService';
import { obtenerUsuarios } from '../../services/usuarioService';
import { obtenerVentas } from '../../services/ventaService';
import { ADMIN } from '../../utils/roles';

const STOCK_CRITICO = 5;

// Inicio del panel: un pequeño reporte con totales
function Dashboard() {
  const { usuario, rol } = useSesion();
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        setProductos(await obtenerProductos());
        setVentas(await obtenerVentas());
        if (rol === ADMIN) setUsuarios(await obtenerUsuarios());
      } catch (e) {
        setError(e.message);
      }
      setCargando(false);
    }
    cargar();
  }, [rol]);

  const totalVendido = ventas.reduce((suma, venta) => suma + Number(venta.total || 0), 0);
  const criticos = productos.filter((p) => Number(p.stock) <= STOCK_CRITICO);

  const tarjetas = [
    { titulo: 'Productos', valor: productos.length, to: '/panel/productos' },
    { titulo: 'Órdenes', valor: ventas.length, to: '/panel/ordenes' },
    { titulo: 'Total vendido', valor: '$' + totalVendido.toLocaleString('es-CL'), to: '/panel/ordenes' },
  ];
  if (rol === ADMIN) tarjetas.push({ titulo: 'Usuarios', valor: usuarios.length, to: '/panel/usuarios' });

  return (
    <section>
      <Text tipo="h1" className="h2">Hola, {usuario.nombre}</Text>
      <Text className="text-muted">Resumen de la tienda ({rol}).</Text>
      <EstadoCarga cargando={cargando} error={error} />

      {!cargando && (
        <>
          <div className="row g-3 mb-4">
            {tarjetas.map((tarjeta) => (
              <div key={tarjeta.titulo} className="col-6 col-lg-3">
                <Link to={tarjeta.to} className="card text-decoration-none h-100 tarjeta">
                  <div className="card-body text-center">
                    <p className="text-muted mb-1">{tarjeta.titulo}</p>
                    <p className="fs-3 fw-bold mb-0">{tarjeta.valor}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {criticos.length > 0 && (
            <div className="alert alert-warning">
              <strong>Stock crítico (≤ {STOCK_CRITICO}):</strong>{' '}
              {criticos.map((p) => p.nombre + ' (' + p.stock + ')').join(', ')}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Dashboard;
