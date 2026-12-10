import Text from '../components/atoms/Text';
import ContactoForm from '../components/organisms/ContactoForm';

function Contacto() {
  return (
    <section className="page">
      <Text tipo="h1">Contacto</Text>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="caja-form">
            <ContactoForm />
          </div>
        </div>
        <aside className="col-lg-5">
          <div className="caja-form">
            <Text tipo="h2" className="h4">¿Dudas con tu pedido?</Text>
            <Text>Escríbenos y te respondemos dentro de 48 horas hábiles.</Text>
            <ul>
              <li>Correo: contacto@pawchi.cl</li>
              <li>Horario: lunes a viernes, 9:00 a 18:00</li>
              <li>Ubicación: Santiago, Chile</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Contacto;
