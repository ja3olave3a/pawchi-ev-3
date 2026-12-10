import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactoForm from '../components/organisms/ContactoForm';
import LoginForm from '../components/organisms/LoginForm';
import UsuarioForm from '../components/organisms/UsuarioForm';
import { SesionProvider } from '../context/SesionContext';
import { leerSesion } from '../services/sesion';
import { crearToken, respuesta } from './ayuda';

async function esperar() {
  await act(() => new Promise((resolver) => setTimeout(resolver, 50)));
}

function escribir(etiqueta, texto) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: texto } });
}

describe('LoginForm', () => {
  afterEach(() => localStorage.clear());

  function mostrarLogin() {
    render(
      <MemoryRouter>
        <SesionProvider>
          <LoginForm />
        </SesionProvider>
      </MemoryRouter>
    );
  }

  it('el estado cambia al escribir y valida en tiempo real', () => {
    mostrarLogin();
    escribir(/Correo/, 'ana@hotmail.com');

    expect(screen.getByLabelText(/Correo/).value).toBe('ana@hotmail.com');
    expect(screen.queryByText(/Solo se aceptan/)).not.toBeNull();

    escribir(/Correo/, 'ana@gmail.com');
    expect(screen.queryByText(/Solo se aceptan/)).toBeNull();
  });

  it('no llama al backend si el formulario tiene errores', async () => {
    spyOn(window, 'fetch');
    mostrarLogin();

    await act(async () => screen.getByRole('button', { name: 'Ingresar' }).click());

    expect(window.fetch).not.toHaveBeenCalled();
    expect(screen.queryByText('El correo es obligatorio.')).not.toBeNull();
    expect(screen.queryByText('La contraseña es obligatoria.')).not.toBeNull();
  });

  it('con datos correctos inicia sesión y guarda el token', async () => {
    spyOn(window, 'fetch').and.returnValue(
      respuesta(200, { token: crearToken(3600), usuario: { id: 1, nombre: 'Ana', rol: 'CLIENTE' } })
    );
    mostrarLogin();
    escribir(/Correo/, 'ana@gmail.com');
    escribir(/Contraseña/, 'clave123');

    await act(async () => screen.getByRole('button', { name: 'Ingresar' }).click());
    await esperar();

    expect(window.fetch).toHaveBeenCalledTimes(1);
    expect(leerSesion().usuario.nombre).toBe('Ana');
  });

  it('muestra el mensaje del backend si las credenciales son incorrectas', async () => {
    spyOn(window, 'fetch').and.returnValue(respuesta(401, { mensaje: 'Credenciales inválidas' }));
    mostrarLogin();
    escribir(/Correo/, 'ana@gmail.com');
    escribir(/Contraseña/, 'mala1');

    await act(async () => screen.getByRole('button', { name: 'Ingresar' }).click());
    await esperar();

    expect(screen.queryByText('Credenciales inválidas')).not.toBeNull();
  });
});

describe('ContactoForm', () => {
  it('muestra errores si se envía vacío', async () => {
    render(<ContactoForm />);
    await act(async () => screen.getByRole('button', { name: 'Enviar mensaje' }).click());

    expect(screen.queryByText('El nombre es obligatorio.')).not.toBeNull();
    expect(screen.queryByText('El comentario es obligatorio.')).not.toBeNull();
  });

  it('con datos válidos muestra el mensaje de gracias y limpia el formulario', async () => {
    render(<ContactoForm />);
    escribir(/Nombre/, 'Ana');
    escribir(/Comentario/, 'Quiero saber cuándo llega la serie 2');

    await act(async () => screen.getByRole('button', { name: 'Enviar mensaje' }).click());

    expect(screen.queryByText(/Gracias Ana/)).not.toBeNull();
    expect(screen.getByLabelText(/Nombre/).value).toBe('');
  });
});

describe('UsuarioForm', () => {
  it('al elegir una región se cargan solo sus comunas', () => {
    render(<UsuarioForm alGuardar={() => Promise.resolve()} textoExito="ok" />);
    const comuna = screen.getByLabelText(/Comuna/);
    expect(comuna.options.length).toBe(1);

    escribir(/Región/, '16000');

    expect(comuna.options.length).toBeGreaterThan(1);
    expect(screen.queryByText('Chillán Viejo') !== null || comuna.textContent.includes('San Carlos')).toBeTrue();
  });

  it('marca el RUN inválido mientras se escribe', () => {
    render(<UsuarioForm alGuardar={() => Promise.resolve()} textoExito="ok" />);
    escribir(/RUN/, '123456789');
    expect(screen.queryByText(/dígito verificador/)).not.toBeNull();
  });

  it('no guarda si faltan datos y sí guarda cuando todo está bien', async () => {
    const alGuardar = jasmine.createSpy('alGuardar').and.returnValue(Promise.resolve());
    render(<UsuarioForm alGuardar={alGuardar} textoExito="Cuenta creada." />);

    await act(async () => screen.getByRole('button', { name: 'Crear cuenta' }).click());
    expect(alGuardar).not.toHaveBeenCalled();

    escribir(/RUN/, '123456785');
    escribir(/^Nombre/, 'Ana');
    escribir(/Apellidos/, 'Pérez Soto');
    escribir(/Correo/, 'ana@duoc.cl');
    escribir(/Contraseña/, 'clave1');
    escribir(/Región/, '1000');
    escribir(/Comuna/, '1001');
    escribir(/Dirección/, 'Av. Siempre Viva 123');

    await act(async () => screen.getByRole('button', { name: 'Crear cuenta' }).click());
    await esperar();

    expect(alGuardar).toHaveBeenCalledTimes(1);
    expect(alGuardar.calls.mostRecent().args[0].correo).toBe('ana@duoc.cl');
    expect(screen.queryByText('Cuenta creada.')).not.toBeNull();
  });
});
