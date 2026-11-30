import { useState } from 'react';
import Button from '../atoms/Button';
import Text from '../atoms/Text';
import FormField from '../molecules/FormField';

function ProductoForm({ producto, colecciones, alGuardar }) {
  const [nombre, setNombre] = useState(producto.nombre || '');
  const [descripcion, setDescripcion] = useState(producto.descripcion || '');
  const [precio, setPrecio] = useState(producto.precio || '');
  const [stock, setStock] = useState(producto.stock || '');
  const [coleccionId, setColeccionId] = useState(producto.coleccion ? producto.coleccion.id : '');
  const [mensaje, setMensaje] = useState('');

  function enviar(evento) {
    evento.preventDefault();

    if (nombre.trim() === '') {
      setMensaje('El nombre es obligatorio.');
      return;
    }

    if (Number(precio) <= 0) {
      setMensaje('El precio debe ser mayor a 0.');
      return;
    }

    if (Number(stock) < 0 || stock === '') {
      setMensaje('El stock no puede ser negativo.');
      return;
    }

    if (coleccionId === '') {
      setMensaje('Selecciona una colección.');
      return;
    }

    setMensaje('');
    alGuardar({
      nombre: nombre,
      descripcion: descripcion,
      precio: Number(precio),
      stock: Number(stock),
      coleccion: { id: Number(coleccionId) },
    });
  }

  const opcionesColeccion = colecciones.map((coleccion) => ({ valor: coleccion.id, texto: coleccion.nombre }));

  return (
    <form onSubmit={enviar}>
      <FormField id="nombre" label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <FormField id="descripcion" label="Descripción" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
      <FormField id="precio" label="Precio" type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} />
      <FormField id="stock" label="Stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
      <FormField
        id="coleccion"
        label="Colección"
        value={coleccionId}
        onChange={(e) => setColeccionId(e.target.value)}
        opciones={opcionesColeccion}
      />

      <Button type="submit">Guardar</Button>
      <Text className="mensaje error">{mensaje}</Text>
    </form>
  );
}

export default ProductoForm;
