import Button from '../components/atoms/Button';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import Hero from '../components/organisms/Hero';
import ProductGrid from '../components/organisms/ProductGrid';
import useProductos from '../hooks/useProductos';

const beneficios = [
  { titulo: 'Sorpresa en cada caja', texto: 'Nunca sabes qué perrito te va a tocar hasta abrirla.' },
  { titulo: 'Series para coleccionar', texto: 'Cada colección tiene figuras distintas y algunas son raras.' },
  { titulo: 'Compra simple', texto: 'Elige tu caja, agrégala al carrito y finaliza en pocos pasos.' },
];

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

      <section className="page">
        <Text tipo="h2">¿Por qué Pawchi?</Text>
        <div className="row g-3">
          {beneficios.map((beneficio) => (
            <div key={beneficio.titulo} className="col-12 col-md-4">
              <div className="beneficio h-100">
                <Text tipo="h3" className="h5">{beneficio.titulo}</Text>
                <Text>{beneficio.texto}</Text>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="banner">
        <Text tipo="h2">¿Listo para abrir tu primera caja?</Text>
        <Text>Descubre las series disponibles y arma tu colección.</Text>
        <Link to="/catalogo" className="btn btn-light btn-lg">Ir al catálogo</Link>
      </section>
    </>
  );
}

export default Home;
