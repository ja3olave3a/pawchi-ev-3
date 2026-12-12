import { useState } from 'react';
import { sinErrores, validarEntero, validarPrecio, validarTexto } from '../../utils/validacion';
import Button from '../atoms/Button';
import Alerta from '../molecules/Alerta';
import FormField from '../molecules/FormField';

function revisar(campo, valor) {
  if (campo === 'codigo') {
    if (String(valor).trim().length < 3) return 'El código es obligatorio y debe tener al menos 3 caracteres.';
    return '';
  }
  if (campo === 'nombre') return validarTexto(valor, 'El nombre', 100);
  if (campo === 'descripcion') return validarTexto(valor, 'La descripción', 500, false);
  if (campo === 'precio') return validarPrecio(valor);
  if (campo === 'stock') return validarEntero(valor, 'El stock');
  if (campo === 'stockCritico') return validarEntero(valor, 'El stock crítico', false);
  if (campo === 'coleccion') return valor === '' ? 'Selecciona una categoría.' : '';
  return '';
}

// Crear o editar producto (solo ADMIN). "Colección" es la categoría del producto en el backend.
function ProductoForm({ producto, colecciones, alGuardar }) {
  const [datos, setDatos] = useState({
    codigo: producto.codigo || (producto.id ? 'PAW-' + producto.id : ''),
    nombre: producto.nombre || '',
    descripcion: producto.descripcion || '',
    precio: producto.precio ?? '',
    stock: producto.stock ?? '',
    stockCritico: producto.stockCritico ?? '',
    coleccion: producto.coleccion ? String(producto.coleccion.id) : '',
    imagen: producto.imagen || '',
  });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  function cambiar(evento) {
    const campo = evento.target.id;
    const valor = evento.target.value;
    setDatos({ ...datos, [campo]: valor });
    setErrores({ ...errores, [campo]: revisar(campo, valor) });
  }

  function enviar(evento) {
    evento.preventDefault();

    const nuevosErrores = {};
    Object.keys(datos).forEach((campo) => {
      nuevosErrores[campo] = revisar(campo, datos[campo]);
    });
    setErrores(nuevosErrores);
    if (!sinErrores(nuevosErrores)) {
      setMensaje('Revisa los campos marcados en rojo.');
      return;
    }

    setMensaje('');
    alGuardar({
      codigo: datos.codigo.trim(),
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      stockCritico: datos.stockCritico === '' ? null : Number(datos.stockCritico),
      imagen: datos.imagen.trim(),
      coleccion: { id: Number(datos.coleccion) },
    });
  }

  const opcionesColeccion = colecciones.map((coleccion) => ({ valor: coleccion.id, texto: coleccion.nombre }));
  const stockBajo = datos.stockCritico !== '' && datos.stock !== '' && Number(datos.stock) <= Number(datos.stockCritico);

  return (
    <form onSubmit={enviar} noValidate>
      <div className="row">
        <div className="col-md-4">
          <FormField id="codigo" label="Código" value={datos.codigo} onChange={cambiar} error={errores.codigo}
            placeholder="PAW-001" required />
        </div>
        <div className="col-md-8">
          <FormField id="nombre" label="Nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre}
            maxLength={100} required />
        </div>
        <div className="col-12">
          <FormField id="descripcion" label="Descripción" type="textarea" value={datos.descripcion} onChange={cambiar}
            error={errores.descripcion} maxLength={500} ayuda="Opcional, máximo 500 caracteres." />
        </div>
        <div className="col-md-4">
          <FormField id="precio" label="Precio" type="number" value={datos.precio} onChange={cambiar}
            error={errores.precio} ayuda="0 = producto gratis. Acepta decimales." required />
        </div>
        <div className="col-md-4">
          <FormField id="stock" label="Stock" type="number" value={datos.stock} onChange={cambiar}
            error={errores.stock} ayuda="Solo números enteros." required />
        </div>
        <div className="col-md-4">
          <FormField id="stockCritico" label="Stock crítico" type="number" value={datos.stockCritico} onChange={cambiar}
            error={errores.stockCritico} ayuda="Opcional. Avisa cuando el stock llega a este número." />
        </div>
        <div className="col-md-6">
          <FormField id="coleccion" label="Categoría (colección)" value={datos.coleccion} onChange={cambiar}
            error={errores.coleccion} opciones={opcionesColeccion} required />
        </div>
        <div className="col-md-6">
          <FormField id="imagen" label="Imagen (URL)" value={datos.imagen} onChange={cambiar}
            placeholder="/images/mi-caja.png" ayuda="Opcional." />
        </div>
      </div>

      {stockBajo && <Alerta tipo="warning">Atención: el stock está en el nivel crítico o por debajo.</Alerta>}
      <Button type="submit">Guardar</Button>
      <Alerta tipo="danger">{mensaje}</Alerta>
    </form>
  );
}

export default ProductoForm;
