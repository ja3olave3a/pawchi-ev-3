import { borrarSesion, guardarSesion, leerSesion } from './sesion';

export const URL_API = import.meta.env.VITE_API_URL || '/api/v1';

export async function pedir(ruta, opciones = {}, reintento = true) {
  const sesion = leerSesion();
  const headers = { 'Content-Type': 'application/json' };

  if (sesion && sesion.token) {
    headers.Authorization = 'Bearer ' + sesion.token;
  }

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: opciones.metodo || 'GET',
      headers: headers,
      body: opciones.datos ? JSON.stringify(opciones.datos) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  if (respuesta.status === 401 && sesion && reintento && !ruta.startsWith('/auth/')) {
    const renovado = await renovarToken();
    if (renovado) return pedir(ruta, opciones, false);

    borrarSesion();
    window.dispatchEvent(new Event('sesion-cerrada'));
    throw new Error('Tu sesión expiró. Vuelve a ingresar.');
  }

  if (respuesta.status === 403) {
    throw new Error('No tienes permiso para hacer esto.');
  }

  if (!respuesta.ok) {
    const error = await leerJson(respuesta);
    const mensaje = error && (error.mensaje || error.detail || error.message);
    throw new Error(mensaje || 'Ocurrió un error (' + respuesta.status + ').');
  }

  return leerJson(respuesta);
}

export async function renovarToken() {
  const sesion = leerSesion();
  if (!sesion) return false;

  try {
    const respuesta = await fetch(URL_API + '/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sesion.token },
    });
    if (!respuesta.ok) return false;

    const datos = await respuesta.json();
    guardarSesion({
      ...sesion,
      token: datos.token,
      usuario: datos.usuario || sesion.usuario,
    });
    return true;
  } catch {
    return false;
  }
}

async function leerJson(respuesta) {
  const texto = await respuesta.text();
  if (!texto) return null;

  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}
