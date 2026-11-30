export const ADMIN = 'ADMIN';
export const VENDEDOR = 'VENDEDOR';
export const CLIENTE = 'CLIENTE';

export const INVITADO = 'INVITADO';

export function paginaInicio(rol) {
  if (rol === ADMIN || rol === VENDEDOR) return '/panel/productos';
  return '/catalogo';
}
