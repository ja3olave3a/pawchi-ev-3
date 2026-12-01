import { useNavigate } from 'react-router-dom';
import { useCarrito } from '../../context/CarritoContext';
import { useSesion } from '../../context/SesionContext';
import { ADMIN, CLIENTE, INVITADO, VENDEDOR } from '../../utils/roles';
import Button from '../atoms/Button';
import Link from '../atoms/Link';

const enlaces = [
  { to: '/', texto: 'Inicio', roles: [INVITADO, CLIENTE, ADMIN] },
  { to: '/catalogo', texto: 'Catálogo', roles: [INVITADO, CLIENTE, ADMIN] },
  { to: '/nosotros', texto: 'Nosotros', roles: [INVITADO, CLIENTE, ADMIN] },
  { to: '/panel/productos', texto: 'Productos', roles: [ADMIN, VENDEDOR] },
  { to: '/panel/ordenes', texto: 'Órdenes', roles: [ADMIN, VENDEDOR] },
  { to: '/panel/usuarios', texto: 'Usuarios', roles: [ADMIN] },
];

function Navbar() {
  const { usuario, rol, cerrarSesion } = useSesion();
  const { cantidadTotal } = useCarrito();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/" className="marca">Pawchi</Link>

      <nav className="menu">
        {enlaces
          .filter((enlace) => enlace.roles.includes(rol))
          .map((enlace) => (
            <Link key={enlace.to} to={enlace.to}>{enlace.texto}</Link>
          ))}

        {rol !== VENDEDOR && <Link to="/carrito">Carrito ({cantidadTotal})</Link>}

        {usuario ? (
          <>
            <span className="usuario">{usuario.nombre} ({rol})</span>
            <Button className="btn btn-chico" onClick={salir}>Salir</Button>
          </>
        ) : (
          <Link to="/login">Ingresar</Link>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
