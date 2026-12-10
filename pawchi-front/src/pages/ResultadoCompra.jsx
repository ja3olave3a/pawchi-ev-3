import { useLocation } from 'react-router-dom';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import Precio from '../components/molecules/Precio';

// Se usa para /compra/exitosa (exito = true) y /compra/error (exito = false)
function ResultadoCompra({ exito }) {
  const { state } = useLocation();
  const resumen = state || { items: [], total: 0 };

  return (
    <section className="page">
      <div className={exito ? 'alert alert-success text-center' : 'alert alert-danger text-center'}>
        <Text tipo="h1" className="h3">{exito ? '¡Compra realizada con éxito!' : 'No se pudo realizar el pago'}</Text>
        {exito && resumen.venta && <Text className="mb-0">Tu número de orden es <strong>{resumen.venta.id}</strong>.</Text>}
        {!exito && <Text className="mb-0">{resumen.mensaje || 'Intenta nuevamente en unos minutos.'}</Text>}
      </div>

      {resumen.items.length > 0 && (
        <div className="caja-form">
          <Text tipo="h2" className="h5">Resumen de la compra</Text>
          <ul className="list-group mb-3">
            {resumen.items.map((item) => (
              <li key={item.id} className="list-group-item d-flex justify-content-between">
                <span>{item.nombre} x {item.cantidad}</span>
                <Precio valor={item.precio * item.cantidad} />
              </li>
            ))}
          </ul>
          {resumen.direccion && <Text>Envío a: {resumen.direccion}</Text>}
          <Text tipo="h3" className="h5 text-end">Total: ${Number(resumen.total).toLocaleString('es-CL')}</Text>
        </div>
      )}

      <div className="text-center mt-4 d-flex justify-content-center gap-2">
        {!exito && <Link to="/carrito" className="btn btn-primary">Volver al carrito</Link>}
        <Link to="/catalogo" className="btn btn-outline-primary">Seguir comprando</Link>
      </div>
    </section>
  );
}

export default ResultadoCompra;
