import { NavLink } from 'react-router-dom';
import { useSesion } from '../../context/SesionContext';
import { ADMIN, VENDEDOR } from '../../utils/roles';

const opciones = [
  { to: '/panel', texto: 'Inicio del panel', roles: [ADMIN, VENDEDOR] },
  { to: '/panel/productos', texto: 'Productos', roles: [ADMIN, VENDEDOR] },
  { to: '/panel/ordenes', texto: 'Órdenes', roles: [ADMIN, VENDEDOR] },
  { to: '/panel/usuarios', texto: 'Usuarios', roles: [ADMIN] },
  { to: '/', texto: 'Ver tienda', roles: [ADMIN] },
];

// Menú vertical del panel. Al vendedor solo le aparecen productos y órdenes.
function MenuPanel() {
  const { rol } = useSesion();

  return (
    <nav className="list-group" aria-label="Menú del panel">
      {opciones
        .filter((opcion) => opcion.roles.includes(rol))
        .map((opcion) => (
          <NavLink
            key={opcion.to}
            to={opcion.to}
            end
            className={({ isActive }) => (isActive ? 'list-group-item list-group-item-action active' : 'list-group-item list-group-item-action')}
          >
            {opcion.texto}
          </NavLink>
        ))}
    </nav>
  );
}

export default MenuPanel;
