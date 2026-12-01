import Button from '../components/atoms/Button';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import ProductGrid from '../components/organisms/ProductGrid';
import useProductos from '../hooks/useProductos';

function Catalog() {
  const { productos, cargando, error, reintentar } = useProductos();

  return (
    <section className="page">
      <Text tipo="h1">Catálogo</Text>
      <EstadoCarga cargando={cargando} error={error} />
      {!cargando && error && (
        <div>
          <Button onClick={reintentar}>Reintentar</Button>
        </div>
      )}
      {!cargando && !error && productos.length === 0 && (
        <Text>Aún no hay productos disponibles.</Text>
      )}
      {!cargando && !error && productos.length > 0 && (
        <ProductGrid productos={productos} />
      )}
    </section>
  );
}

export default Catalog;
