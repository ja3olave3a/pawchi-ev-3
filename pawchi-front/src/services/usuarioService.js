import { pedir } from './api';

export function obtenerUsuarios() {
  return pedir('/usuarios');
}

export function obtenerRoles() {
  return pedir('/roles');
}

export function cambiarRol(id, rolId) {
  return pedir('/usuarios/' + id + '/rol', { metodo: 'PUT', datos: { rolId } });
}

export function eliminarUsuario(id) {
  return pedir('/usuarios/' + id, { metodo: 'DELETE' });
}
