import { useEffect, useState } from 'react';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import Hero from '../components/organisms/Hero';
import ProductGrid from '../components/organisms/ProductGrid';
import { obtenerProductos } from '../services/productoService';

function Home() {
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
    <>
      <Hero
        titulo="Cajas sorpresa de perritos para coleccionar"
        texto="Elige una serie, abre la caja y descubre cuál te tocó."
        textoBoton="Ver catálogo"
        to="/catalogo"
      />

      <section className="page">
        <Text tipo="h2">Destacados</Text>
        <EstadoCarga cargando={cargando} error={error} />
        <ProductGrid productos={productos.slice(0, 3)} />
      </section>
    </>
  );
}

export default Home;
