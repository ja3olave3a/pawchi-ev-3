import { useEffect, useState } from 'react';
import { obtenerProductos } from '../services/productoService';

function useProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intentos, setIntentos] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerProductos()
      .then((resultado) => {
        if (activo) setProductos(resultado);
      })
      .catch((errorCarga) => {
        if (activo) setError(errorCarga.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intentos]);

  function reintentar() {
    setError('');
    setCargando(true);
    setIntentos((actual) => actual + 1);
  }

  return {
    productos,
    cargando,
    error,
    reintentar,
  };
}

export default useProductos;
