import { pedir } from './api';

export function obtenerVentas() {
  return pedir('/ventas');
}

export function obtenerVenta(id) {
  return pedir('/ventas/' + id);
}

export function obtenerDetalles(id) {
  return pedir('/ventas/' + id + '/detalles');
}

export function crearVenta(datos) {
  return pedir('/ventas', { metodo: 'POST', datos: datos });
}

export function obtenerMetodosPago() {
  return pedir('/metodos-pago');
}

export function obtenerMetodosEnvio() {
  return pedir('/metodos-envio');
}
