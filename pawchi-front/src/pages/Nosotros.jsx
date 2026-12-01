import { useState } from 'react';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';

const pasos = [
  { numero: 1, titulo: 'Elige una serie', texto: 'Mira el catálogo y escoge la colección que más te guste.' },
  { numero: 2, titulo: 'Compra tu caja', texto: 'Agrégala al carrito y finaliza la compra con tu cuenta.' },
  { numero: 3, titulo: 'Descubre cuál te tocó', texto: 'Abre la caja: el perrito de adentro es una sorpresa.' },
];

const preguntas = [
  { pregunta: '¿Qué es una blind box?', respuesta: 'Es una caja sorpresa: no sabes qué figura viene adentro hasta abrirla.' },
  { pregunta: '¿Necesito una cuenta para comprar?', respuesta: 'Puedes ver el catálogo sin cuenta, pero para comprar debes registrarte o ingresar.' },
  { pregunta: '¿Cómo puedo pagar?', respuesta: 'Al finalizar la compra eliges un método de pago y uno de envío.' },
  { pregunta: '¿Puedo ver mis compras?', respuesta: 'Las órdenes quedan registradas y las revisa el equipo desde el panel.' },
];

function Nosotros() {
  const [abierta, setAbierta] = useState(null);

  function mostrar(posicion) {
    setAbierta(abierta === posicion ? null : posicion);
  }

  return (
    <section className="page">
      <Text tipo="h1">Sobre Pawchi</Text>
      <Text>
        Pawchi Blind Boxes es una tienda de cajas sorpresa de perritos para coleccionar.
        Cada serie trae figuras distintas y algunas son difíciles de conseguir.
      </Text>

      <Text tipo="h2">¿Cómo funciona?</Text>
      <div className="pasos">
        {pasos.map((paso) => (
          <div key={paso.numero} className="paso">
            <span className="paso-numero">{paso.numero}</span>
            <Text tipo="h3">{paso.titulo}</Text>
            <Text>{paso.texto}</Text>
          </div>
        ))}
      </div>

      <Text tipo="h2">Preguntas frecuentes</Text>
      <div className="preguntas">
        {preguntas.map((item, posicion) => (
          <div key={item.pregunta} className="pregunta">
            <button className="pregunta-boton" onClick={() => mostrar(posicion)} aria-expanded={abierta === posicion}>
              {item.pregunta}
              <span>{abierta === posicion ? '−' : '+'}</span>
            </button>
            {abierta === posicion && <Text className="pregunta-respuesta">{item.respuesta}</Text>}
          </div>
        ))}
      </div>

      <Text tipo="h2">El equipo</Text>
      <Text>Javier Olave (frontend), Bryan Verdugo (backend) y Sebastián Muñoz (fullstack).</Text>

      <Link to="/catalogo" className="btn">Ver catálogo</Link>
    </section>
  );
}

export default Nosotros;
