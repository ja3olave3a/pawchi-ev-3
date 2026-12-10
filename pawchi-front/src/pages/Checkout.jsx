import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/atoms/Button';
import Text from '../components/atoms/Text';
import FormField from '../components/molecules/FormField';
import Precio from '../components/molecules/Precio';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';
import { comunas, regiones } from '../data/regiones';
import { crearVenta, obtenerMetodosEnvio, obtenerMetodosPago } from '../services/ventaService';
import { sinErrores, validarTexto } from '../utils/validacion';

function revisar(campo, valor) {
  if (campo === 'direccion') return validarTexto(valor, 'La dirección', 300);
  if (campo === 'region') return valor === '' ? 'Selecciona una región.' : '';
  if (campo === 'comuna') return valor === '' ? 'Selecciona una comuna.' : '';
  if (campo === 'pago') return valor === '' ? 'Elige el método de pago.' : '';
  if (campo === 'envio') return valor === '' ? 'Elige el método de envío.' : '';
  return '';
}

// Paso de pago: dirección de envío, método de pago y de envío. Los datos del usuario se completan solos.
function Checkout() {
  const { items, total, vaciar } = useCarrito();
  const { usuario } = useSesion();
  const navigate = useNavigate();
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodosEnvio, setMetodosEnvio] = useState([]);
  const [datos, setDatos] = useState({ direccion: '', region: '', comuna: '', pago: '', envio: '' });
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    obtenerMetodosPago().then(setMetodosPago).catch(() => setMetodosPago([]));
    obtenerMetodosEnvio().then(setMetodosEnvio).catch(() => setMetodosEnvio([]));
  }, []);

  if (items.length === 0 && !cargando) return <Navigate to="/carrito" replace />;

  function cambiar(evento) {
    const campo = evento.target.id;
    const valor = evento.target.value;
    const nuevos = { ...datos, [campo]: valor };
    if (campo === 'region') nuevos.comuna = '';
    setDatos(nuevos);
    setErrores({ ...errores, [campo]: revisar(campo, valor) });
  }

  async function pagar(evento) {
    evento.preventDefault();

    const nuevosErrores = {};
    Object.keys(datos).forEach((campo) => {
      nuevosErrores[campo] = revisar(campo, datos[campo]);
    });
    setErrores(nuevosErrores);
    if (!sinErrores(nuevosErrores)) return;

    setCargando(true);
    const resumen = { items: items, total: total, direccion: datos.direccion.trim() };
    try {
      const venta = await crearVenta({
        metodoPagoId: Number(datos.pago),
        metodoEnvioId: Number(datos.envio),
        direccion: datos.direccion.trim(),
        comunaId: Number(datos.comuna),
        detalles: items.map((item) => ({ productoId: item.id, cantidad: item.cantidad })),
      });
      vaciar();
      navigate('/compra/exitosa', { state: { ...resumen, venta: venta } });
    } catch (error) {
      navigate('/compra/error', { state: { ...resumen, mensaje: error.message } });
    }
  }

  const opcionesRegion = regiones.map((r) => ({ valor: r.id, texto: r.nombre }));
  const opcionesComuna = comunas
    .filter((c) => c.id_region === Number(datos.region))
    .map((c) => ({ valor: c.id, texto: c.nombre }));
  const opcionesPago = metodosPago.map((m) => ({ valor: m.id, texto: m.nombre }));
  const opcionesEnvio = metodosEnvio.map((m) => ({ valor: m.id, texto: m.nombre }));

  return (
    <section className="page">
      <Text tipo="h1">Finalizar compra</Text>
      <div className="row g-4">
        <div className="col-lg-7">
          <form className="caja-form" onSubmit={pagar} noValidate>
            <Text tipo="h2" className="h5">Datos del cliente</Text>
            <Text className="mb-1">Nombre: {usuario.nombre}</Text>
            <Text>Correo: {usuario.email}</Text>

            <Text tipo="h2" className="h5 mt-3">Dirección de entrega</Text>
            <FormField id="direccion" label="Dirección" value={datos.direccion} onChange={cambiar} error={errores.direccion}
              maxLength={300} autoComplete="street-address" placeholder="Calle, número, depto." required />
            <div className="row">
              <div className="col-md-6">
                <FormField id="region" label="Región" value={datos.region} onChange={cambiar} error={errores.region}
                  opciones={opcionesRegion} required />
              </div>
              <div className="col-md-6">
                <FormField id="comuna" label="Comuna" value={datos.comuna} onChange={cambiar} error={errores.comuna}
                  opciones={opcionesComuna} required />
              </div>
            </div>

            <Text tipo="h2" className="h5 mt-3">Pago y envío</Text>
            <FormField id="pago" label="Método de pago" value={datos.pago} onChange={cambiar} error={errores.pago}
              opciones={opcionesPago} required />
            <FormField id="envio" label="Método de envío" value={datos.envio} onChange={cambiar} error={errores.envio}
              opciones={opcionesEnvio} required />

            <div className="d-grid">
              <Button type="submit" className="btn btn-success btn-lg" disabled={cargando}>
                {cargando ? 'Procesando...' : 'Pagar ahora'}
              </Button>
            </div>
          </form>
        </div>

        <aside className="col-lg-5">
          <div className="caja-form">
            <Text tipo="h2" className="h5">Resumen</Text>
            <ul className="list-group mb-3">
              {items.map((item) => (
                <li key={item.id} className="list-group-item d-flex justify-content-between">
                  <span>{item.nombre} x {item.cantidad}</span>
                  <Precio valor={item.precio * item.cantidad} />
                </li>
              ))}
            </ul>
            <Text tipo="h3" className="h4 text-end">Total: ${total.toLocaleString('es-CL')}</Text>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
