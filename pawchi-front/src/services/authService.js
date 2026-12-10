import { pedir } from './api';

export function login(email, password) {
  return pedir('/auth/login', { metodo: 'POST', datos: { email, password } });
}

// "extras" lleva RUN, región, comuna, dirección y fecha de nacimiento.
// Hoy el backend solo guarda nombre, email y password; el resto queda listo para cuando lo agreguen.
export function registrar(nombre, email, password, extras = {}) {
  return pedir('/auth/registro', { metodo: 'POST', datos: { nombre, email, password, ...extras } });
}
