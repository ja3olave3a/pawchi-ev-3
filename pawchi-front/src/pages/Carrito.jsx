import Button from '../components/atoms/Button';
import Link from '../components/atoms/Link';
import Text from '../components/atoms/Text';
import Precio from '../components/molecules/Precio';
import Tabla from '../components/organisms/Tabla';
import { useCarrito } from '../context/CarritoContext';
import { useSesion } from '../context/SesionContext';

function Carrito() {
  const { items, total, cambiarCantidad, quitar, vaciar } = useCarrito();
  const { usuario } = useSesion();

  return (
    <section className="page">
      <Text tipo="h1">Carrito</Text>

      {items.length === 0 ? (
        <Text className="text-center">Tu carrito está vacío. <Link to="/catalogo">Ver catálogo</Link></Text>
      ) : (
        <>
          <Tabla titulos={['Producto', 'Precio', 'Cantidad', 'Subtotal', '']}>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.nombre}</td>
                <td><Precio valor={item.precio} /></td>
                <td className="text-nowrap">
                  <Button className="btn btn-outline-primary btn-sm" onClick={() => cambiarCantidad(item.id, item.cantidad - 1)}>-</Button>
                  <span className="mx-2">{item.cantidad}</span>
                  <Button className="btn btn-outline-primary btn-sm" onClick={() => cambiarCantidad(item.id, item.cantidad + 1)}>+</Button>
                </td>
                <td><Precio valor={item.precio * item.cantidad} /></td>
                <td><Button className="btn btn-danger btn-sm" onClick={() => quitar(item.id)}>Quitar</Button></td>
              </tr>
            ))}
          </Tabla>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <Button className="btn btn-outline-secondary" onClick={vaciar}>Vaciar carrito</Button>
            <Text tipo="h2" className="h4 mb-0">Total: ${total.toLocaleString('es-CL')}</Text>
            {usuario ? (
              <Link to="/checkout" className="btn btn-success btn-lg">Ir a pagar</Link>
            ) : (
              <Text className="mb-0">Para comprar debes <Link to="/login">ingresar</Link> o <Link to="/registro">crear una cuenta</Link>.</Text>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Carrito;
