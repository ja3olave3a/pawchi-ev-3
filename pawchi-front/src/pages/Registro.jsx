import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import RegistroForm from '../components/organisms/RegistroForm';

function Registro() {
  return (
    <section className="page">
      <Text tipo="h1">Crear cuenta</Text>
      <RegistroForm />
      <Text>¿Ya tienes cuenta? <Link to="/login">Ingresa aquí</Link></Text>
    </section>
  );
}

export default Registro;
