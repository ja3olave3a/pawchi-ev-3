import { useEffect, useState } from 'react';
import Button from '../../components/atoms/Button';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import Precio from '../../components/molecules/Precio';
import Tabla from '../../components/organisms/Tabla';
import { useSesion } from '../../context/SesionContext';
import { eliminarProducto, obtenerProductos } from '../../services/productoService';
import { ADMIN } from '../../utils/roles';

// ADMIN y VENDEDOR ven la lista. Solo ADMIN ve crear, editar y eliminar.
function Productos() {
  const { rol } = useSesion();
  const esAdmin = rol === ADMIN;
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerProductos()
      .then((datos) => setProductos(datos))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  async function eliminar(producto) {
    if (!window.confirm('¿Eliminar ' + producto.nombre + '?')) return;

    try {
      await eliminarProducto(producto.id);
      setProductos(productos.filter((p) => p.id !== producto.id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section>
      <Text tipo="h1" className="h2">Productos</Text>
      {esAdmin && <Link to="/panel/productos/nuevo" className="btn btn-primary mb-3">Nuevo producto</Link>}
      <EstadoCarga cargando={cargando} error={error} />

      <Tabla titulos={['ID', 'Nombre', 'Precio', 'Stock', 'Acciones']}>
        {productos.map((producto) => (
          <tr key={producto.id}>
            <td>{producto.id}</td>
            <td>{producto.nombre}</td>
            <td><Precio valor={producto.precio} /></td>
            <td>{producto.stock}</td>
            <td>
              <div className="d-flex flex-wrap gap-1">
                <Link to={'/panel/productos/' + producto.id} className="btn btn-outline-primary btn-sm">Ver</Link>
                {esAdmin && (
                  <>
                    <Link to={'/panel/productos/' + producto.id + '/editar'} className="btn btn-outline-secondary btn-sm">Editar</Link>
                    <Button className="btn btn-danger btn-sm" onClick={() => eliminar(producto)}>Eliminar</Button>
                  </>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Tabla>
    </section>
  );
}

export default Productos;
