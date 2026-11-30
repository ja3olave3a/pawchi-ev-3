import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Link from '../../components/atoms/Link';
import Text from '../../components/atoms/Text';
import EstadoCarga from '../../components/molecules/EstadoCarga';
import ProductoForm from '../../components/organisms/ProductoForm';
import { crearProducto, editarProducto, obtenerColecciones, obtenerProducto } from '../../services/productoService';

// Sirve para crear (/panel/productos/nuevo) y editar (/panel/productos/:id/editar). Solo ADMIN.
function FormularioProducto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [producto, setProducto] = useState(id ? null : {});
  const [colecciones, setColecciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        setColecciones(await obtenerColecciones());
        if (id) setProducto(await obtenerProducto(id));
      } catch (e) {
        setError(e.message);
      }
      setCargando(false);
    }
    cargar();
  }, [id]);

  async function guardar(datos) {
    try {
      if (id) {
        await editarProducto(id, datos);
      } else {
        await crearProducto(datos);
      }
      navigate('/panel/productos');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="page">
      <Text tipo="h1">{id ? 'Editar producto' : 'Nuevo producto'}</Text>
      <EstadoCarga cargando={cargando} error={error} />

      {!cargando && producto && (
        <ProductoForm producto={producto} colecciones={colecciones} alGuardar={guardar} />
      )}

      <Link to="/panel/productos">Volver a productos</Link>
    </section>
  );
}

export default FormularioProducto;
