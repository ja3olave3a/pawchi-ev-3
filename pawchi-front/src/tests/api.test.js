import { pedir, URL_API } from '../services/api';
import { obtenerProductos } from '../services/productoService';
import { guardarSesion, leerSesion } from '../services/sesion';
import { respuesta } from './ayuda';

describe('api.js', () => {
  afterEach(() => localStorage.clear());

  it('llama a la URL base del backend y devuelve el JSON', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(200, [{ id: 1, nombre: 'Foodies' }]));

    const productos = await obtenerProductos();

    expect(window.fetch.calls.mostRecent().args[0]).toBe(URL_API + '/productos');
    expect(productos[0].nombre).toBe('Foodies');
  });

  it('envía el token en el header Authorization cuando hay sesión', async () => {
    guardarSesion({ token: 'mi-token', usuario: { rol: 'ADMIN' } });
    spyOn(window, 'fetch').and.returnValue(respuesta(200, []));

    await pedir('/ventas');

    const opciones = window.fetch.calls.mostRecent().args[1];
    expect(opciones.headers.Authorization).toBe('Bearer mi-token');
  });

  it('muestra un error claro si el backend no responde', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));

    await expectAsync(pedir('/productos')).toBeRejectedWithError('No se pudo conectar con el servidor.');
  });

  it('no intenta renovar la sesión si el login rechaza las credenciales', async () => {
    guardarSesion({ token: 'sesion-anterior', usuario: { rol: 'CLIENTE' } });
    spyOn(window, 'fetch').and.returnValue(
      respuesta(401, { mensaje: 'Correo o contraseña incorrectos' })
    );

    await expectAsync(
      pedir('/auth/login', { metodo: 'POST', datos: { email: 'ana@pawchi.cl', password: 'incorrecta' } })
    ).toBeRejectedWithError('Correo o contraseña incorrectos');

    expect(window.fetch).toHaveBeenCalledTimes(1);
  });

  it('usa el mensaje de error que manda el backend', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(400, { mensaje: 'Stock insuficiente' }));

    await expectAsync(pedir('/ventas', { metodo: 'POST' })).toBeRejectedWithError('Stock insuficiente');
  });

  it('muestra el detalle de error estándar de Spring', async () => {
    spyOn(window, 'fetch').and.returnValue(
      respuesta(400, { title: 'Bad Request', detail: 'El formato del correo no es válido.' })
    );

    await expectAsync(pedir('/auth/registro', { metodo: 'POST' }))
      .toBeRejectedWithError('El formato del correo no es válido.');
  });

  it('renueva el token cuando recibe 401 y repite la petición', async () => {
    guardarSesion({ token: 'viejo', usuario: { rol: 'CLIENTE' } });
    spyOn(window, 'fetch').and.returnValues(
      respuesta(401),
      respuesta(200, { token: 'nuevo', usuario: { rol: 'ADMIN' } }),
      respuesta(200, [])
    );

    await pedir('/productos');

    expect(window.fetch.calls.argsFor(1)[0]).toBe(URL_API + '/auth/refresh');
    expect(leerSesion().token).toBe('nuevo');
    expect(leerSesion().usuario.rol).toBe('ADMIN');
  });

  it('cierra la sesión si no se puede renovar el token', async () => {
    guardarSesion({ token: 'viejo', usuario: { rol: 'CLIENTE' } });
    spyOn(window, 'fetch').and.returnValues(respuesta(401), respuesta(401));

    await expectAsync(pedir('/productos')).toBeRejectedWithError('Tu sesión expiró. Vuelve a ingresar.');
    expect(leerSesion()).toBeNull();
  });
});
