import { useEffect, useState } from 'react';
import Button from '../components/atoms/Button';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import FormField from '../components/molecules/FormField';
import Precio from '../components/molecules/Precio';
import Tabla from '../components/organisms/Tabla';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';
import { crearVenta, obtenerMetodosEnvio, obtenerMetodosPago } from '../services/ventaService';

function Carrito() {
  const { items, total, cambiarCantidad, quitar, vaciar } = useCarrito();
  const { usuario } = useSesion();
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodosEnvio, setMetodosEnvio] = useState([]);
  const [metodoPagoId, setMetodoPagoId] = useState('');
  const [metodoEnvioId, setMetodoEnvioId] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    obtenerMetodosPago().then(setMetodosPago).catch((e) => setMensaje(e.message));
    obtenerMetodosEnvio().then(setMetodosEnvio).catch((e) => setMensaje(e.message));
  }, [usuario]);

  async function comprar() {
    if (metodoPagoId === '' || metodoEnvioId === '') {
      setMensaje('Elige el método de pago y de envío.');
      return;
    }

    setCargando(true);
    setMensaje('');
    try {
      const venta = await crearVenta({
        metodoPagoId: Number(metodoPagoId),
        metodoEnvioId: Number(metodoEnvioId),
        detalles: items.map((item) => ({ productoId: item.id, cantidad: item.cantidad })),
      });
      vaciar();
      setMensaje('¡Compra realizada! Tu número de orden es ' + venta.id + '.');
    } catch (error) {
      setMensaje(error.message);
    }
    setCargando(false);
  }

  const opcionesPago = metodosPago.map((m) => ({ valor: m.id, texto: m.nombre }));
  const opcionesEnvio = metodosEnvio.map((m) => ({ valor: m.id, texto: m.nombre }));

  return (
    <section className="page">
      <Text tipo="h1">Carrito</Text>

      {items.length === 0 ? (
        <Text>Tu carrito está vacío. <Link to="/catalogo">Ver catálogo</Link></Text>
      ) : (
        <>
          <Tabla titulos={['Producto', 'Precio', 'Cantidad', 'Subtotal', '']}>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.nombre}</td>
                <td><Precio valor={item.precio} /></td>
                <td>
                  <Button className="btn btn-chico" onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}>-</Button>
                  {' '}{item.cantidad}{' '}
                  <Button className="btn btn-chico" onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}>+</Button>
                </td>
                <td><Precio valor={item.precio * item.cantidad} /></td>
                <td><Button className="btn btn-chico btn-peligro" onClick={() => quitar(item.id)}>Quitar</Button></td>
              </tr>
            ))}
          </Tabla>

          <Text tipo="h2">Total: ${total.toLocaleString('es-CL')}</Text>

          {usuario ? (
            <>
              <FormField id="pago" label="Método de pago" value={metodoPagoId} onChange={(e) => setMetodoPagoId(e.target.value)} opciones={opcionesPago} />
              <FormField id="envio" label="Método de envío" value={metodoEnvioId} onChange={(e) => setMetodoEnvioId(e.target.value)} opciones={opcionesEnvio} />
              <Button onClick={comprar} disabled={cargando}>
                {cargando ? 'Procesando...' : 'Comprar'}
              </Button>
            </>
          ) : (
            <Text>Para comprar debes <Link to="/login">ingresar</Link> o <Link to="/registro">crear una cuenta</Link>.</Text>
          )}
        </>
      )}

      <Text className="mensaje">{mensaje}</Text>
    </section>
  );
}

export default Carrito;
