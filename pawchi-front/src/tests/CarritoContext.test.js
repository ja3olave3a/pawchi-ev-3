import { act, render, screen } from '@testing-library/react';
import { CarritoProvider, useCarrito } from '../context/CarritoContext';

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
    expect(JSON.parse(localStorage.getItem('pawchiCarrito')).length).toBe(1);

    await act(async () => screen.getByText('vaciar').click());
    expect(JSON.parse(localStorage.getItem('pawchiCarrito')).length).toBe(0);
  });
});
