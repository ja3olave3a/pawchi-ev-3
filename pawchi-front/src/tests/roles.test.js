import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MenuPanel from '../components/organisms/MenuPanel';
import Navbar from '../components/organisms/Navbar';
import { CarritoProvider } from '../context/CarritoContext';
import { SesionProvider } from '../context/SesionContext';
import RutaProtegida from '../routes/RutaProtegida';
import { guardarSesion } from '../services/sesion';
import { crearToken } from './ayuda';

function entrarComo(rol) {
  guardarSesion({ token: crearToken(3600), usuario: { nombre: 'Prueba', rol: rol } });
}

function mostrarMenu() {
  render(
    <MemoryRouter>
      <SesionProvider>
        <CarritoProvider>
          <Navbar />
        </CarritoProvider>
      </SesionProvider>
    </MemoryRouter>
  );
}

function mostrarMenuPanel() {
  render(
    <MemoryRouter>
      <SesionProvider>
        <MenuPanel />
      </SesionProvider>
    </MemoryRouter>
  );
}

function abrirRuta(ruta, roles) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <SesionProvider>
        <Routes>
          <Route path="/privada" element={<RutaProtegida roles={roles}><p>Contenido privado</p></RutaProtegida>} />
          <Route path="/login" element={<p>Página de login</p>} />
          <Route path="/sin-permiso" element={<p>Sin permiso</p>} />
        </Routes>
      </SesionProvider>
    </MemoryRouter>
  );
}

describe('Menú por rol (Navbar)', () => {
  afterEach(() => localStorage.clear());

  it('ADMIN ve la tienda y el enlace al panel', () => {
    entrarComo('ADMIN');
    mostrarMenu();
    expect(screen.queryByText('Catálogo')).not.toBeNull();
    expect(screen.queryByText('Panel')).not.toBeNull();
  });

  it('VENDEDOR solo ve el panel (sin tienda ni carrito)', () => {
    entrarComo('VENDEDOR');
    mostrarMenu();
    expect(screen.queryByText('Panel')).not.toBeNull();
    expect(screen.queryByText('Catálogo')).toBeNull();
    expect(screen.queryByText('Blog')).toBeNull();
    expect(screen.queryByText(/Carrito/)).toBeNull();
  });

  it('CLIENTE solo ve la tienda', () => {
    entrarComo('CLIENTE');
    mostrarMenu();
    expect(screen.queryByText('Catálogo')).not.toBeNull();
    expect(screen.queryByText(/Carrito/)).not.toBeNull();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('sin sesión muestra el enlace para ingresar', () => {
    mostrarMenu();
    expect(screen.queryByText('Ingresar')).not.toBeNull();
    expect(screen.queryByText('Salir')).toBeNull();
  });
});

describe('Menú vertical del panel (MenuPanel)', () => {
  afterEach(() => localStorage.clear());

  it('ADMIN ve productos, órdenes y usuarios', () => {
    entrarComo('ADMIN');
    mostrarMenuPanel();
    expect(screen.queryByText('Productos')).not.toBeNull();
    expect(screen.queryByText('Órdenes')).not.toBeNull();
    expect(screen.queryByText('Usuarios')).not.toBeNull();
  });

  it('VENDEDOR solo ve productos y órdenes', () => {
    entrarComo('VENDEDOR');
    mostrarMenuPanel();
    expect(screen.queryByText('Productos')).not.toBeNull();
    expect(screen.queryByText('Órdenes')).not.toBeNull();
    expect(screen.queryByText('Usuarios')).toBeNull();
    expect(screen.queryByText('Ver tienda')).toBeNull();
  });
});

describe('RutaProtegida', () => {
  afterEach(() => localStorage.clear());

  it('muestra la página si el rol tiene permiso', () => {
    entrarComo('ADMIN');
    abrirRuta('/privada', ['ADMIN']);
    expect(screen.queryByText('Contenido privado')).not.toBeNull();
  });

  it('envía a /sin-permiso si el rol no tiene permiso', () => {
    entrarComo('VENDEDOR');
    abrirRuta('/privada', ['ADMIN']);
    expect(screen.queryByText('Sin permiso')).not.toBeNull();
  });

  it('envía a /login si no hay sesión', () => {
    abrirRuta('/privada', ['ADMIN']);
    expect(screen.queryByText('Página de login')).not.toBeNull();
  });
});
