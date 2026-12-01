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
    <article className="card">
      <Link to={'/producto/' + producto.id}>
        <Image src={producto.imagen} alt={producto.nombre} />
      </Link>

      <div className="card-cuerpo">
        <Text tipo="h3">{producto.nombre}</Text>
        <Text>{producto.descripcion}</Text>
        <Precio valor={producto.precio} />
        <Link to={'/producto/' + producto.id}>Ver detalle</Link>
        <Button onClick={agregarAlCarrito} disabled={sinStock}>
          {sinStock ? 'Sin stock' : 'Agregar al carrito'}
        </Button>
        <Text className="mensaje">{mensaje}</Text>
      </div>
    </article>
  );
}

export default ProductCard;
