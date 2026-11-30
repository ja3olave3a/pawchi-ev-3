import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import LoginForm from '../components/organisms/LoginForm';

function Login() {
  return (
    <section className="page">
      <Text tipo="h1">Ingresar</Text>
      <LoginForm />
      <Text>¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></Text>
    </section>
  );
}

export default Login;
