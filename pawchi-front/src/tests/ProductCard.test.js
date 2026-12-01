import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CarritoProvider, useCarrito } from '../context/CarritoContext';
import ProductCard from '../components/organisms/ProductCard';

const producto = {
  id: 33,
  nombre: 'Producto de prueba',
  descripcion: 'Descripción',
  precio: 1500,
  stock: 2,
};

function EstadoCarrito() {
  const { cantidadTotal } = useCarrito();
  return <p>Unidades en carrito: {cantidadTotal}</p>;
}

function mostrarTarjeta(datos = producto) {
  render(
    <MemoryRouter>
      <CarritoProvider>
        <ProductCard producto={datos} />
        <EstadoCarrito />
      </CarritoProvider>
    </MemoryRouter>
  );
}

describe('ProductCard', () => {
  afterEach(() => localStorage.clear());

  it('permite agregar el producto desde la tarjeta y acceder a su detalle', async () => {
    mostrarTarjeta();

    expect(screen.getByRole('link', { name: 'Ver detalle' }).getAttribute('href')).toBe('/producto/33');
    const agregar = screen.getByRole('button', { name: 'Agregar al carrito' });
    await act(async () => agregar.click());
    await act(async () => agregar.click());
    await act(async () => agregar.click());

    expect(screen.getByText('No hay más unidades disponibles.')).not.toBeNull();
    expect(screen.getByText('Unidades en carrito: 2')).not.toBeNull();
  });

  it('deshabilita la acción de compra cuando el producto no tiene stock', () => {
    mostrarTarjeta({ ...producto, stock: 0 });

    expect(screen.getByRole('button', { name: 'Sin stock' }).disabled).toBeTrue();
  });
});
