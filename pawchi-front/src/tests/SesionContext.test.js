import { act, render, screen } from '@testing-library/react';
import { SesionProvider, useSesion } from '../context/SesionContext';
import { guardarSesion, leerSesion } from '../services/sesion';
import { crearToken, respuesta } from './ayuda';

function MostrarSesion() {
  const { usuario, rol, iniciarSesion, cerrarSesion } = useSesion();
  return (
    <div>
      <p>rol: {rol}</p>
      <p>usuario: {usuario ? usuario.nombre : 'nadie'}</p>
      <button onClick={() => iniciarSesion('ana@pawchi.cl', '123456')}>entrar</button>
      <button onClick={cerrarSesion}>salir</button>
    </div>
  );
}

describe('SesionContext', () => {
  afterEach(() => localStorage.clear());

  it('sin sesión el rol es INVITADO', () => {
    render(<SesionProvider><MostrarSesion /></SesionProvider>);
    expect(screen.getByText('rol: INVITADO')).toBeTruthy();
  });

  it('mantiene la sesión al recargar la página (lee localStorage)', () => {
    guardarSesion({ token: crearToken(3600), usuario: { nombre: 'Ana', rol: 'VENDEDOR' } });

    render(<SesionProvider><MostrarSesion /></SesionProvider>);

    expect(screen.getByText('usuario: Ana')).toBeTruthy();
    expect(screen.getByText('rol: VENDEDOR')).toBeTruthy();
  });

  it('borra la sesión guardada si el token ya venció', () => {
    guardarSesion({ token: crearToken(-60), usuario: { nombre: 'Ana', rol: 'ADMIN' } });

    render(<SesionProvider><MostrarSesion /></SesionProvider>);

    expect(screen.getByText('rol: INVITADO')).toBeTruthy();
    expect(leerSesion()).toBeNull();
  });

  it('inicia sesión con el backend y guarda el token', async () => {
    spyOn(window, 'fetch').and.returnValue(
      respuesta(200, { token: crearToken(3600), usuario: { nombre: 'Ana', rol: 'CLIENTE' } })
    );
    render(<SesionProvider><MostrarSesion /></SesionProvider>);

    await act(async () => screen.getByText('entrar').click());

    expect(screen.getByText('rol: CLIENTE')).toBeTruthy();
    expect(leerSesion().usuario.nombre).toBe('Ana');
  });

  it('cierra sesión y limpia localStorage', async () => {
    guardarSesion({ token: crearToken(3600), usuario: { nombre: 'Ana', rol: 'ADMIN' } });
    render(<SesionProvider><MostrarSesion /></SesionProvider>);

    await act(async () => screen.getByText('salir').click());

    expect(screen.getByText('rol: INVITADO')).toBeTruthy();
    expect(leerSesion()).toBeNull();
  });
});
