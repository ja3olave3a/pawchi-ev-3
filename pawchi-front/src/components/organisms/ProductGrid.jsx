import ProductCard from './ProductCard';

// Grilla responsiva de Bootstrap: 1 columna en celular, 2 en tablet, 3-4 en escritorio
function ProductGrid({ productos }) {
  return (
    <section className="row g-4 justify-content-center">
      {productos.map((producto) => (
        <div key={producto.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
          <ProductCard producto={producto} />
        </div>
      ))}
    </section>
  );
}

export default ProductGrid;
