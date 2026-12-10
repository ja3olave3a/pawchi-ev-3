import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCarrito } from '../../context/CarritoContext';
import { useSesion } from '../../context/SesionContext';
import { ADMIN, CLIENTE, INVITADO, VENDEDOR } from '../../utils/roles';
import Button from '../atoms/Button';
import Link from '../atoms/Link';

const tienda = [INVITADO, CLIENTE, ADMIN];

const enlaces = [
  { to: '/', texto: 'Inicio', roles: tienda },
  { to: '/catalogo', texto: 'Catálogo', roles: tienda },
  { to: '/categorias', texto: 'Categorías', roles: tienda },
  { to: '/blog', texto: 'Blog', roles: tienda },
  { to: '/nosotros', texto: 'Nosotros', roles: tienda },
  { to: '/contacto', texto: 'Contacto', roles: tienda },
  { to: '/panel', texto: 'Panel', roles: [ADMIN, VENDEDOR] },
];

// Barra de navegación de Bootstrap. En celular se abre y cierra con el botón ☰ (estado "abierto").
function Navbar() {
  const { usuario, rol, cerrarSesion } = useSesion();
  const { cantidadTotal } = useCarrito();
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    setAbierto(false);
    navigate('/login');
  }

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-dark barra">
        <div className="container">
          <Link to="/" className="navbar-brand fw-bold fs-3">Pawchi</Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-label="Abrir menú"
            aria-expanded={abierto}
            onClick={() => setAbierto(!abierto)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={abierto ? 'collapse navbar-collapse show' : 'collapse navbar-collapse'}>
            <ul className="navbar-nav me-auto">
              {enlaces
                .filter((enlace) => enlace.roles.includes(rol))
                .map((enlace) => (
                  <li key={enlace.to} className="nav-item" onClick={() => setAbierto(false)}>
                    <Link to={enlace.to} className="nav-link">{enlace.texto}</Link>
                  </li>
                ))}
            </ul>

            <div className="d-flex flex-wrap align-items-center gap-2">
              {rol !== VENDEDOR && (
                <Link to="/carrito" className="btn btn-light btn-sm">Carrito ({cantidadTotal})</Link>
              )}

              {usuario ? (
                <>
                  <span className="text-white small">{usuario.nombre} ({rol})</span>
                  <Button className="btn btn-outline-light btn-sm" onClick={salir}>Salir</Button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline-light btn-sm">Ingresar</Link>
                  <Link to="/registro" className="btn btn-warning btn-sm">Registrarse</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
