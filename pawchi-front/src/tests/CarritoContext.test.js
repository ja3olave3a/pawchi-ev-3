import { act, render, screen } from '@testing-library/react';
import { CarritoProvider, useCarrito } from '../context/CarritoContext';
import { SesionProvider, useSesion } from '../context/SesionContext';
import { guardarSesion } from '../services/sesion';
import { crearToken, respuesta } from './ayuda';

function MostrarCarrito() {
  const { total, cantidadTotal, agregar, vaciar } = useCarrito();
  return (
    <div>
      <p>total: {total}</p>
      <p>cantidad: {cantidadTotal}</p>
      <button onClick={() => agregar({ id: 1, nombre: 'Foodies', precio: 1000 })}>agregar</button>
      <button onClick={vaciar}>vaciar</button>
    </div>
  );
}

describe('CarritoContext', () => {
  afterEach(() => localStorage.clear());

  it('suma cantidad y total al agregar el mismo producto', async () => {
    render(<CarritoProvider><MostrarCarrito /></CarritoProvider>);

    await act(async () => screen.getByText('agregar').click());
    await act(async () => screen.getByText('agregar').click());

    expect(screen.getByText('cantidad: 2')).toBeTruthy();
    expect(screen.getByText('total: 2000')).toBeTruthy();
  });

  it('guarda el carrito en localStorage y lo vacía', async () => {
    render(<CarritoProvider><MostrarCarrito /></CarritoProvider>);

    await act(async () => screen.getByText('agregar').click());
    expect(JSON.parse(localStorage.getItem('pawchiCarrito:v2:invitado')).length).toBe(1);

    await act(async () => screen.getByText('vaciar').click());
    expect(JSON.parse(localStorage.getItem('pawchiCarrito:v2:invitado')).length).toBe(0);
  });

  it('mantiene carritos separados al cerrar sesión y entrar con otra cuenta', async () => {
    guardarSesion({
      token: crearToken(3600),
      usuario: { id: 1, nombre: 'Admin', email: 'admin@pawchi.cl', rol: 'ADMIN' },
    });
    spyOn(window, 'fetch').and.returnValue(
      respuesta(200, {
        token: crearToken(3600),
        usuario: { id: 2, nombre: 'Cliente', email: 'cliente@pawchi.cl', rol: 'CLIENTE' },
      })
    );

    function CarritoConSesion() {
      const { iniciarSesion, cerrarSesion } = useSesion();
      const { cantidadTotal, agregar } = useCarrito();

      return (
        <div>
          <p>cantidad actual: {cantidadTotal}</p>
          <button onClick={() => agregar({ id: 1, nombre: 'Foodies', precio: 1000 })}>agregar</button>
          <button onClick={cerrarSesion}>salir</button>
          <button onClick={() => iniciarSesion('cliente@pawchi.cl', 'clave')}>entrar como cliente</button>
        </div>
      );
    }

    render(
      <SesionProvider>
        <CarritoProvider>
          <CarritoConSesion />
        </CarritoProvider>
      </SesionProvider>
    );

    await act(async () => screen.getByText('agregar').click());
    expect(screen.getByText('cantidad actual: 1')).toBeTruthy();

    await act(async () => screen.getByText('salir').click());
    await act(async () => screen.getByText('entrar como cliente').click());

    expect(screen.getByText('cantidad actual: 0')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('pawchiCarrito:v2:usuario:1')).length).toBe(1);
    expect(JSON.parse(localStorage.getItem('pawchiCarrito:v2:usuario:2'))).toEqual([]);
  });
});
