import Button from '../components/atoms/Button';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import Hero from '../components/organisms/Hero';
import ProductGrid from '../components/organisms/ProductGrid';
import useProductos from '../hooks/useProductos';

function Home() {
  const { productos, cargando, error, reintentar } = useProductos();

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
        {!cargando && error && (
          <div role="alert">
            <Button onClick={reintentar}>Reintentar</Button>
          </div>
        )}
        {!cargando && !error && productos.length === 0 && (
          <Text>Aún no hay productos destacados.</Text>
        )}
        {!cargando && !error && productos.length > 0 && (
          <ProductGrid productos={productos.slice(0, 3)} />
        )}
      </section>
    </>
  );
}

export default Home;
