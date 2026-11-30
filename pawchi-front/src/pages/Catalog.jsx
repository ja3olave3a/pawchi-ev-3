import { useEffect, useState } from 'react';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import ProductGrid from '../components/organisms/ProductGrid';
import { obtenerProductos } from '../services/productoService';

function Catalog() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerProductos()
      .then((datos) => setProductos(datos))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section className="page">
      <Text tipo="h1">Catálogo</Text>
      <EstadoCarga cargando={cargando} error={error} />
      <ProductGrid productos={productos} />
    </section>
  );
}

export default Catalog;
