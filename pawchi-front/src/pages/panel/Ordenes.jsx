import { useEffect, useState } from 'react';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import Precio from '../../components/molecules/Precio';
import Tabla from '../../components/organisms/Tabla';
import { obtenerVentas } from '../../services/ventaService';

// Lista de órdenes (VENTA en el backend). ADMIN y VENDEDOR.
function Ordenes() {
  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerVentas()
      .then((datos) => setVentas(datos))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section>
      <Text tipo="h1" className="h2">Órdenes</Text>
      <EstadoCarga cargando={cargando} error={error} />

      <Tabla titulos={['N°', 'Fecha', 'Cliente', 'Estado', 'Total', '']}>
        {ventas.map((venta) => (
          <tr key={venta.id}>
            <td>{venta.id}</td>
            <td>{venta.fecha ? venta.fecha.slice(0, 10) : '-'}</td>
            <td>{venta.usuario ? venta.usuario.nombre : '-'}</td>
            <td>{venta.estado ? venta.estado.nombre : '-'}</td>
            <td><Precio valor={venta.total} /></td>
            <td><Link to={'/panel/ordenes/' + venta.id} className="btn btn-outline-primary btn-sm">Ver detalle</Link></td>
          </tr>
        ))}
      </Tabla>
    </section>
  );
}

export default Ordenes;
