import { act, render, screen } from '@testing-library/react';
import Button from '../components/atoms/Button';
import Alerta from '../components/molecules/Alerta';
import EstadoCarga from '../components/molecules/EstadoCarga';
import FormField from '../components/molecules/FormField';

describe('Button (props)', () => {
  it('muestra la etiqueta recibida y ejecuta onClick al hacer clic', async () => {
    const alHacerClic = jasmine.createSpy('alHacerClic');
    render(<Button onClick={alHacerClic}>Comprar</Button>);

    const boton = screen.getByRole('button', { name: 'Comprar' });
    await act(async () => boton.click());

    expect(alHacerClic).toHaveBeenCalledTimes(1);
  });

  it('no ejecuta onClick si está deshabilitado', async () => {
    const alHacerClic = jasmine.createSpy('alHacerClic');
    render(<Button onClick={alHacerClic} disabled>Comprar</Button>);

    await act(async () => screen.getByRole('button').click());

    expect(alHacerClic).not.toHaveBeenCalled();
  });
});

describe('FormField (renderizado condicional)', () => {
  it('muestra el error solo cuando hay error', () => {
    const { rerender } = render(<FormField id="nombre" label="Nombre" value="" onChange={() => {}} ayuda="Tu nombre" />);
    expect(screen.queryByText('Tu nombre')).not.toBeNull();
    expect(document.querySelector('.is-invalid')).toBeNull();

    rerender(<FormField id="nombre" label="Nombre" value="" onChange={() => {}} error="El nombre es obligatorio." />);
    expect(screen.queryByText('El nombre es obligatorio.')).not.toBeNull();
    expect(document.querySelector('#nombre').className).toContain('is-invalid');
  });

  it('la etiqueta está asociada al campo (htmlFor)', () => {
    render(<FormField id="correo" label="Correo" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Correo').id).toBe('correo');
  });
});

describe('EstadoCarga y Alerta', () => {
  it('muestra cargando, error o nada según las props', () => {
    const { rerender, container } = render(<EstadoCarga cargando error="" />);
    expect(screen.queryByText('Cargando...')).not.toBeNull();

    rerender(<EstadoCarga cargando={false} error="Falló" />);
    expect(screen.getByRole('alert').textContent).toBe('Falló');

    rerender(<EstadoCarga cargando={false} error="" />);
    expect(container.innerHTML).toBe('');
  });

  it('Alerta no muestra nada si no hay mensaje', () => {
    const { container } = render(<Alerta tipo="success">{''}</Alerta>);
    expect(container.innerHTML).toBe('');
  });
});
