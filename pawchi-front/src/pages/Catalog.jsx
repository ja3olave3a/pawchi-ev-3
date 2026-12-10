import { useState } from 'react';
import Button from '../components/atoms/Button';
import Input from '../components/atoms/Input';
import Label from '../components/atoms/Label';
import Select from '../components/atoms/Select';
import Text from '../components/atoms/Text';
import EstadoCarga from '../components/molecules/EstadoCarga';
import ProductGrid from '../components/organisms/ProductGrid';
import useProductos from '../hooks/useProductos';
import { coleccionesDe, filtrarProductos } from '../utils/productos';

function Catalog() {
  const { productos, cargando, error, reintentar } = useProductos();
  const [busqueda, setBusqueda] = useState('');
  const [coleccionId, setColeccionId] = useState('');

  const filtrados = filtrarProductos(productos, busqueda, coleccionId);
  const opciones = coleccionesDe(productos).map((c) => ({ valor: c.id, texto: c.nombre }));

  return (
    <section className="page">
      <Text tipo="h1">Catálogo</Text>

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <Label htmlFor="busqueda">Buscar</Label>
          <Input id="busqueda" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Nombre del producto" />
        </div>
        <div className="col-md-4">
          <Label htmlFor="filtro-coleccion">Colección</Label>
          <Select id="filtro-coleccion" value={coleccionId} onChange={(e) => setColeccionId(e.target.value)}
            opciones={opciones} textoVacio="Todas" />
        </div>
      </div>

      <EstadoCarga cargando={cargando} error={error} />
      {!cargando && error && <Button onClick={reintentar}>Reintentar</Button>}
      {!cargando && !error && filtrados.length === 0 && (
        <Text className="text-center">No hay productos que coincidan.</Text>
      )}
      {!cargando && !error && filtrados.length > 0 && <ProductGrid productos={filtrados} />}
    </section>
  );
}

export default Catalog;
