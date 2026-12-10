import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Button from '../components/atoms/Button';
import Image from '../components/atoms/Image';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import Precio from '../components/molecules/Precio';
import { useCarrito } from '../context/CarritoContext';
import { obtenerProducto } from '../services/productoService';

function DetalleProducto() {
  const { id } = useParams();
  const { agregar } = useCarrito();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    obtenerProducto(id)
      .then((datos) => setProducto(datos))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id]);

  function agregarAlCarrito() {
    agregar(producto);
    setMensaje('Producto agregado al carrito.');
  }

  return (
    <section className="page">
      <EstadoCarga cargando={cargando} error={error} />

      {producto && (
        <div className="detalle">
          <Image src={producto.imagen} alt={producto.nombre} />
          <div>
            <Text tipo="h1">{producto.nombre}</Text>
            <Text>{producto.descripcion}</Text>
            {producto.coleccion && <Text>Colección: {producto.coleccion.nombre}</Text>}
            <Precio valor={producto.precio} />

            {producto.stock > 0 ? (
              <Button onClick={agregarAlCarrito}>Agregar al carrito</Button>
            ) : (
              <div className="alert alert-warning">Sin stock</div>
            )}
            {mensaje && <div className="alert alert-success mt-3">{mensaje}</div>}
            <Link to="/catalogo" className="btn btn-outline-primary mt-2">Volver al catálogo</Link>
          </div>
        </div>
      )}
    </section>
  );
}

export default DetalleProducto;
