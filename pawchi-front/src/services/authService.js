import { pedir } from './api';

export function login(email, password) {
  return pedir('/auth/login', { metodo: 'POST', datos: { email, password } });
}

export function registrar(nombre, email, password) {
  return pedir('/auth/registro', { metodo: 'POST', datos: { nombre, email, password } });
}
