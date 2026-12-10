import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import ProductGrid from '../components/organisms/ProductGrid';
import useProductos from '../hooks/useProductos';
import { coleccionesDe } from '../utils/productos';

// Muestra los productos separados por categoría (colección en el backend)
function Categorias() {
  const { productos, cargando, error } = useProductos();
  const colecciones = coleccionesDe(productos);

  return (
    <section className="page">
      <Text tipo="h1">Categorías</Text>
      <EstadoCarga cargando={cargando} error={error} />

      {colecciones.map((coleccion) => (
        <section key={coleccion.id} className="mb-5">
          <Text tipo="h2" className="h3 categoria-titulo">{coleccion.nombre}</Text>
          {coleccion.descripcion && <Text className="text-center text-muted">{coleccion.descripcion}</Text>}
          <ProductGrid productos={productos.filter((p) => p.coleccion && p.coleccion.id === coleccion.id)} />
        </section>
      ))}
    </section>
  );
}

export default Categorias;
