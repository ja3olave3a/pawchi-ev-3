import { useState } from 'react';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';

// Video de presentación. Pega aquí el enlace "embed" de YouTube (Compartir > Insertar).
const VIDEO_URL = 'https://www.youtube.com/embed/REEMPLAZAR';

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

const equipo = [
  { nombre: 'Javier Olave', rol: 'Frontend (React)' },
  { nombre: 'Bryan Verdugo', rol: 'Backend (Spring Boot)' },
  { nombre: 'Sebastián Muñoz', rol: 'Fullstack' },
];

function Nosotros() {
  const [abierta, setAbierta] = useState(null);

  function mostrar(posicion) {
    setAbierta(abierta === posicion ? null : posicion);
  }

  return (
    <section className="page">
      <Text tipo="h1">Sobre Pawchi</Text>
      <Text className="lead text-center">
        Pawchi Blind Boxes es una tienda de cajas sorpresa de perritos para coleccionar.
        Cada serie trae figuras distintas y algunas son difíciles de conseguir.
      </Text>

      <div className="row justify-content-center my-4">
        <div className="col-lg-8">
          <div className="ratio ratio-16x9 rounded overflow-hidden">
            <iframe src={VIDEO_URL} title="Video de presentación de Pawchi" allowFullScreen></iframe>
          </div>
        </div>
      </div>

      <Text tipo="h2">¿Cómo funciona?</Text>
      <div className="row g-3 mb-4">
        {pasos.map((paso) => (
          <div key={paso.numero} className="col-12 col-md-4">
            <div className="paso h-100">
              <span className="paso-numero">{paso.numero}</span>
              <Text tipo="h3" className="h5 mt-2">{paso.titulo}</Text>
              <Text className="mb-0">{paso.texto}</Text>
            </div>
          </div>
        ))}
      </div>

      <Text tipo="h2">Preguntas frecuentes</Text>
      <div className="accordion mb-4">
        {preguntas.map((item, posicion) => (
          <div key={item.pregunta} className="accordion-item">
            <h3 className="accordion-header">
              <button
                className={abierta === posicion ? 'accordion-button' : 'accordion-button collapsed'}
                onClick={() => mostrar(posicion)}
                aria-expanded={abierta === posicion}
              >
                {item.pregunta}
              </button>
            </h3>
            {abierta === posicion && <div className="accordion-body">{item.respuesta}</div>}
          </div>
        ))}
      </div>

      <Text tipo="h2">El equipo</Text>
      <div className="row g-3 mb-4">
        {equipo.map((persona) => (
          <div key={persona.nombre} className="col-12 col-md-4">
            <div className="paso text-center h-100">
              <Text tipo="h3" className="h5">{persona.nombre}</Text>
              <Text className="mb-0 text-muted">{persona.rol}</Text>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link>
      </div>
    </section>
  );
}

export default Nosotros;
