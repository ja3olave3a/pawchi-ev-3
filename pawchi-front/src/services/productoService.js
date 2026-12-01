import { pedir } from './api';

export function obtenerProductos(opciones = {}) {
  return pedir('/productos', opciones);
}

export function obtenerProducto(id) {
  return pedir('/productos/' + id);
}

export function crearProducto(producto) {
  return pedir('/productos', { metodo: 'POST', datos: producto });
}

export function editarProducto(id, producto) {
  return pedir('/productos/' + id, { metodo: 'PUT', datos: producto });
}

export function eliminarProducto(id) {
  return pedir('/productos/' + id, { metodo: 'DELETE' });
}

export function obtenerColecciones() {
  return pedir('/colecciones');
}
