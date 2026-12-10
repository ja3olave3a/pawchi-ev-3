import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import LoginForm from '../components/organisms/LoginForm';

function Login() {
  return (
    <section className="page">
      <div className="caja-form caja-chica">
        <Text tipo="h1">Pawchi</Text>
        <Text className="text-center text-muted">Ingresa con tu cuenta</Text>
        <LoginForm />
        <Text className="mt-3 text-center">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></Text>
      </div>
    </section>
  );
}

export default Login;
