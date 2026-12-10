import Link from '../atoms/Link';

// Footer informativo con enlaces, contacto y horario
function Footer() {
  return (
    <footer className="pie mt-5">
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <h2 className="h5">Pawchi Blind Boxes</h2>
            <p className="mb-0">Cajas sorpresa de perritos para coleccionar. Cada caja trae una figura distinta.</p>
          </div>
          <nav className="col-6 col-md-4" aria-label="Enlaces del pie de página">
            <h2 className="h5">Enlaces</h2>
            <ul className="list-unstyled mb-0">
              <li><Link to="/catalogo">Catálogo</Link></li>
              <li><Link to="/categorias">Categorías</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </nav>
          <address className="col-6 col-md-4 mb-0">
            <h2 className="h5">Contacto</h2>
            <p className="mb-1">contacto@pawchi.cl</p>
            <p className="mb-1">Santiago, Chile</p>
            <p className="mb-0">Lunes a viernes, 9:00 a 18:00</p>
          </address>
        </div>
        <p className="text-center small mt-4 mb-0">© 2026 Pawchi Blind Boxes. Proyecto Desarrollo Fullstack II.</p>
      </div>
    </footer>
  );
}

export default Footer;
