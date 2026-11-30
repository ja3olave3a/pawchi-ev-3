import { Navigate } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { INVITADO } from '../utils/roles';

function RutaProtegida({ roles, children }) {
  const { rol } = useSesion();

  if (roles.includes(rol)) {
    return children;
  }

  if (rol === INVITADO) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/sin-permiso" replace />;
}

export default RutaProtegida;
