import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import Precio from '../../components/molecules/Precio';
import Tabla from '../../components/organisms/Tabla';
import { obtenerDetalles, obtenerVenta } from '../../services/ventaService';

// Detalle de una orden: datos de la VENTA y sus productos (DETALLE). ADMIN y VENDEDOR.
function VerOrden() {
  const { id } = useParams();
  const [venta, setVenta] = useState(null);
  const [detalles, setDetalles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        setVenta(await obtenerVenta(id));
        setDetalles(await obtenerDetalles(id));
      } catch (e) {
        setError(e.message);
      }
      setCargando(false);
    }
    cargar();
  }, [id]);

  return (
    <section className="page">
      <EstadoCarga cargando={cargando} error={error} />

      {venta && (
        <>
          <Text tipo="h1">Orden N° {venta.id}</Text>
          <Text>Fecha: {venta.fecha ? venta.fecha.slice(0, 10) : '-'}</Text>
          <Text>Cliente: {venta.usuario ? venta.usuario.nombre + ' (' + venta.usuario.email + ')' : '-'}</Text>
          <Text>Estado: {venta.estado ? venta.estado.nombre : '-'}</Text>
          <Text>Pago: {venta.metodoPago ? venta.metodoPago.nombre : '-'} · Envío: {venta.metodoEnvio ? venta.metodoEnvio.nombre : '-'}</Text>

          <Tabla titulos={['Producto', 'Cantidad', 'Precio unitario', 'Subtotal']}>
            {detalles.map((detalle) => (
              <tr key={detalle.id}>
                <td>{detalle.producto.nombre}</td>
                <td>{detalle.cantidad}</td>
                <td><Precio valor={detalle.precioUnitario} /></td>
                <td><Precio valor={detalle.precioUnitario * detalle.cantidad} /></td>
              </tr>
            ))}
          </Tabla>

          <Text tipo="h2">Total: ${Number(venta.total).toLocaleString('es-CL')}</Text>
        </>
      )}

      <Link to="/panel/ordenes">Volver a órdenes</Link>
    </section>
  );
}

export default VerOrden;
