import Link from '../atoms/Link';
import Text from '../atoms/Text';

function Hero({ titulo, texto, textoBoton, to }) {
  return (
    <section className="hero text-center">
      <Text tipo="h1" className="display-5 fw-bold">{titulo}</Text>
      <Text className="lead">{texto}</Text>
      <Link to={to} className="btn btn-primary btn-lg">{textoBoton}</Link>
    </section>
  );
}

export default Hero;
