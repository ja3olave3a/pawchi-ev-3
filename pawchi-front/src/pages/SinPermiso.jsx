import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import { useSesion } from '../context/SesionContext';
import { paginaInicio } from '../utils/roles';

function SinPermiso() {
  const { rol } = useSesion();

  return (
    <section className="page text-center">
      <Text tipo="h1">Sin permiso</Text>
      <Text>Tu usuario no tiene acceso a esta página.</Text>
      <Link to={paginaInicio(rol)} className="btn btn-primary">Volver</Link>
    </section>
  );
}

export default SinPermiso;
