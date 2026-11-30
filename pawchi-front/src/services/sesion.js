const CLAVE_SESION = 'pawchiSesion';

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

export function leerSesion() {
  const texto = localStorage.getItem(CLAVE_SESION);
  if (!texto) return null;

  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

export function tokenVencido(token, margen = 0) {
  if (!token) return true;

  try {
    const partes = token.split('.');
    const datos = JSON.parse(atob(partes[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!datos.exp) return false;
    return datos.exp * 1000 < Date.now() + margen * 1000;
  } catch {
    return true;
  }
}
