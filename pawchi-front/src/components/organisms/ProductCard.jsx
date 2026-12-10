import { useState } from 'react';
import Image from '../atoms/Image';
import Button from '../atoms/Button';
import Link from '../atoms/Link';
import Text from '../atoms/Text';
import Precio from '../molecules/Precio';
import { useCarrito } from '../../context/CarritoContext';

function ProductCard({ producto }) {
  const { agregar } = useCarrito();
  const [mensaje, setMensaje] = useState('');
  const sinStock = Number(producto.stock) <= 0;

  function agregarAlCarrito() {
    const agregado = agregar(producto);
    setMensaje(agregado ? 'Agregado al carrito.' : 'No hay más unidades disponibles.');
  }

  return (
    <article className="card h-100 tarjeta">
      <Link to={'/producto/' + producto.id}>
        <Image src={producto.imagen} alt={producto.nombre} />
      </Link>

      <div className="card-body d-flex flex-column">
        <Text tipo="h3" className="h5 card-title">{producto.nombre}</Text>
        <Text className="card-text small text-muted">{producto.descripcion}</Text>
        <Precio valor={producto.precio} />
        <div className="mt-auto d-grid gap-2">
          <Link to={'/producto/' + producto.id} className="btn btn-outline-primary btn-sm">Ver detalle</Link>
          <Button onClick={agregarAlCarrito} disabled={sinStock}>
            {sinStock ? 'Sin stock' : 'Agregar al carrito'}
          </Button>
        </div>
        {mensaje && <Text className="small mt-2 mb-0 fw-semibold">{mensaje}</Text>}
      </div>
    </article>
  );
}

export default ProductCard;
