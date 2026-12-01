import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Catalog from '../pages/Catalog';
import { CarritoProvider } from '../context/CarritoContext';
import { respuesta } from './ayuda';

function mostrarCatalogo() {
  render(
    <MemoryRouter>
      <CarritoProvider>
        <Catalog />
      </CarritoProvider>
    </MemoryRouter>
  );
}

async function esperarRespuesta() {
  await act(() => new Promise((resolver) => setTimeout(resolver, 50)));
}

describe('Catálogo', () => {
  it('muestra "Cargando..." y luego los productos del backend', async () => {
    spyOn(window, 'fetch').and.returnValue(
      respuesta(200, [{ id: 1, nombre: 'Fantasy Pups', descripcion: 'Perritos con alas', precio: 12990 }])
    );
    mostrarCatalogo();
    expect(screen.queryByText('Cargando...')).not.toBeNull();

    await esperarRespuesta();

    expect(screen.queryByText('Cargando...')).toBeNull();
    expect(screen.queryByText('Fantasy Pups')).not.toBeNull();
  });

  it('muestra un error si el backend no responde', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new TypeError('Failed to fetch')));
    mostrarCatalogo();

    await esperarRespuesta();

    expect(screen.queryByText('No se pudo conectar con el servidor.')).not.toBeNull();
  });
});
