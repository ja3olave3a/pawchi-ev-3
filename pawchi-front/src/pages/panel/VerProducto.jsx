import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Image from '../../components/atoms/Image';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import Precio from '../../components/molecules/Precio';
import { obtenerProducto } from '../../services/productoService';

// Detalle de un producto dentro del panel (ADMIN y VENDEDOR)
function VerProducto() {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerProducto(id)
      .then((datos) => setProducto(datos))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [id]);

  return (
    <section className="page">
      <EstadoCarga cargando={cargando} error={error} />

      {producto && (
        <div className="detalle">
          <Image src={producto.imagen} alt={producto.nombre} />
          <div>
            <Text tipo="h1">{producto.nombre}</Text>
            <Text>ID: {producto.id}</Text>
            <Text>{producto.descripcion}</Text>
            <Text>Colección: {producto.coleccion ? producto.coleccion.nombre : 'Sin colección'}</Text>
            <Text>Stock: {producto.stock}</Text>
            <Precio valor={producto.precio} />
          </div>
        </div>
      )}

      <Link to="/panel/productos">Volver a productos</Link>
    </section>
  );
}

export default VerProducto;
