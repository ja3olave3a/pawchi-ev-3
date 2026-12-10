import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CarritoProvider } from '../context/CarritoContext';
import { blogs } from '../data/blogs';
import Blog from '../pages/Blog';
import Categorias from '../pages/Categorias';
import DetalleBlog from '../pages/DetalleBlog';
import ResultadoCompra from '../pages/ResultadoCompra';
import { respuesta } from './ayuda';

function mostrar(pagina, ruta = '/', patron = '/') {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <CarritoProvider>
        <Routes>
          <Route path={patron} element={pagina} />
        </Routes>
      </CarritoProvider>
    </MemoryRouter>
  );
}

describe('Páginas de la tienda', () => {
  afterEach(() => localStorage.clear());

  it('Blog muestra todas las entradas del arreglo', () => {
    mostrar(<Blog />);
    blogs.forEach((blog) => expect(screen.queryByText(blog.titulo)).not.toBeNull());
    expect(screen.getAllByText('Leer más').length).toBe(blogs.length);
  });

  it('DetalleBlog muestra el artículo o un aviso si no existe', () => {
    mostrar(<DetalleBlog />, '/blog/99', '/blog/:id');
    expect(screen.queryByText('Artículo no encontrado')).not.toBeNull();
  });

  it('Categorías separa los productos por colección', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(200, [
      { id: 1, nombre: 'Fantasy Pups', precio: 100, stock: 1, coleccion: { id: 1, nombre: 'Serie Fantasía' } },
      { id: 2, nombre: 'Foodies', precio: 100, stock: 1, coleccion: { id: 2, nombre: 'Serie Comida' } },
    ]));
    mostrar(<Categorias />);
    await act(() => new Promise((resolver) => setTimeout(resolver, 50)));

    expect(screen.queryByText('Serie Fantasía')).not.toBeNull();
    expect(screen.queryByText('Serie Comida')).not.toBeNull();
    expect(screen.queryByText('Foodies')).not.toBeNull();
  });

  it('ResultadoCompra muestra éxito con el número de orden', () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/ok', state: { venta: { id: 15 }, items: [], total: 0 } }]}>
        <Routes><Route path="/ok" element={<ResultadoCompra exito />} /></Routes>
      </MemoryRouter>
    );
    expect(screen.queryByText('¡Compra realizada con éxito!')).not.toBeNull();
    expect(screen.queryByText('15')).not.toBeNull();
  });

  it('ResultadoCompra muestra el error y el botón para volver al carrito', () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/error', state: { mensaje: 'Sin stock', items: [], total: 0 } }]}>
        <Routes><Route path="/error" element={<ResultadoCompra exito={false} />} /></Routes>
      </MemoryRouter>
    );
    expect(screen.queryByText('No se pudo realizar el pago')).not.toBeNull();
    expect(screen.queryByText('Sin stock')).not.toBeNull();
    expect(screen.queryByText('Volver al carrito')).not.toBeNull();
  });
});
